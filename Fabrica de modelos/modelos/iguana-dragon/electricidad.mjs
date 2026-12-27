import * as T from 'three';
import {movimiento,secuencia} from './combo.mjs';
import {crearOnda} from './onda.mjs';
import {prepararTormenta} from './tormenta.mjs';
import {IMPACTO_STOMP,pulsoAliento} from './combate.mjs';
import {STOMP_RADIUS,STOMP_SPEED,BREATH_DURATION,BREATH_PULSES,BREATH_STAGGER} from '../../../src/dragon.js';

// Las ramas comparten un búfer. El shader abre cada cinta perpendicular a la vista.
export function electricidad(grupo,rig,materiales){
  // Reservar 1024 vértices para el cuerpo sin restarlos a las estelas ni a los impactos.
  const max=6144+1024,geo=new T.BufferGeometry(),indices=[];
  const mostrarOnda=crearOnda(grupo,materiales);
  function buffer(nombre,n){
    const a=new T.BufferAttribute(new Float32Array(max*n),n).setUsage(T.DynamicDrawUsage);
    geo.setAttribute(nombre,a);return a;
  }
  const pos=buffer('position',3),dir=buffer('siguiente',3),ancho=buffer('ancho',1),lado=buffer('lado',1);
  const azul=new T.BufferAttribute(new Uint8Array(max),1,true).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('azul',azul);
  for(let i=0;i<max;i++)lado.setX(i,i%2?1:-1);
  const mat=materiales('descarga',{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  mat.forceSinglePass=true;
  const m=new T.Mesh(geo,mat);
  m.name='Relámpagos';m.frustumCulled=false;m.visible=false;m.renderOrder=5;
  m.userData.noContact=true;m.raycast=()=>{};
  grupo.add(m);
  const inversa=new T.Matrix4(),a=new T.Vector3(),b=a.clone(),d=a.clone();
  const local=p=>p.clone().applyMatrix4(inversa);
  const nodo=id=>new T.Vector3().setFromMatrixPosition(rig[id].matrixWorld).applyMatrix4(inversa);
  let count=0,seed=0;
  function ruido(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296-.5;
  }
  function arco(desde,hasta,radio,ruidoMax=.065,n=9){
    if(count+2*n+2>max || radio<=.0001)return;
    a.copy(desde);
    for(let j=0;j<=n;j++){
      b.lerpVectors(desde,hasta,j/n);
      if(j&&j<n){
        b.x+=ruido()*ruidoMax;b.y+=ruido()*ruidoMax;b.z+=ruido()*ruidoMax;
      }
      d.subVectors(j?b:hasta,a).normalize();
      for(let k=0;k<2;k++){
        pos.setXYZ(count,b.x,b.y,b.z);dir.setXYZ(count,d.x,d.y,d.z);
        ancho.setX(count,radio*(1-.5*j/n));count++;
      }
      if(j)indices.push(count-4,count-3,count-2,count-2,count-3,count-1);
      a.copy(b);
    }
  }
  const indice=new T.BufferAttribute(new Uint16Array(max*3),1).setUsage(T.DynamicDrawUsage);
  geo.setIndex(indice);
  const estelas=new Map();
  const descargar=prepararTormenta(rig,inversa,arco);
  return (accion,f,{tiempo=f,carga=0,electrica=true,descargas=[],direccion,impacto,edadImpacto=0,bursts=[],onda,rayos,enJuego=false}={})=>{
    const activo=carga;
    const destello=accion==='tormenta'?T.MathUtils.smoothstep(f,.3,.5)*(1-T.MathUtils.smoothstep(f,.53,.76)):0;
    [accion,f]=movimiento(accion,f);
    const garra=secuencia.find(g=>g.id===accion),ladoGolpe=garra?.mano;
    const soplo=accion==='aliento'&&f>.06&&f<.93;
    m.visible=false;
    if(!ladoGolpe)estelas.clear();
    if(onda||(!enJuego&&accion==='stomp'&&f>=IMPACTO_STOMP)){
      grupo.updateWorldMatrix(true,true);
      inversa.copy(grupo.matrixWorld).invert();
      const origin=rig.FootR.localToWorld(new T.Vector3(0,-.163,-.104));
      mostrarOnda(onda??{origin,radius:Math.min(STOMP_RADIUS,(f-IMPACTO_STOMP)*1.08*STOMP_SPEED),max:STOMP_RADIUS},inversa);
    }else mostrarOnda(null);
    if(!activo&&!ladoGolpe&&!soplo&&!descargas.length&&!impacto&&!bursts.length&&!electrica)return;
    grupo.updateWorldMatrix(true,true);
    inversa.copy(grupo.matrixWorld).invert();
    count=indices.length=0;seed=Math.floor(tiempo*26)+17;
    if(activo)descargar(tiempo,activo,destello);
    if(activo||soplo){
      const brillo=soplo?1:activo*(1.36+.62*destello);
      arco(nodo('CuernoL'),nodo('CuernoR'),.026*brillo,.22);
      for(const id of ['L','R']){
        arco(nodo('Cuerno'+id),nodo('Abanico'+id),.032*brillo,.17);
        arco(nodo('Abanico'+id),nodo('PuntaAla'+id),.036*brillo,.18,14);
        if(soplo)arco(nodo('Cuerno'+id),nodo('Boca'),.021,.1);
      }
    }
    for(const id of ['L','R']){
      const mano=nodo('Hand'+id);
      if(activo)arco(nodo('UpperArm'+id),mano,(.041+.024*destello)*activo,.24);
      const golpea=ladoGolpe==='ambas'||id===ladoGolpe;
      const fuerza=T.MathUtils.lerp(electrica?1:.63,1.35,activo);
      if(activo||electrica||golpea){
        // Desde el brazal hasta cada uña, con un arco transversal entre dedos.
        const pulso=.68+.32*Math.sin(19*tiempo+(id==='L'?0:2));
        const potencia=golpea?fuerza:T.MathUtils.lerp(electrica?pulso*.61:0,1.35,activo);
        const puntas=[0,1,2,3].map(j=>nodo('Uña'+j+id));
        const codo=nodo('Forearm'+id);
        const dorso=mano.clone().lerp(codo,.49);
        dorso.x+=id==='L'?-.088:.088;
        arco(dorso,mano,.034*potencia,.128,8);
        for(let j=0;j<4;j++){
          const punta=puntas[j],nudillo=mano.clone().lerp(punta,.47);
          nudillo.x+=(id==='L'?-.066:.066);
          arco(mano,nudillo,.026*potencia,.089,5);
          arco(nudillo,punta,.024*potencia,.08,6);
          if(j)arco(puntas[j-1],punta,.023*potencia,.086,5);
          if(golpea&&f>.26&&f<.82){
            const llave=accion+j+id,historia=estelas.get(llave)??[];
            const ultimo=historia.at(-1);
            if(ultimo&&(f<ultimo.f||tiempo<ultimo.t||tiempo-ultimo.t>.13))historia.length=0;
            const vida=ladoGolpe==='ambas' ? .145 : .105;
            if(!historia.length||tiempo>ultimo.t)historia.push({f,t:tiempo,p:punta.clone().applyMatrix4(grupo.matrixWorld)});
            while(historia.length>1&&tiempo-historia[1].t>=vida)historia.shift();
            // Conservar ambos extremos y reservar espacio para las descargas.
            if(historia.length>24)historia.splice(1,1);
            estelas.set(llave,historia);
            for(let i=1;i<historia.length;i++){
              const anterior=historia[i-1],actual=historia[i];
              const recorrido=anterior.p.distanceTo(actual.p);
              if(recorrido<.002)continue;
              const peso=1-T.MathUtils.smoothstep(tiempo-actual.t,0,vida);
              const inicio=local(anterior.p),fin=local(actual.p);
              if(tiempo-anterior.t>vida)inicio.lerp(fin,(tiempo-vida-anterior.t)/(actual.t-anterior.t));
              arco(inicio,fin,.038*garra.fuerza*potencia*peso,.044,3);
            }
          }
        }
      }
      if(golpea&&!impacto&&f>.28&&f<.76){
        const filo=nodo('Uña1'+id);
        for(let j=0;j<3;j++){
          const extremo=filo.clone().add(new T.Vector3((id==='L'?-1:1)*.49,.2+j*.096,.21));
          arco(nodo('Uña'+j+id),extremo,.03*fuerza*Math.sin((f-.28)/.48*Math.PI),.124,10);
        }
      }
    }
    // Solo el cuerpo y sus garras cambian de color. Los rayos del aliento,
    // las defensas y los impactos conservan sus propias señales.
    const finCuerpo=count;
    if(soplo&&f>.1){
      const origen=nodo('Boca'),eje=direccion?direccion.clone().transformDirection(inversa):new T.Vector3(0,-.09,-1);
      const derecha=new T.Vector3().crossVectors(eje,new T.Vector3(0,1,0)).normalize();
      const arriba=new T.Vector3().crossVectors(derecha,eje).normalize();
      const s=T.MathUtils.smoothstep;
      const cargaBoca=s(f,.1,.23)*(1-s(f,.259,.302));
      const u=s(f,.25,.3)*(1-s(f,.847,.93));
      const pulso=pulsoAliento(f),acento=.41+.86*pulso;
      const salida=origen.clone().addScaledVector(eje,.64*u);
      // Las puntas convergen mientras sostiene el aire. Un destello
      // transversal marca cada latigazo sin cubrir los ojos.
      const foco=origen.clone().addScaledVector(eje,.19+.23*u);
      if(cargaBoca){
        for(let j=0;j<6;j++){
          const ang=j*Math.PI/3+f*8,radio=.58-.43*cargaBoca;
          const p=foco.clone().addScaledVector(derecha,Math.cos(ang)*radio).addScaledVector(arriba,Math.sin(ang)*radio);
          arco(foco,p,.041*cargaBoca,.088,5);
        }
      }
      const brillo=.46*cargaBoca+pulso;
      for(const signo of [-1,1]){
        arco(foco,foco.clone().addScaledVector(derecha,signo*.63*brillo),.068*brillo,0,1);
        arco(foco,foco.clone().addScaledVector(arriba,signo*.27*brillo),.041*brillo,0,1);
      }
      arco(origen,salida,.23*acento*u,.10,7);
      const blancos=[];
      if(enJuego){
        for(const {point,phase} of rayos??[])blancos.push({fin:local(point),fase:phase});
        if(!blancos.length&&u)blancos.push({fin:salida.clone().addScaledVector(eje,2*u),fase:f});
      }else{
        // En el taller, repetir la misma secuencia al recorrer la línea de tiempo.
        const fase=BREATH_PULSES.findLast(p=>p<=f);
        if(fase!=null)for(const [j,lado] of [-1,2,-2,1].entries()){
          blancos.push({fin:salida.clone().addScaledVector(eje,6).addScaledVector(derecha,lado*2.4),
            fase:fase+j*BREATH_STAGGER/BREATH_DURATION});
        }
      }
      for(const [j,{fin,fase}] of blancos.entries()){
        // La rama anterior se afina mientras la siguiente golpea.
        const edad=(f-fase)*BREATH_DURATION;
        if(edad<0||edad>=.105)continue;
        const peso=u*(1-s(edad,.012,.105));
        const tramo=fin.distanceTo(salida);
        const nudo=salida.clone().lerp(fin,.38);
        const lado=j%2===0?1:-1;
        nudo.y+=Math.min(2.7,.17*tramo)+.32*ruido();
        nudo.x+=lado*(.28+Math.min(1.2,tramo*.09));
        // Un blanco detrás recibe el arco por encima de la cresta.
        if(fin.z>origen.z)nudo.y=Math.max(nudo.y,origen.y+1.26);
        const grosor=(.138+.038*pulso)*peso;
        arco(salida,nudo,grosor,.49,13);
        arco(nudo,fin,.84*grosor,.76,22);
        if(fin.z<=origen.z)arco(salida,fin,.28*grosor,1.04,18);
        for(let k=1;k<4;k++){
          const raiz=nudo.clone().lerp(fin,k*.2);
          const punta=raiz.clone().add(new T.Vector3(ruido()*2,ruido()*1.5,ruido()*2));
          arco(raiz,punta,.041*peso,.37,9);
        }
      }
    }
    if(impacto&&ladoGolpe){
      // Incluso en tijera la descarga sale de una sola punta. La defensa
      // devuelve un abanico corto hacia la mano, sin estallido en el pecho.
      const p=local(impacto.point),punta=nodo(impacto.tip);
      const u=T.MathUtils.clamp(edadImpacto/.1,0,1);
      const peso=1-T.MathUtils.smoothstep(u,.15,1);
      const distancia=punta.distanceTo(p);
      if(distancia>.002&&distancia<.55)
        arco(punta,p,(electrica?.058:.034)*peso,Math.min(.085,distancia*.3),5);
      if(impacto.blocked){
        const normal=impacto.normal.clone().transformDirection(inversa);
        const lado=new T.Vector3(0,Math.abs(normal.y)>.9?0:1,Math.abs(normal.y)>.9?1:0);
        lado.cross(normal).normalize();
        for(let j=-2;j<=2;j++){
          const eje=normal.clone().addScaledVector(lado,j*.58).normalize();
          const largo=(.32+.09*(j%2))*(.35+.65*u);
          arco(p.clone().addScaledVector(eje,u*largo),p.clone().addScaledVector(eje,largo),.031*peso,.028,3);
        }
      }
    }
    for(const {point,scale,time} of bursts){
      const p=local(point),progreso=1-time/.23;
      for(let i=0;i<9;i++){
        const ang=i*2.39996;
        const vector=new T.Vector3(Math.cos(ang),Math.sin(ang),ruido()).multiplyScalar(scale*(.37+progreso*.56));
        const inicio=p.clone().addScaledVector(vector,progreso*.94);
        const fin=p.clone().add(vector);
        arco(inicio,fin,.066*(1-progreso),.17,7);
        const rama=inicio.clone().lerp(fin,.51);
        arco(rama,rama.clone().add(new T.Vector3(ruido(),ruido(),ruido()).multiplyScalar(.47)),.033*(1-progreso),.083,4);
      }
    }
    for(const {centro,radio,stun} of descargas){
      const p=local(centro);
      for(let i=0;i<7;i++){
        const ang=tiempo*4+i*2*Math.PI/7;
        const punto=x=>p.clone().add(new T.Vector3(Math.cos(x)*radio,.14*Math.sin(2*x)-(stun?0:.26),Math.sin(x)*radio));
        arco(punto(ang),punto(ang+2*Math.PI/7),stun?.052:.021,stun?.23:.025,5);
      }
    }
    if(!count)return;
    azul.array.fill(activo?255:0,0,finCuerpo);
    azul.array.fill(0,finCuerpo,count);
    indice.array.set(indices);
    for(const attr of [indice,pos,dir,ancho,azul])attr.needsUpdate=true;
    geo.setDrawRange(0,indices.length);m.visible=true;
  };
}
