import * as THREE from 'three';
import {crearModelo,bordeGuadana,duraciones,soltarLuna} from '../Fabrica de modelos/modelos/baphomet/modelo.mjs';
import {crearEstela,crearMediaLuna,ventanas} from '../Fabrica de modelos/modelos/baphomet/cortes.mjs';
import {createHealthBar} from './combat-visuals.js';
import {HUNTING_ZONES,terrainHeight} from './island.js';
import {stepImpact} from './impact-motion.js';
import {ALBA_ENEMIES} from './alba.js';

const boss=ALBA_ENEMIES.echo;
const attackDuration=name=>duraciones[name]/boss.attackRate;
const initialWait=.52/boss.attackRate;
const multipliers={siega:1,retorno:.86,verdugo:1.55,'media luna':1.5};
const magic='media luna';
const vector=()=>new THREE.Vector3();
const points=n=>Array.from({length:n},vector);
const clamp=THREE.MathUtils.clamp;

// Segmento barrido contra la cápsula vertical de cada combatiente. Se recorta
// en altura para que el jugador pueda pasar por encima o por debajo del filo.
function touches(a,b,p,r){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  let begin=0,end=1;
  const lo=p.y+.23-r,hi=p.y+1.56+r;
  if(Math.abs(dy)<1e-7){
    if(a.y<lo||a.y>hi)return false;
  }else{
    const one=(lo-a.y)/dy,two=(hi-a.y)/dy;
    begin=Math.max(0,Math.min(one,two));end=Math.min(1,Math.max(one,two));
    if(begin>end)return false;
  }
  const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(1e-10,dx*dx+dz*dz),begin,end);
  return (a.x+dx*t-p.x)**2+(a.z+dz*t-p.z)**2<=r*r;
}

