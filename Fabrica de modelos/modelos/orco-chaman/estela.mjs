import * as THREE from 'three';

const {smoothstep}=THREE.MathUtils;
const pasos=32;
export function registrarEstela(rastro,frame,tiempo,fase,baston){
  if(fase<.21 || fase>.755)return;
  const e=frame.elements;
  const punta=new THREE.Vector3().setFromMatrixPosition(frame);
  const eje=new THREE.Vector3(e[4],e[5],e[6]).normalize();
  const borde=punta.clone().addScaledVector(eje,baston?.155:0);
  const base=punta.addScaledVector(eje,baston?-.57:-.36);
  rastro.push({borde,base,tiempo,fase});
  if(rastro.length>pasos)rastro.shift();
}

// Muestras del recorrido real del aro, independientes de la cámara y de los FPS.
// Las dos orillas se van reuniendo al envejecer cada sección de la estela.
export function crearEstela(){
  const g=new THREE.BufferGeometry(),indices=[];
  const pos=new THREE.BufferAttribute(new Float32Array(pasos*6),3).setUsage(THREE.DynamicDrawUsage);
  const uv=new THREE.BufferAttribute(new Float32Array(pasos*4),2).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('uv',uv);
  for(let i=2;i<pasos*2;i+=2)indices.push(i-2,i-1,i,i,i-1,i+1);
  g.setIndex(indices);
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{tono:{value:new THREE.Color()},filo:{value:new THREE.Color()}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`varying vec2 st;
      uniform vec3 tono,filo;
      void main(){
        float edad=st.x, r=st.y;
        float cola=1.0-smoothstep(.0,1.,edad);
        float borde=exp(-55.*abs(r-.042));
        float hilo=exp(-85.*abs(r-.185-.04*sin(edad*9.)));
        float luz=(.42*pow(1.-r,2.)+borde*.97+hilo*.64)*cola;
        gl_FragColor=vec4(mix(tono,filo,min(1.,borde*1.4+hilo)),luz);
        #include <colorspace_fragment>
      }`,
  });
  const malla=new THREE.Mesh(g,material);
  malla.name='Estela del bastón';
  malla.userData.noContact=true;
  malla.frustumCulled=false;
  malla.visible=false;
  const a=new THREE.Vector3(),b=new THREE.Vector3();
  function mostrar(rastro,ahora,duracion,jade){
    const vida=THREE.MathUtils.clamp(.27*duracion,.082,.215);
    let k=0;
    for(let i=rastro.length-1;i>=0 && k<pasos*2;i--){
      const {borde,base,tiempo,fase}=rastro[i];
      const edad=(ahora-tiempo)/vida;
      if(edad<0)continue;
      if(edad>=1)break;
      const ancho=(1-edad*edad)*smoothstep(fase,.21,.33)*(1-smoothstep(fase,.66,.755));
      a.copy(borde).lerp(base,.10*(1-ancho));
      b.copy(a).lerp(base,ancho);
      pos.setXYZ(k,a.x,a.y,a.z);uv.setXY(k++,edad,0);
      pos.setXYZ(k,b.x,b.y,b.z);uv.setXY(k++,edad,1);
    }
    malla.visible=k>=4;
    g.setDrawRange(0,Math.max(0,k-2)*3);
    pos.needsUpdate=uv.needsUpdate=true;
    material.uniforms.tono.value.set(jade?0x15dfad:0xff9534);
    material.uniforms.filo.value.set(jade?0xd0ffff:0xfff4b7);
  }
  return {malla,mostrar};
}

// La mesa de poses permite saltar a cualquier fotograma, incluso en reversa.
export function recorridoGesto(modelo,accion){
  const ruta=[];
  for(let j=0;j<=50;j++){
    modelo.posar(accion,j/50);
    modelo.foco.updateWorldMatrix(true,false);
    registrarEstela(ruta,modelo.foco.matrixWorld,j/50,j/50,true);
  }
  return ruta;
}
