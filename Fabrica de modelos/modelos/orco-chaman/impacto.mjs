import * as THREE from 'three';
import {indiceRemate} from './baston.mjs';

// El primer aro se lee desde la cámara. El segundo se abre perpendicular a
// la velocidad del arma. Las gotas salen en el plano del golpe y luego caen.
export function crearImpacto(){
  const grupo=new THREE.Group();
  grupo.name='Estallido del bastón';
  grupo.visible=false;
  grupo.userData.noContact=true;
  const luz=()=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,
    side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false,forceSinglePass:true});
  const destello=new THREE.Mesh(new THREE.RingGeometry(.69,1,8),luz());
  const onda=new THREE.Mesh(new THREE.RingGeometry(.952,1,48),luz());
  const gotas=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),luz(),24);
  gotas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gotas.frustumCulled=false;
  grupo.add(destello,onda,gotas);
  const frente=new THREE.Vector3(0,0,1),arriba=new THREE.Vector3(0,1,0);
  const pieza=new THREE.Object3D(),eje=new THREE.Vector3(),color=new THREE.Color();
  let fuerza=1,remate=false,bloqueo=false;
  function iniciar({point,direction,strength,variant,blocked,normal},jade){
    grupo.position.copy(point);
    bloqueo=!!blocked;
    remate=variant===indiceRemate;
    fuerza=(.64+.48*strength)*(bloqueo?.62:remate?1.36:1);
    // Al bloquear, las chispas vuelven hacia el arma en la normal de la defensa.
    const salida=bloqueo?(normal??eje.copy(direction).negate()):direction;
    onda.quaternion.setFromUnitVectors(frente,salida);
    onda.material.color.set(bloqueo?0xff8737:jade?0x50ffc7:0x78edff);
    destello.material.color.set(bloqueo?0xffebac:jade?0xceffe0:0xffe298);
    gotas.count=bloqueo?8:remate?24:14;
    for(let i=0;i<gotas.count;i++){
      color.copy(i%3===0?onda.material.color:destello.material.color);
      if(i%4===0)color.set(0xffffff);
      gotas.setColorAt(i,color);
    }
    gotas.instanceColor.needsUpdate=true;
  }
  function mostrar(edad,camara){
    const u=edad/(bloqueo?.17:remate ? .38 : .29);
    grupo.visible=u>=0 && u<1;
    if(!grupo.visible)return;
    destello.quaternion.copy(camara.quaternion);
    const radio=fuerza*(.082+.78*u);
    destello.scale.set(radio,bloqueo?radio*.36:radio,radio);
    destello.material.opacity=1-THREE.MathUtils.smoothstep(u,.05,.4);
    onda.scale.setScalar(fuerza*(.06+.84*(1-(1-u)**3)));
    onda.material.opacity=.92*(1-u)**2;
    gotas.material.opacity=1-THREE.MathUtils.smoothstep(u,.24,1);
    for(let i=0;i<gotas.count;i++){
      const a=i*2.39996;
      eje.set(Math.cos(a),Math.sin(a),.19+.28*(i%5)).normalize().applyQuaternion(onda.quaternion);
      const d=fuerza*(.09+(.36+.11*(i%7))*(1-(1-u)**3));
      pieza.position.copy(eje).multiplyScalar(d);
      pieza.position.y-=u*u*.43;
      eje.y-=u*u*.95;
      pieza.quaternion.setFromUnitVectors(arriba,eje.normalize());
      const r=fuerza*(1-u)*(.012+.005*(i%3));
      pieza.scale.set(r,r*(3+4*(1-u)),r);
      pieza.updateMatrix();
      gotas.setMatrixAt(i,pieza.matrix);
    }
    gotas.instanceMatrix.needsUpdate=true;
  }
  return {grupo,iniciar,mostrar};
}