export function createBaphomet(combat,register,damagePlayer,save,renderer=null,now=()=>Date.now()/1000){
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
  const {x,z}=HUNTING_ZONES[7];
  const enemy={x,z,y:terrainHeight(x,z),mass:390,maxHp:boss.hp,hp:combat.baphometRespawnAt?0:boss.hp,attackDamage:boss.damage,
    attackInterval:attackDuration('siega'),species:boss.id,armor:boss.armor,resistance:boss.resistance,
    xp:boss.xp,radius:1.07*scale,centerY:1.82*scale};
  body.name=boss.name;
  body.position.copy(enemy);body.rotation.y=-.65;
  bar.sprite.position.y=4.43;bar.sprite.scale.set(2.4,.19,1);bar.sprite.name='Vida de Baphomet';
  body.add(bar.sprite);
  group.add(body,trail.mesh);
  group.visible=false;
  let unregister=null,engaged=false,action=null,elapsed=0,wait=initialWait,time=0,impact=0;
  let pivot=null;
  let nextMoon=false,victims=[],hits=new Set();
  const aim=vector(),direction=vector();
  const before=points(bordeGuadana.length+5),after=points(before.length);
  // Las pezuñas y la punta se resuelven en metros del rig. El terreno está en metros de la isla.
  const localGround=(x,z)=>{
    const c=Math.cos(body.rotation.y),s=Math.sin(body.rotation.y);
    const ground=terrainHeight(enemy.x+scale*(c*x+s*z),enemy.z+scale*(c*z-s*x));
    return ground==null?0:(ground-enemy.y+(enemy.motion?.offset.y??0))/scale;
  };
  function sample(out){
    const {Engaste,Asta}=model.rig;
    for(let i=0;i<bordeGuadana.length;i++)out[i].copy(bordeGuadana[i]).applyMatrix4(Engaste.matrixWorld);
    // Desde la virola hasta justo por encima de la mano superior.
    for(let i=0;i<5;i++)out[bordeGuadana.length+i].set(0,1.91-i*.34,0).applyMatrix4(Asta.matrixWorld);
  }
  function strike(start,end,struck,factor,type,radius){
    for(const p of victims){
      if(!p||struck.has(p))continue;
      for(let j=0;j<end.length;j++){
        if(!touches(start[j],end[j],p,radius))continue;
        struck.add(p);
        damagePlayer(Math.round(boss.damage*factor),type,enemy,p);
        break;
      }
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
    moon.soltar(after[6],aim,direction,terrainHeight);
  }
  function advanceMoons(dt){
    for(const moon of moons)if(moon.mesh.visible){
      moon.avanzar(dt,terrainHeight,(a,b)=>strike(a,b,moon.hits,multipliers[magic],'magic',.48));
    }
  }
  function pose(name,phase,dt){
    model.posar(name,phase,{tiempo:time,delta:dt,suelo:localGround,estado:{impacto:impact,giro:pivot?.angle}});
  }
  function face(target,dt){
    if(!pivot&&target){
      const delta=Math.atan2(enemy.x-target.x,enemy.z-target.z)-body.rotation.y;
      const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
      if(Math.abs(angle)>.17)pivot={angle:clamp(angle,-.94,.94),t:0};
    }
    if(!pivot)return true;
    pivot.t+=dt/duraciones['orientar guardia'];
    if(pivot.t<1){
      pose('orientar guardia',pivot.t,dt);
      return false;
    }
    body.rotation.y+=pivot.angle;
    pivot=null;
    return true;
  }
  function begin(name,target){
    action=name;elapsed=0;hits=new Set();trail.reiniciar();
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
    if(phase>=move.from&&old<move.to){
      strike(before,after,hits,multipliers[action],luna?'magic':'physical',.52);
      if(luna&&old<soltarLuna&&phase>=soltarLuna)launchMoon();
    }
    trail.registrar(action,phase,model.rig.Engaste.matrixWorld);
    trail.dibujar(action,phase,duraciones[action]);
    for(let i=0;i<after.length;i++)before[i].copy(after[i]);
    if(phase<1)return;
    if(move.next){begin(move.next,target);return;}
    nextMoon=!luna;
    action=null;wait=(luna?.84:.66)/boss.attackRate;
  }

  enemy.onHit=()=>{
    if(enemy.hp>0){engaged=true;impact=1;return;}
    if(combat.baphometRespawnAt)return;
    combat.baphometRespawnAt=now()+boss.respawnSeconds;
    unregister?.();unregister=null;
    group.visible=body.visible=false;
    trail.reiniciar();
    for(const moon of moons){moon.mesh.visible=false;moon.hits.clear();}
    hits.clear();victims=[];
    action=pivot=null;engaged=nextMoon=false;
    elapsed=time=impact=0;wait=initialWait;
    save(combat);
  };

  function respawn(){
    combat.baphometRespawnAt=0;
    Object.assign(enemy,{x,y:terrainHeight(x,z),z,hp:boss.hp,motion:null});
    body.position.copy(enemy);body.rotation.y=-.65;body.visible=true;
    model.dinamica?.reiniciar();
    if(model.rig)pose('reposo',0,0);
  }

  return {group,
    update(visible,active,dt,hero,chooseTarget,pet=null,allies=[],camera=null){
      if(visible&&active&&enemy.hp<=0&&now()>=combat.baphometRespawnAt)respawn();
      group.visible=visible&&enemy.hp>0;
      if(!group.visible)return;
      unregister??=register(body,enemy);
      bar.update(enemy.hp,enemy.maxHp);
      if(!model.rig||!active||dt<=0)return;
      if(camera)model.detalle.actualizar(camera);
      if(enemy.motion){stepImpact(enemy,dt);body.position.copy(enemy);}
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
          const untilChange=action?attackDuration(action)-elapsed:wait;
          if(untilChange>1e-8)step=Math.min(step,untilChange/rate);
        }
        remaining-=step;
        advanceMoons(step);
        if(enemy.dragonStun>0||rate===0)continue;
        const scaled=step*rate;
        time+=scaled;impact=Math.max(0,impact-step*4.6);
        if(action){animate(scaled,inRange?target:null);continue;}
        const turning=!!pivot;
        if(!face(inRange?target:null,scaled))continue;
        const ready=inRange&&!turning;
        pose('reposo',(time/duraciones.reposo)%1,scaled);
        wait=Math.max(0,wait-scaled);
        if(ready&&wait<=1e-8){
          const distant=distance>3.75*scale||target.y-enemy.y>1.66*scale;
          begin(nextMoon||distant?magic:'siega',target);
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
