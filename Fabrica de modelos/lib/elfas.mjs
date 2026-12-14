import * as T from 'three';
import {figura,lados,v,tau,ss,pulso} from './figura.mjs';
import {vestir} from './vestuario-elfas.mjs';
import {equipo} from './insignias.mjs';
import {alasElficas} from './alas-elfas.mjs';
import {elevacionAla} from './alas.mjs';
import {sello} from './ritos.mjs';
import {crearBraceo,crearLocomocion} from './locomocion.mjs';
import {cerrarMano} from './manos.mjs';

export const duracionGesto={tripleShot:.67,orb:.68,heal:.96,evasion:.46,alzar:1.2,boneWard:.98,graveCurse:.85,soulEdge:.96};

function brazos(rig){
  const p=v(),dir=v(),normal=v(),q=new T.Quaternion(),inferior=v(),abajo=v(0,-1,0);
  return (id,s,x,y,z,peso,bajadaCodo=null)=>{
    if(peso<=0)return;
    const brazo=rig['UpperArm'+id],codo=rig['Forearm'+id],mano=rig['Hand'+id];
    dir.set(x,y,z).sub(brazo.position);
    const a=codo.position.length(),b=mano.position.length(),d=T.MathUtils.clamp(dir.length(),.03,a+b-.0005);
    dir.normalize();
    if(bajadaCodo!==null && dir.x*dir.x+dir.z*dir.z>1e-6){
      // Flexión lateral en el espacio del pecho. Al cruzar la mano por delante
      // del cuerpo, la altura del codo ya no depende del giro del hombro.
      normal.set(-s*dir.z,0,s*dir.x).normalize().applyAxisAngle(dir,s*bajadaCodo);
    }else{
      normal.set(s,.18,.32).addScaledVector(dir,-normal.dot(dir)).normalize();
    }
    const h=(a*a+d*d-b*b)/(2*d);
    p.copy(dir).multiplyScalar(h).addScaledVector(normal,Math.sqrt(Math.max(0,a*a-h*h)));
    inferior.copy(dir).multiplyScalar(d).sub(p).normalize();
    q.setFromUnitVectors(abajo,p.normalize());
    brazo.quaternion.slerp(q,peso);
    codo.quaternion.slerp(q.setFromUnitVectors(abajo,inferior.applyQuaternion(q.invert())),peso);
  };
}

