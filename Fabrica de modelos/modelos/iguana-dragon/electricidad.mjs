import * as T from 'three';
import {movimiento,secuencia} from './combo.mjs';
import {crearOnda} from './onda.mjs';
import {IMPACTO_STOMP} from './combate.mjs';
import {STOMP_RADIUS,STOMP_SPEED} from '../../../src/dragon.js';

// Las ramas comparten un búfer. El shader abre cada cinta perpendicular a la vista.
export function electricidad(grupo,rig,materiales){
  const max=6144,geo=new T.BufferGeometry(),indices=[];
  const mostrarOnda=crearOnda(grupo,materiales);
  function buffer(nombre,n){
    const a=new T.BufferAttribute(new Float32Array(max*n),n).setUsage(T.DynamicDrawUsage);
    geo.setAttribute(nombre,a);return a;
  }
  const pos=buffer('position',3),dir=buffer('siguiente',3),ancho=buffer('ancho',1),lado=buffer('lado',1);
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
  return (accion,f,{tiempo=f,carga=0,electrica=true,descargas=[],direccion,impacto,bursts=[],onda,rayos,enJuego=false}={})=>{
    const activo=accion==='tormenta'?Math.max(carga,Math.sin(Math.PI*f)):carga;
    [accion,f]=movimiento(accion,f);
    const ladoGolpe=secuencia.find(g=>g.id===accion)?.mano;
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
    if(activo||soplo){
      arco(nodo('CuernoL'),nodo('CuernoR'),.026,.22);
      for(const id of ['L','R']){
        arco(nodo('Cuerno'+id),nodo('Abanico'+id),.032,.17);
        arco(nodo('Abanico'+id),nodo('PuntaAla'+id),.036,.18,14);
        if(soplo)arco(nodo('Cuerno'+id),nodo('Boca'),.021,.1);
      }
    }
    for(const id of ['L','R']){
      const mano=nodo('Hand'+id);
      if(activo)arco(nodo('UpperArm'+id),mano,.041*activo,.24);
      const golpea=ladoGolpe==='ambas'||id===ladoGolpe;
      const fuerza=activo?1.35:electrica?1:.63;
      if(activo||electrica||golpea){
        // Desde el brazal hasta cada uña, con un arco transversal entre dedos.
        const pulso=.68+.32*Math.sin(19*tiempo+(id==='L'?0:2));
        const potencia=fuerza*(golpea||activo?1:pulso*.61);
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
            if(ultimo&&(f<ultimo.f||tiempo-ultimo.t>.13))historia.length=0;
            if(!historia.length||tiempo>ultimo.t)historia.push({f,t:tiempo,p:punta.clone().applyMatrix4(grupo.matrixWorld)});
            while(historia.length>8||tiempo-historia[0].t>.115)historia.shift();
            estelas.set(llave,historia);
            for(let i=1;i<historia.length;i++){
              arco(local(historia[i-1].p),local(historia[i].p),.043*potencia*i/historia.length,.056,3);
            }
          }
        }
      }
      if(golpea&&f>.28&&f<.76){
        const filo=nodo('Uña1'+id);
        for(let j=0;j<3;j++){
          const extremo=filo.clone().add(new T.Vector3((id==='L'?-1:1)*.49,.2+j*.096,.21));
          arco(nodo('Uña'+j+id),extremo,.03*fuerza*Math.sin((f-.28)/.48*Math.PI),.124,10);
        }
      }
    }
    if(soplo&&f>.24){
      const origen=nodo('Boca'),eje=direccion?direccion.clone().transformDirection(inversa):new T.Vector3(0,-.09,-1);
      const derecha=new T.Vector3().crossVectors(eje,new T.Vector3(0,1,0)).normalize();
      const u=T.MathUtils.smoothstep(f,.24,.3)*(1-T.MathUtils.smoothstep(f,.78,.93));
      const acento=1+.32*Math.cos((f-.3)*Math.PI*2/.15);
      const salida=origen.clone().addScaledVector(eje,.64*u);
      arco(origen,salida,.23*acento*u,.10,7);
      const blancos=rayos?.length?rayos.map(local):[];
      if(!blancos.length){
        // En vacío, el rayo se disipa delante del hocico. La mesa muestra
        // las cuatro trayectorias aunque no haya criaturas en la escena.
        for(const j of enJuego?[0]:[-2,-1,1,2]){
          blancos.push(salida.clone().addScaledVector(eje,(enJuego?2:6)*u).addScaledVector(derecha,j*2.4*u));
        }
      }
      for(const [j,fin] of blancos.entries()){
        const tramo=fin.distanceTo(salida);
        const nudo=salida.clone().lerp(fin,.38);
        const lado=j%2===0?1:-1;
        nudo.y+=Math.min(2.7,.17*tramo)+.32*ruido();
        nudo.x+=lado*(.28+Math.min(1.2,tramo*.09));
        // Un blanco detrás recibe el arco por encima de la cresta.
        if(fin.z>origen.z)nudo.y=Math.max(nudo.y,origen.y+1.26);
        const grosor=.163*acento*u;
        arco(salida,nudo,grosor,.49,13);
        arco(nudo,fin,.84*grosor,.76,22);
        if(fin.z<=origen.z)arco(salida,fin,.28*grosor,1.04,18);
        for(let k=1;k<4;k++){
          const raiz=nudo.clone().lerp(fin,k*.2);
          const punta=raiz.clone().add(new T.Vector3(ruido()*2,ruido()*1.5,ruido()*2));
          arco(raiz,punta,.041*u,.37,9);
        }
      }
    }
    if(impacto&&ladoGolpe)for(const id of ladoGolpe==='ambas'?['L','R']:[ladoGolpe]){
      const p=local(impacto);
      for(let j=0;j<3;j++)arco(nodo('Uña'+j+id),p,electrica?.059:.034,.19,8);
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
    indice.array.set(indices);
    for(const attr of [indice,pos,dir,ancho])attr.needsUpdate=true;
    geo.setDrawRange(0,indices.length);m.visible=true;
  };
}
