import {Box3, Matrix4, Triangle, Vector3} from 'three';

// A sphere follows a point on the animated model. Advance to the plane
// separating the sphere from the closest feature of the triangle. Repeating
// handles face, edge and vertex contacts, even when both endpoints miss.
const nearest=new Vector3(), normal=new Vector3(), point=new Vector3();
const blocks=new WeakMap();

export function isContactMesh(mesh){
  return mesh.isMesh && !mesh.userData.noContact && mesh.material.visible && !mesh.material.transparent;
}

// All current creatures animate rigid mesh parts. Their local triangles and
// bounds can be shared across instances and reused as their joints move.
function partition(g){
  if(blocks.has(g)) return blocks.get(g);
  const result=[], {index,attributes:{position}}=g;
  const count=index?.count??position.count;
  for(let start=0;start<count;start+=96){
    const end=Math.min(count,start+96), box=new Box3();
    for(let i=start;i<end;i++) box.expandByPoint(point.fromBufferAttribute(position,index?index.getX(i):i));
    result.push({start,end,box});
  }
  blocks.set(g,result);
  return result;
}
function firstTouch(start, travel, radius, triangle, limit, result) {
  let t=0;
  for(let i=0;i<10 && t<=limit;i++){
    point.copy(start).addScaledVector(travel,t);
    triangle.closestPointToPoint(point,nearest);
    normal.subVectors(point,nearest);
    const distance=normal.length();
    if(distance<1e-8) return;
    normal.multiplyScalar(1/distance);
    const closing=-normal.dot(travel);
    if(closing<=1e-7) return;
    const gap=distance-radius;
    if(gap<=.0001){
      if(t<result.fraction || (t===result.fraction && closing>result.closing)){
        result.fraction=t;
        result.closing=closing;
        result.point.copy(nearest);
        result.normal.copy(normal);
        result.travel.copy(travel);
      }
      return;
    }
    t+=gap/closing;
  }
}

// One tracker per swing. Keep the last transform of each moving part so a
// lunging or turning creature contributes to the relative velocity.
export function createContactTracker(target) {
  const parts=new Map(), bounds=new Box3(), triBounds=new Box3();
  const tri=new Triangle(), start=new Vector3(), travel=new Vector3();
  const localStart=new Vector3(), localEnd=new Vector3(), scale=new Vector3();
  const hit={fraction:Infinity,closing:0,point:new Vector3(),normal:new Vector3(),travel:new Vector3()};
  function frame(){
    target.updateWorldMatrix(true,true);
    for(const state of parts.values()) state.visible=false;
    target.traverseVisible(mesh=>{
      if(!isContactMesh(mesh)) return;
      let state=parts.get(mesh);
      if(!state){
        const inv=new Matrix4().copy(mesh.matrixWorld).invert();
        state={before:inv.clone(),now:inv};
        parts.set(mesh,state);
        if(!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      }
      state.visible=true;
      state.before.copy(state.now);
      state.now.copy(mesh.matrixWorld).invert();
    });
    for(const [mesh,state] of parts) if(!state.visible) parts.delete(mesh);
  }
  const tmp=new Vector3();
  function local(out,world,state,u) {
    out.copy(world).applyMatrix4(state.now);
    if(u<1) out.lerp(tmp.copy(world).applyMatrix4(state.before),1-u);
  }
  function sweep(samples,dt,from=0,to=1) {
    if(!(dt>0)) return null;
    hit.fraction=Infinity;
    hit.closing=0;
    for(const [mesh,state] of parts){
      const {geometry:g,matrixWorld:matrix}=mesh;
      const {index,attributes:{position}}=g;
      scale.setFromMatrixScale(matrix);
      const minScale=Math.min(scale.x,scale.y,scale.z);
      if(minScale<1e-6) continue;
      for(const sample of samples){
        local(localStart,sample.previous,state,from);
        local(localEnd,sample.current,state,to);
        bounds.makeEmpty().expandByPoint(localStart).expandByPoint(localEnd).expandByScalar(sample.radius/minScale);
        if(!bounds.intersectsBox(g.boundingBox)) continue;
        start.copy(localStart).applyMatrix4(matrix);
        travel.copy(localEnd).applyMatrix4(matrix).sub(start);
        if(travel.lengthSq()<1e-10) continue;
        for(const block of partition(g)){
          if(!bounds.intersectsBox(block.box)) continue;
          for(let i=block.start;i<block.end;i+=3){
            tri.setFromAttributeAndIndices(position,index?index.getX(i):i,index?index.getX(i+1):i+1,index?index.getX(i+2):i+2);
            triBounds.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
            if(!bounds.intersectsBox(triBounds)) continue;
            tri.a.applyMatrix4(matrix);tri.b.applyMatrix4(matrix);tri.c.applyMatrix4(matrix);
            if(tri.getArea()<1e-10) continue;
            firstTouch(start,travel,sample.radius,tri,Math.min(1,hit.fraction),hit);
          }
        }
      }
    }
    if(hit.fraction>1) return null;
    hit.speed=hit.closing/dt;
    return hit;
  }
  return {frame,sweep};
}
