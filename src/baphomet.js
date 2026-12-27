import {huntNow} from './hunt-time.js';
import * as THREE from 'three';
import {crearModelo,bordeGuadana,duraciones,soltarLuna} from '../Fabrica de modelos/modelos/baphomet/modelo.mjs';
import {crearEstela,crearMediaLuna,ventanas} from '../Fabrica de modelos/modelos/baphomet/cortes.mjs';
import {avancePaso} from '../Fabrica de modelos/modelos/baphomet/cuerpo.mjs';
import {createHealthBar} from './combat-visuals.js';
import {forestGround} from './forest.js';
import {createForestPopulation,CALDERA_PATROL as patrol} from './forest-population.js';
import {stepImpact} from './impact-motion.js';
import {moveBoatWithCollisions} from './boat-motion.js';
import {nearbyForestSolids,forestBarriers} from './forest-solids.js';
import {intercept} from './forest-cover.js';
export {createMirador} from './bronce.js';
import {BAPHOMET} from './hunt-catalog.js';
import {bindTorso,hasTorso} from './torso-contact.js';
const multipliers={siega:1,retorno:.86,verdugo:1.55,'media luna':1.5};
const pushes={siega:1.12,retorno:.88,verdugo:1.82,'media luna':1.45};
const magic='media luna';
const vector=()=>new THREE.Vector3();
const points=n=>Array.from({length:n},vector);
const clamp=THREE.MathUtils.clamp;

// Primer instante de entrada en el cilindro o los casquetes del blanco.
// Cada tramo va de la muestra anterior del bisel a la actual en el mundo.
function entryTime(a,b,c){
  if(c<=0)return 0;
  const disc=b*b-a*c;
  if(a<1e-12||b>=0||disc<0)return Infinity;
  const t=(-b-Math.sqrt(disc))/a;
  return t<=1?t:Infinity;
}
function contactTime(a,b,p,r){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  const x=a.x-p.x,z=a.z-p.z,lo=p.y+.23,hi=p.y+1.56;
  const speed=dx*dx+dz*dz,dot=x*dx+z*dz,distance=x*x+z*z-r*r;
  const t=entryTime(speed,dot,distance);
  if(t===Infinity)return Infinity;
  const y=a.y+dy*t;
  if(y>=lo&&y<=hi)return t;
  const h=a.y-(y<lo?lo:hi);
  return entryTime(speed+dy*dy,dot+h*dy,distance+h*h);
}

export function createBaphomet(...args){
  return createEncounter(BAPHOMET,...args);
}