export function elfa({id,original,url,glsl,oscura}){
  const t=figura(oscura?'Nigromante':'Blood Elf Hunter'),{rig:r,grupo}=t;
  const paleta=vestir(t,oscura),obj=equipo(t,paleta),wingEdges=alasElficas(t,oscura);
  const marcha=crearLocomocion(r,{punta:.196,talon:.067}),bracear=crearBraceo(r,cerrarMano),alcanzar=brazos(r);
  const foco=v(),orientacion=new T.Quaternion(),inv=new T.Quaternion(),dir=v(),alto=v(0,1,0);
  const espalda=v(-.12,-.18,.245),diagonal=new T.Quaternion().setFromEuler(new T.Euler(0,0,-.59));
  const erguido=new T.Quaternion(),agarre=v();
  const reposoCetro=new T.Quaternion().setFromEuler(new T.Euler(-.42,0,.35)),reposoEscudo=new T.Quaternion().setFromEuler(new T.Euler(.08,-.18,.24));
  let luz;
  function orientar(nodo,q){
    nodo.parent.getWorldQuaternion(inv).invert();
    r.Chest.getWorldQuaternion(nodo.quaternion);
    nodo.quaternion.premultiply(inv).multiply(q);
  }
  function animar({time,phase=0,gait=0,sprint=0,forward=1,largo=1,stance=0,tension=0,recoil=0,
    flight=0,curl=0,lotus=0,aimPoint,gesto,progreso=0,segunda=false,focusPower=0}){
    const f=progreso,u=gesto?pulso(f,0,.51,1):0,gestoLibre=u*(1-curl)*(1-lotus);
    const tensionReal=tension*(1-curl)*(1-lotus),pulsa=gesto==='tripleShot'?pulso(f,0,.24,.96):0;
    const toma=Math.max(stance,pulsa)*(1-curl)*(1-lotus);
    const mover={fase:phase,sprint,peso:gait,frente:forward,largo};
    if(gait>0)marcha(mover);
    const vaiven=Math.sin(1.62*time),apoyo=Math.sin(tau*phase)*gait,esquiva=gesto==='evasion'?u:0;
    const potencia=oscura?gestoLibre:0;
    const salida=gesto==='graveCurse'?pulso(f,.21,.59,1):0;
    const subida=gesto==='alzar'?pulso(f,.16,.64,1):0;
    const pacto=gesto==='boneWard'?u:0,filo=gesto==='soulEdge'?u:0;
    const espera=1-Math.max(gait,flight,toma,lotus,curl);
    r.Hips.position.x+=(oscura?-.019:.026)*espera+.19*esquiva;
    r.Hips.position.y-=.055*esquiva;
    r.Spine.rotation.z+=-.29*esquiva+.04*espera*(oscura?1:-1);
    r.Spine.rotation.x+=.16*subida-.12*salida-.09*tensionReal+.05*recoil;
    r.Chest.rotation.y+=(oscura?.17:-.32)*toma-.18*tensionReal+.12*recoil
      +.39*filo*Math.cos(f*Math.PI)+.16*pacto-.27*salida;
    r.Head.rotation.y-=r.Chest.rotation.y*.76;
    r.Head.rotation.x+=(oscura?-.055:.042)*espera+.09*subida-.12*salida;
    r.Head.rotation.z+=(oscura?-.045:.034)*espera+.095*esquiva;
    r.Mirada.scale.y=1-.87*ss(Math.cos(time*1.87),.989,.9999);
    for(const [i,b] of [r.BraidBase,r.BraidMiddle,r.BraidEnd].entries()){
      b.rotation.set(-.056-.09*flight-.024*gait+Math.sin(time*3.1-i*.61)*.022-.084*recoil,
        0,.036*Math.sin(time*2-i*.57)+.085*gait*Math.cos(tau*phase-i*.7)+.11*u*(i+1));
      if(!i)b.quaternion.premultiply(inv.copy(r.Head.quaternion).invert());
    }
    if(r.Tabard)r.Tabard.rotation.set(-.16-.38*gait-1.14*lotus,0,.04*apoyo);
    for(const [lado,s] of lados){
      const ala=r['WingArm'+lado];
      ala.rotation.z+=s*(elevacionAla+.15*subida+.075*tensionReal+.08*pulsa);
      r['Cola de seda '+lado].rotation.set(-.1-.52*gait-.37*flight-.08*Math.sin(3*time+s)-.28*potencia,-s*.29,s*(.21+.17*gait));
      const tela=r['Skirt'+lado];
      tela.rotation.y=s*.6;
      tela.rotation.z+=s*(.12+.04*Math.sin(time*2+s)+.12*u);
      const brazo=r['UpperArm'+lado],codo=r['Forearm'+lado],mano=r['Hand'+lado];
      brazo.rotation.set(-.12+vaiven*.024,0,s*(.24+.021*vaiven+.21*flight));
      codo.rotation.set(.29+.02*vaiven,0,-s*.09);
      mano.rotation.set(-.09+.033*vaiven,s*.11,s*.05);
      cerrarMano(r,lado,s,oscura?.8:.12);
      if(gait>0)bracear(lado,s,mover,oscura?.44:1-toma);
      if(curl){brazo.rotation.x+=curl; codo.rotation.x+=1.3*curl;}
    }
    const recoger=1-Math.max(curl,lotus);
    if(oscura){
      const descenso=gesto==='alzar'?pulso(f,0,.19,.56):0;
      alcanzar('L',-1,-.307-.12*subida+.33*filo*Math.cos(f*Math.PI)-.074*pacto,
        -.238+.029*vaiven+.14*tensionReal+.48*subida-.17*descenso-.18*salida+.23*filo,
        -.246-.21*tensionReal+.096*recoil-.18*salida-.093*filo+.05*apoyo,recoger*(1-.36*gait));
      alcanzar('R',1,.352-.28*pacto+.079*subida,-.26+.16*pacto-.06*subida+.021*vaiven,
        -.24-.18*pacto-.14*tensionReal-.052*apoyo,recoger*(1-.35*gait));
      orientar(obj.defensa,reposoEscudo);
      if(aimPoint){
        r.HandL.getWorldPosition(foco);
        dir.subVectors(aimPoint,foco).normalize().applyQuaternion(r.Chest.getWorldQuaternion(inv).invert());
      }else dir.set(-.16,.08,-1).normalize();
      orientacion.copy(reposoCetro).slerp(inv.setFromUnitVectors(alto,dir),tensionReal*(1-u));
      orientacion.multiply(inv.setFromAxisAngle(dir.set(0,0,1),filo*(f-.5)*2-.28*subida));
      orientar(obj.cetro,orientacion);
      obj.foco.rotation.y=2.1*time;
    }else{
      const curar=gesto==='heal'?gestoLibre:0,orbe=gesto==='orb'?gestoLibre:0;
      const d=Math.max(tensionReal,.86*pulsa);
      const soltar=ss(recoil,0,1)*(1-d),extension=d+soltar;
      agarre.set(-.145-.015*extension,.043+.047*extension,-.425-.106*extension+.018*soltar);
      alcanzar('L',-1,agarre.x,agarre.y,agarre.z,toma,.79-.18*extension);
      alcanzar('L',-1,-.08-.1*orbe,-.115+.11*orbe,-.234-.27*orbe,curar+orbe);
      r.Chest.worldToLocal(r.HandL.getWorldPosition(foco));
      r.Bow.position.copy(espalda).lerp(foco,toma);
      r.Bow.position.x-=.42*Math.sin(toma*Math.PI);
      erguido.setFromAxisAngle(alto,Math.PI/2+.42+.32*extension);
      r.Bow.quaternion.copy(diagonal).slerp(erguido,toma);
      r.BowNock.position.x=-.122-.271*d;
      obj.actualizar();
      // La muñeca sigue la cuerda hasta la suelta. Después conserva el gesto
      // un instante mientras la cuerda vuelve y el codo desciende.
      foco.copy(r.BowNock.position);
      foco.x-=(.271+(segunda?.014:.038))*soltar;
      foco.applyQuaternion(erguido).add(agarre);
      alcanzar('R',1,foco.x,foco.y,foco.z,toma,.47-.31*extension+.08*soltar);
      alcanzar('R',1,.066,-.103,-.194,curar);
      cerrarMano(r,'L',-1,.13+.71*toma+.25*gait);
      cerrarMano(r,'R',1,.1+.54*d+.21*gait);
    }
    if(lotus>0)for(const [i,s] of lados)alcanzar(i,s,s*.23,-.34,-.19,lotus);
    if(luz){
      const brillo=oscura||gesto?0:focusPower*tensionReal;
      const intensidad=Math.max(u,Math.min(1,tensionReal*.84+recoil+.16*brillo));
      const ancla=gesto==='heal'||gesto==='evasion'?r.Chest:gesto==='boneWard'?obj.defensa:gesto==='orb'?r.HandL:obj.foco;
      grupo.worldToLocal(ancla.getWorldPosition(luz.grupo.position));
      luz.grupo.rotation.set(gesto==='alzar'||gesto==='heal'?-Math.PI/2:0,0,0);
      luz.actualizar(gesto??(oscura?'ánima':segunda?'doble':'disparo'),time,intensidad,.14+.24*u+.035*tension+.07*brillo,.32+.27*u);
    }
  }
  function posar(a,f,{tiempo=f*4}={}){
    const gait=Number(a==='caminata'||a==='sprint'),flight=Number(a==='vuelo'),ritmo=Math.sin(tau*f);
    const doble=a==='doble',ataque=doble||a==='disparo'||a==='ánima';
    const segundo=doble&&f>.49,liberar=doble?(segundo?.8:.41):.72;
    const tension=ataque?pulso(f,segundo?.49:0,liberar-.063,liberar+.01):0;
    // En el segundo disparo la recuperación del primero se solapa con la retoma.
    const recoil=!ataque?0:oscura?pulso(f,liberar-.02,liberar+.03,1):
      doble?Math.max(pulso(f,.347,.41,.64),pulso(f,.737,.8,1)):pulso(f,.657,.72,1);
    r.Hips.position.set(0,.966+.007*ritmo+.05*ritmo*flight,0);
    r.Hips.rotation.set(-.18*flight,0,0);r.Spine.rotation.set(-.042+.011*ritmo,0,0);
    r.Chest.rotation.set(0,oscura?.16:0,0);r.Head.rotation.set(.12*flight,0,0);
    for(const [name,s] of lados){
      r['Thigh'+name].rotation.set(.22,0,.115*s);r['Shin'+name].rotation.set(-.44-.29*flight,0,0);
      r['Foot'+name].rotation.set(.22,0,0);r['Skirt'+name].rotation.set(0,0,.14*s);
      r['WingArm'+name].rotation.set(-.14,-s*.16,s*(.11+(.066+.53*flight)*ritmo));
      r['WingWrist'+name].rotation.set(0,0,s*.19*flight*Math.sin(tau*f-.68));
      r['WingFingers'+name].rotation.set(0,0,s*.15*flight*Math.sin(tau*f-1.22));
    }
    animar({time:tiempo,phase:f%1,gait,flight,sprint:Number(a==='sprint'),stance:Number(ataque),tension,recoil,segunda:segundo,
      gesto:Object.hasOwn(duracionGesto,a)?a:null,progreso:f});
  }
  const actor=t.terminar({id,original,url,glsl,posar,extras:{animar,wingEdges,foco:obj.foco},
    perfil:n=>[/^(Mirada|Ojo|Nudillos|Yemas|Falanges|Hilo)/.test(n)?.001: n==='Head'?.0027:.0045,/^(Peinado|Braid)/.test(n)?1:0]});
  if(!original)luz=sello(grupo,'Foco de habilidad');
  return actor;
}
