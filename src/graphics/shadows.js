import * as T from 'three';

// La profundidad se comparte entre los materiales de tinta, los PBR y el agua.
// La cámara de luz cubre la parte del mundo que rodea al jugador.
export function localShadows(renderer,scene,studio=false){
  const camera=new T.OrthographicCamera(-25,25,25,-25,.25,180);
  camera.layers.set(30);
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false});
  const map=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)});
  const center=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
  const matrix=new T.Matrix4(),casters=[];
  const lastEye=new T.Matrix4(),lastSun=new T.Vector3();
  let last=-Infinity,lastTime;
  function include(mesh){
    if(!mesh.layers.isEnabled(0)||mesh.layers.isEnabled(30))return;
    mesh.layers.enable(30);casters.push(mesh);
  }
  function due(now,profile,time,eye,sun){
    if(last===-Infinity||map.width!==profile.shadowSize)return true;
    if(now-last<1000/profile.shadowHz)return false;
    eye.updateWorldMatrix(true,false);
    return time!==lastTime||!lastEye.equals(eye.matrixWorld)||!lastSun.equals(sun);
  }
  function draw(now,profile,eye,sun,focus,time){
    const size=profile.shadowSize;
    map.setSize(size,size);
    const distance=focus?eye.position.distanceTo(focus):28;
    const span=studio?3:T.MathUtils.clamp(distance*1.2,19,67);
    eye.getWorldDirection(center).multiplyScalar(Math.min(distance,62)).add(eye.position);
    if(focus&&distance<62)center.lerp(focus,.7);
    // Alinear los movimientos laterales a la cuadrícula del mapa de sombras.
    right.crossVectors(camera.up,sun).normalize();up.crossVectors(sun,right);
    const texel=2*span/size;
    for(const axis of [right,up]){
      const v=center.dot(axis);
      center.addScaledVector(axis,Math.round(v/texel)*texel-v);
    }
    camera.position.copy(center).addScaledVector(sun,90);
    camera.lookAt(center);
    camera.left=camera.bottom=-span;camera.top=camera.right=span;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const old=scene.overrideMaterial,target=renderer.getRenderTarget();
    try{
      scene.overrideMaterial=depth;
      renderer.setRenderTarget(map);
      renderer.render(scene,camera);
      last=now;lastTime=time;lastEye.copy(eye.matrixWorld);lastSun.copy(sun);
    }finally{
      scene.overrideMaterial=old;
      renderer.setRenderTarget(target);
      for(const m of casters)m.layers.disable(30);
      casters.length=0;
    }
  }
  return {map,matrix,include,due,draw,invalidate(){last=-Infinity;},dispose(){map.dispose();depth.dispose();}};
}