function createEncounter(boss,combat,register,damagePlayer,save,renderer=null,now=huntNow){
  const attackDuration=name=>duraciones[name]/boss.attackRate;
  const initialWait=.52/boss.attackRate;
  const group=new THREE.Group(),bar=createHealthBar();
  const texture=renderer?new THREE.TextureLoader().load(new URL('../Fabrica de modelos/modelos/baphomet/referencia.png',import.meta.url).href):null;
  if(texture){
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  }
  const model=crearModelo({textura:texture,partida:true}),body=model.grupo;
  const {scale}=boss;
  body.scale.setScalar(scale);
  const trail=crearEstela(),moons=[];
  const population=createForestPopulation(combat,new Set(['J3']));
  const [enemy]=population.members,home=enemy.home;
  const {x,z}=home;
  const guardHeading=Math.PI; // Mirar hacia el pórtico sur.
  Object.assign(enemy,{x,z,y:forestGround(x,z),mass:390,attackDamage:boss.damage,
    attackInterval:attackDuration('siega'),species:boss.id,armor:boss.armor,resistance:boss.resistance,
    xp:boss.xp,radius:1.07*scale,centerY:1.82*scale});
  body.name=boss.name;
  body.position.copy(enemy);body.rotation.y=guardHeading;
  bar.sprite.position.y=4.43;bar.sprite.scale.set(2.4,.19,1);bar.sprite.name='Vida de '+boss.name;
  body.add(bar.sprite);
  group.add(body,trail.mesh);
  group.visible=false;
  let unregister=null,engaged=false,action=null,elapsed=0,wait=initialWait,time=0,impact=0;
  let pivot=null,stride=null,steps=0,flank=0,side=1,range,bearing=0;
  let nextMoon=false,victims=[],hits=new Set();
  const aim=vector(),direction=vector(),reaction=vector().set(0,0,1);
  const before=points(bordeGuadana.length),after=points(before.length);
  // Las pezuñas y la punta se resuelven en metros del rig. El terreno está en metros de la isla.
  const localGround=(x,z)=>{
    const c=Math.cos(body.rotation.y),s=Math.sin(body.rotation.y);
    const ground=forestGround(enemy.x+scale*(c*x+s*z),enemy.z+scale*(c*z-s*x));
    return ground==null?0:(ground-enemy.y+(enemy.motion?.offset.y??0))/scale;
  };
  function sample(out){
    const {Engaste}=model.rig;
    for(let i=0;i<bordeGuadana.length;i++)out[i].copy(bordeGuadana[i]).applyMatrix4(Engaste.matrixWorld);
  }
  function strike(start,end,struck,gesture,radius){
    for(const p of victims){
      if(!p||struck.has(p))continue;
      let first=Infinity,index=-1;
      for(let j=0;j<end.length;j++){
        const t=contactTime(start[j],end[j],p,radius);
        if(t<first){first=t;index=j;}
      }
      if(index===-1)continue;
      struck.add(p);
      const point=vector().lerpVectors(start[index],end[index],first);
      const force=vector().subVectors(end[index],start[index]);
      if(gesture==='verdugo')force.set(p.x-enemy.x,0,p.z-enemy.z);
      damagePlayer(Math.round(boss.damage*multipliers[gesture]),gesture===magic?'magic':'physical',
        enemy,p,point,{gesture,direction:force,power:pushes[gesture]});
    }
  }
  // Una segunda media luna puede salir mientras la anterior sigue en vuelo.
  // Cada onda conserva los impactos de su propio corte hasta agotar el alcance.
  function launchMoon(){
    let moon=moons.find(m=>!m.mesh.visible);
    if(!moon){
      moon=crearMediaLuna();
      moons.push(moon);group.add(moon.mesh);
    }
    moon.hits=hits;
    moon.soltar(after[6],aim,direction,forestGround);
  }
  function advanceMoons(dt){
    for(const moon of moons)if(moon.mesh.visible){
      moon.avanzar(dt,forestGround,(a,b)=>{
        const mid=a.length>>1,blocks=forestBarriers(a[mid],b[mid],3.3);
        if(blocks.length&&a.some((p,i)=>intercept(blocks,p,b[i],.12)<=1)){
          moon.mesh.visible=false;
          return;
        }
        strike(a,b,moon.hits,magic,.48);
      });
    }
  }
  function pose(name,phase,dt){
    model.posar(name,phase,{tiempo:time,delta:dt,suelo:localGround,
      estado:{impacto:impact,empuje:reaction,giro:pivot?.angle,camino:stride?.camino,distancia:range,rumbo:bearing}});
  }
  const turnTo=(tx,tz)=>{
    const delta=Math.atan2(enemy.x-tx,enemy.z-tz)-body.rotation.y;
    return Math.atan2(Math.sin(delta),Math.cos(delta));
  };
  // El arco horizontal cruza el frente entre 2.75 y 3.36 m del rig.
  // El remate baja por esa misma franja, con el codo ya extendido.
  const reach=3.05*scale;
  const walker={position:vector(),velocity:vector(),radius:enemy.radius},delta=vector();
  function frameStep(dx,dz){
    const start=body.position;
    delta.set(dx,0,dz);
    const boxes=[];
    nearbyForestSolids(start,enemy.radius+delta.length(),boxes);
    if(!boxes.length)return delta;
    walker.position.copy(start);
    walker.velocity.copy(delta);
    moveBoatWithCollisions(walker,delta,[],boxes);
    return delta.subVectors(walker.position,start);
  }
  function planStep(target){
    const ox=enemy.x-(enemy.motion?.offset.x??0),oz=enemy.z-(enemy.motion?.offset.z??0);
    let dx=x-ox,dz=z-oz;
    if(target){
      const tx=target.x-ox,tz=target.z-oz,d=Math.hypot(tx,tz);
      const ux=d>.01?tx/d:-Math.sin(body.rotation.y),uz=d>.01?tz/d:-Math.cos(body.rotation.y);
      const gap=d-reach;
      if(!flank&&Math.abs(gap)<.21*scale)return false;
      // Al recoger el arma, un paso lateral abre otro ángulo para la luna.
      const side=flank&&Math.abs(gap)<scale?flank*.83*scale:0;
      const advance=d-Math.sqrt(reach*reach-side*side);
      dx=advance*ux-side*uz;dz=advance*uz+side*ux;
      flank=0;
    }
    const length=Math.hypot(dx,dz);
    if(length<.01)return false;
    const k=Math.min(1,scale/length);
    dx*=k;dz*=k;
    // Limitar los pasos al radio de patrulla alrededor del origen de J3.
    const radius=Math.hypot(ox+dx-x,oz+dz-z);
    if(radius>patrol){
      dx=x+(ox+dx-x)*patrol/radius-ox;
      dz=z+(oz+dz-z)*patrol/radius-oz;
    }
    // Acortar el paso antes de calcular los apoyos. Si queda bloqueado,
    // el jefe puede girar y atacar en vez de caminar contra el poste.
    const step=frameStep(dx,dz);
    dx=step.x;dz=step.z;
    const lengthStep=Math.hypot(dx,dz);
    if(lengthStep<(target ? .13 : .001))return false;
    const c=Math.cos(body.rotation.y),s=Math.sin(body.rotation.y);
    const localX=(c*dx-s*dz)/scale,localZ=(s*dx+c*dz)/scale;
    const angle=target?turnTo(target.x-dx,target.z-dz):turnTo(ox+dx,oz+dz);
    const camino={x:localX,z:localZ,giro:clamp(angle,-.8,.8),
      primero:Math.abs(localX)>.18?Math.sign(localX):localZ<0?1:-1};
    stride={camino,dx,dz,t:0,duration:duraciones['paso de acecho']*(.45+.48*lengthStep/scale)};
    if(target)steps++;
    return true;
  }
  function anchor(){
    const dx=enemy.x-x,dz=enemy.z-z,r=Math.hypot(dx,dz);
    if(r>patrol){
      const ux=dx/r,uz=dz/r;
      if(enemy.motion){
        const {offset,velocity}=enemy.motion;
        const out=Math.max(0,velocity.x*ux+velocity.z*uz);
        velocity.x-=out*ux;velocity.z-=out*uz;
        offset.x-=(r-patrol)*ux;offset.z-=(r-patrol)*uz;
      }
      enemy.x=x+patrol*ux;enemy.z=z+patrol*uz;
    }
    enemy.y=forestGround(enemy.x,enemy.z)+(enemy.motion?.offset.y??0);
    body.position.copy(enemy);
  }
  function walk(dt){
    const {camino,dx,dz,t,duration}=stride;
    stride.t=Math.min(1,t+dt/duration);
    const advance=avancePaso(stride.t)-avancePaso(t);
    const step=frameStep(dx*advance,dz*advance);
    enemy.x+=step.x;enemy.z+=step.z;
    anchor();
    if(stride.t<1){
      pose('paso de acecho',stride.t,dt);
      return;
    }
    body.rotation.y+=camino.giro;
    stride=null;
    pose('reposo',0,dt);
  }
  function face(target,dt){
    if(!pivot&&target){
      const angle=clamp(turnTo(target.x,target.z),-.94,.94);
      // Una corrección pequeña cabe en el giro de los hombros. Evita
      // encadenar pasos de giro sin atacar si el jugador se mueve de lado.
      if(Math.abs(angle)>.32)pivot={angle,t:0};
    }
    if(!pivot)return true;
    pivot.t+=dt/(duraciones['orientar guardia']*(.43+.57*Math.abs(pivot.angle)));
    if(pivot.t<1){
      pose('orientar guardia',pivot.t,dt);
      return false;
    }
    body.rotation.y+=pivot.angle;
    pivot=null;
    return true;
  }
  function begin(name,target){
    action=name;elapsed=0;steps=flank=0;hits=new Set();trail.reiniciar();
    range=target?Math.hypot(target.x-enemy.x,target.z-enemy.z)/scale:undefined;
    bearing=target?clamp(turnTo(target.x,target.z),-.32,.32):0;
    if(target)aim.copy(target);
    direction.set(-Math.sin(body.rotation.y),0,-Math.cos(body.rotation.y));
    sample(before);
  }
  function animate(dt,target){
    const duration=attackDuration(action),move=ventanas[action],luna=action===magic;
    const old=elapsed/duration;
    elapsed=Math.min(duration,elapsed+dt);
    const phase=elapsed/duration;
    // Fijar el rumbo al 48 % de la animación, antes de desprender el filo.
    if(luna&&old<.48&&target){
      aim.copy(target);
    }
    pose(action,phase,dt);
    sample(after);
    if(phase>move.from+1e-8&&old<move.to-1e-8){
      strike(before,after,hits,action,.52);
      if(luna&&old<soltarLuna-1e-8&&phase>=soltarLuna-1e-8)launchMoon();
    }
    trail.registrar(action,phase,model.rig.Engaste.matrixWorld,model.rig['Punto de impacto'].position);
    trail.dibujar(action,phase,duraciones[action]);
    for(let i=0;i<after.length;i++)before[i].copy(after[i]);
    if(phase<1)return;
    if(move.next){begin(move.next,target);return;}
    nextMoon=!luna;
    if(!luna){flank=side;side*=-1;}
    action=null;wait=(luna?.84:.66)/boss.attackRate;
  }

  enemy.onHit=(_damage,_hp,contact,secondary)=>{
    if(enemy.hp>0){
      engaged=true;
      if(!secondary){
        const incoming=contact?.direction??contact?.velocity;
        reaction.set(incoming?.x??0,0,incoming?.z??1);
        if(reaction.lengthSq()<.0001)reaction.set(0,0,1);
        reaction.normalize().applyQuaternion(body.quaternion.clone().invert());
        impact=clamp(contact?.power??1,.5,1.3);
      }
      return;
    }
    if(!population.resolve(enemy,now()))return;
    withdraw();
    save(combat);
  };

  function withdraw(){
    unregister?.();unregister=null;
    group.visible=body.visible=false;
    trail.reiniciar();
    for(const moon of moons){moon.mesh.visible=false;moon.hits.clear();}
    hits.clear();victims=[];
    action=pivot=stride=null;engaged=nextMoon=false;
    steps=flank=0;side=1;
    elapsed=time=impact=0;wait=initialWait;
    enemy.motion=null;
    if(enemy.hp>0){
      enemy.x=x;enemy.z=z;anchor();
      body.rotation.y=guardHeading;
      model.dinamica?.reiniciar();
    }
  }

  function respawn(actors){
    population.update(now(),actors);
    if(enemy.hp<=0)return;
    body.position.copy(enemy);body.rotation.y=guardHeading;body.visible=true;
    model.dinamica?.reiniciar();
    if(model.rig)pose('reposo',0,0);
  }

  return {group,ready:model.listo,
    update(visible,active,dt,hero,chooseTarget,pet=null,allies=[],camera=null,occupants){
      if(!visible){
        if(group.visible)withdraw();
        return;
      }
      if(renderer&&!model.rig)return;
      if(active&&enemy.hp<=0&&now()>=combat.baphometRespawnAt)respawn(occupants?.()??[hero,pet,...allies]);
      group.visible=body.visible=enemy.hp>0;
      if(!group.visible)return;
      if(model.rig&&!hasTorso(body))bindTorso(body,model.rig);
      unregister??=register(body,enemy);
      bar.update(enemy.hp,enemy.maxHp);
      if(!model.rig||!active||dt<=0)return;
      if(camera)model.detalle.actualizar(camera);
      if(enemy.motion){
        stepImpact(enemy,dt);
        anchor();
      }
      victims=[hero,pet,...(allies??[])].filter(Boolean);
      const target=chooseTarget?chooseTarget(enemy,hero):hero;
      const distance=target?body.position.distanceTo(target):Infinity;
      const inRange=distance<=(engaged?26:13.5);
      engaged=inRange;
      const rate=clamp(1-(enemy.graveCurse?.slow??0),0,1)*clamp(1-(enemy.dragonSlow??0),0,1);
      // Conservar 60 muestras por segundo de la animación original. El vuelo
      // de las ondas y los giros de guardia mantienen su velocidad en el mundo.
      for(let remaining=dt;remaining>1e-8;){
        let step=Math.min(remaining,action?1/(60*boss.attackRate):1/60);
        if(!pivot&&rate>0&&!(enemy.dragonStun>0)){
          const untilChange=action?attackDuration(action)-elapsed:stride?(1-stride.t)*stride.duration:wait;
          if(action){
            const move=ventanas[action];
            const stopAt=f=>{
              const left=attackDuration(action)*f-elapsed;
              if(left>1e-8)step=Math.min(step,left/rate);
            };
            stopAt(move.from);stopAt(move.acento);stopAt(move.to);
            if(action===magic)stopAt(soltarLuna);
          }
          if(untilChange>1e-8)step=Math.min(step,untilChange/rate);
        }
        remaining-=step;
        advanceMoons(step);
        if(enemy.dragonStun>0||rate===0)continue;
        const scaled=step*rate;
        time+=scaled;impact=Math.max(0,impact-step*4.6);
        if(action){animate(scaled,inRange?target:null);continue;}
        wait=Math.max(0,wait-scaled);
        if(stride){walk(scaled);continue;}
        if(pivot){
          if(face(null,scaled))pose('reposo',0,scaled);
          continue;
        }
        if(!inRange){
          steps=flank=0;
          if(planStep(null))walk(scaled);
          else pose('reposo',(time/duraciones.reposo)%1,scaled);
          continue;
        }
        const gap=Math.hypot(target.x-enemy.x,target.z-enemy.z)-reach;
        const elevated=target.y-enemy.y>1.66*scale;
        // Cortar la persecución para castigar la retirada con la onda.
        const distant=gap>.21*scale;
        const maxSteps=gap<0?1:3;
        if(!elevated&&(!distant||!nextMoon)&&steps<maxSteps&&planStep(target)){
          walk(scaled);
          continue;
        }
        if(!face(target,scaled))continue;
        pose('reposo',(time/duraciones.reposo)%1,scaled);
        if(wait<=1e-8){
          begin(nextMoon||distant||elevated?magic:'siega',target);
        }
      }
    },
    dispose(){
      unregister?.();unregister=null;
      bar.sprite.removeFromParent();bar.dispose();model.liberar();
      for(const moon of moons)moon.liberar();
      trail.liberar();texture?.dispose();group.removeFromParent();
    },
  };
}
