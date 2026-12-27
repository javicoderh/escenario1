import * as THREE from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {disposeMeshes} from '../../../src/world-guides.js';
import {ataques,duracion,liberacion,ritmoAtaque} from './acciones.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const material=materialesGLSL(import.meta.url,fuentes);
const plano=color=>new THREE.MeshBasicMaterial({color,toneMapped:false});
const punto=(grupo,geo,mat)=>{
  const pieza=new THREE.Mesh(geo,mat);
  grupo.add(pieza);
  return pieza;
};

// Geometría de aviso en coordenadas del patio. La cresta, la zona de daño
// y el paso seguro se calculan desde el mismo origen y la misma dirección.
export function crearEfectos(altura){
  const grupo=new THREE.Group();
  const u={rumbo:{value:new THREE.Vector2()},ancho:{value:0},alcance:{value:0},carga:{value:0},
    radio:{value:0},tiempo:{value:0},gesto:{value:0}};
  const m=material('resaca',{uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  m.forceSinglePass=true;
  const geo=new THREE.PlaneGeometry(22,22,58,58);
  geo.rotateX(-Math.PI/2);
  const zona=punto(grupo,geo,m);
  zona.renderOrder=2;
  zona.frustumCulled=false;
  const oro=plano(0xffb648),blanco=plano(0xfff7cf),agua=plano(0x42e2ff);
  const marca=new THREE.Group(),sal=new THREE.Group();
  grupo.add(marca,sal);
  punto(marca,new THREE.TorusGeometry(.4,.032,6,32),agua);
  punto(marca,new THREE.TorusGeometry(.19,.017,6,28),blanco);
  const gota=new THREE.IcosahedronGeometry(1,1);
  punto(sal,gota,agua).scale.set(.16,.16,.42);
  punto(sal,gota,blanco).scale.set(.094,.094,.5);
  const gotas=[];
  for(let i=0;i<9;i++){
    const g=punto(sal,gota,i%2?blanco:agua);
    g.scale.set(.045,.035,.16+.024*i);
    gotas.push(g);
  }
  const astillas=new THREE.Group(),chips=[];
  grupo.add(astillas);
  for(let i=0;i<19;i++){
    const pieza=punto(astillas,new THREE.OctahedronGeometry(1),i%3?oro:blanco);
    chips.push(pieza);
  }
  const polvo=new THREE.Group();
  grupo.add(polvo);
  for(let i=0;i<10;i++)punto(polvo,gota,i%2?blanco:oro);
  const origen=new THREE.Vector3(Infinity,0,Infinity);
  function suelo(p){
    if(Math.abs(origen.x-p.x)+Math.abs(origen.z-p.z)<.012)return;
    origen.copy(p);
    zona.position.set(p.x,0,p.z);
    const v=geo.attributes.position;
    for(let i=0;i<v.count;i++)v.setY(i,altura(v.getX(i)+p.x,v.getZ(i)+p.z)+.052);
    v.needsUpdate=true;
  }
  function actualizar({move,ring,jet,flash,time},camara,rotura=null){
    const aviso=move && move.elapsed<move.a.aviso;
    marca.visible=!!aviso && move.id==='chorro';
    if(marca.visible){
      marca.position.copy(move.mark);
      marca.scale.setScalar(1.42-.64*move.elapsed/move.a.aviso);
      if(camara)marca.quaternion.copy(camara.quaternion);
    }
    zona.visible=!!ring || (!!aviso && move.id!=='chorro');
    if(zona.visible){
      const a=ring?ataques.campanada:move.a;
      const dato=ring??move;
      suelo(dato.origin);
      u.rumbo.value.set(dato.dir.x,dato.dir.z);
      u.gesto.value=ring?3:move.id==='pinza'?0:move.id==='carrera'?1:2;
      u.ancho.value=ring?a.ancho:(a.arco??a.abertura??a.ancho)*.5;
      u.alcance.value=ring?a.abertura*.5:a.alcance;
      u.radio.value=ring?.radius??0;
      u.carga.value=ring?1:move.elapsed/a.aviso;
      u.tiempo.value=time;
    }
    sal.visible=!!jet;
    if(jet){
      sal.position.copy(jet.point);
      sal.lookAt(jet.point.clone().add(jet.dir));
      for(const [i,g] of gotas.entries()){
        const t=(i/9+time*3)%1,angulo=i*2.4;
        g.position.set((.13+t*.12)*Math.cos(angulo),(.13+t*.12)*Math.sin(angulo),-.17-t*1.32);
      }
    }
    astillas.visible=!!rotura || !!flash;
    if(astillas.visible){
      const evento=rotura??flash;
      astillas.position.copy(evento.point);
      const f=evento.age/(rotura?1.12:.32);
      astillas.visible=f>=0&&f<1;
      for(const [i,g] of chips.entries()){
        const a=i*2.4,r=f*(rotura?1.72:.76);
        g.material=i%3?(evento.salt?agua:oro):blanco;
        g.scale.set(.072,.15,.041).multiplyScalar((rotura?1.5:.68)*(1-f));
        g.rotation.set(f*7,a+f*3,f*13);
        g.position.set(r*Math.cos(a),f*(2+i%4*.45)-(rotura?5.2:2.8)*f*f,r*Math.sin(a));
      }
    }
    const tPinza=move?.id==='pinza'?move.elapsed*ritmoAtaque:0;
    const arrastre=tPinza>.05 && tPinza<.32;
    polvo.visible=arrastre || (move?.id==='carrera' && move.elapsed>=move.a.aviso && move.elapsed<move.a.aviso+move.a.activo);
    if(polvo.visible){
      for(const [i,g] of polvo.children.entries()){
        const t=(i/10+time*2.6)%1,k=i%2?1:-1;
        const lateral=arrastre?1.46+.45*tPinza+.12*k:.83*k;
        const avance=arrastre?2.43-.57*t:Math.max(0,(move.elapsed-move.a.aviso)*move.a.velocidad-t*2.4);
        g.position.copy(move.origin).addScaledVector(move.dir,avance);
        g.position.x-=move.dir.z*lateral;
        g.position.z+=move.dir.x*lateral;
        g.position.y=altura(g.position.x,g.position.z)+.1+.42*Math.sin(t*Math.PI);
        g.scale.setScalar((arrastre?.091:.18)*(1-t));
      }
    }
  }
  actualizar({time:0});
  return {grupo,actualizar,liberar(){grupo.removeFromParent();disposeMeshes(grupo);}};
}

// La mesa reproduce el lanzamiento desde un origen fijo, incluso al arrastrar
// el deslizador hacia atrás. En el patio el actor y sus blancos están en el mundo.
export function mostrarEnMesa(fx,id,fase,boca){
  const a=ataques[id],t=fase*(a?duracion(a):liberacion);
  const datos={time:t};
  if(id==='liberacion'){
    fx.actualizar(datos,null,{point:new THREE.Vector3(0,2.43,0),age:t-.76});
    return;
  }
  const origin=new THREE.Vector3(),dir=new THREE.Vector3(0,0,-1);
  const move=datos.move={id,a,origin,dir,elapsed:t};
  if(id==='carrera'){
    dir.set(1,0,0);
    origin.x=-Math.min(a.alcance,Math.max(0,t-a.aviso)*a.velocidad);
  }
  if(id==='campanada'){
    dir.set(-Math.sin(.407),0,-Math.cos(.407));
    const radio=(t-a.aviso)*a.velocidad;
    if(radio>=0 && radio<=a.alcance)datos.ring={origin,dir,radius:radio,hits:new Set()};
  }
  if(id==='chorro'){
    move.mark=new THREE.Vector3(0,1,-8);
    const viaje=(t-a.aviso)*a.velocidad;
    const sentido=move.mark.clone().sub(boca);
    const distancia=sentido.length();
    if(viaje>=0 && viaje<distancia){
      sentido.normalize();
      datos.jet={dir:sentido,point:boca.clone().addScaledVector(sentido,viaje)};
    }else if(viaje>=distancia)datos.flash={point:move.mark,salt:true,age:(viaje-distancia)/a.velocidad};
  }
  fx.actualizar(datos);
}

export function crearPlaca(){
  const placa=new THREE.Group();
  const oro=plano(0xffc464),tinta=plano(0x32142c);
  const base=punto(placa,new THREE.CylinderGeometry(.41,.45,.085,8),oro);
  base.scale.z=.77;
  const asa=punto(placa,new THREE.BoxGeometry(.038,.015,.42),tinta);
  asa.position.set(-.073,.05,.01);asa.rotation.y=-.31;
  const filo=punto(placa,new THREE.TorusGeometry(.189,.026,6,17,2.13),tinta);
  filo.position.set(.063,.05,-.006);filo.rotation.set(-Math.PI/2,0,.38);
  punto(placa,new THREE.TorusGeometry(.54,.021,5,32),plano(0x99ffed)).rotation.x=Math.PI/2;
  placa.name='Placa de la guadaña';
  return placa;
}
