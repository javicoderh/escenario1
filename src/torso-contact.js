import {Raycaster,Vector3} from 'three';

// El pivote del encuentro sirve al mapa y a la IA. El hueso y las superficies
// pertenecen a esta instancia del GLB y se actualizan con su postura.
const profiles=new WeakMap();
// Masas articuladas que se apartan de la raíz de navegación al atacar.
// El punto de mira vive en la malla que también recibe el proyectil.
const movingBodies=new WeakMap();
export function bindMovingBody(object,mesh,centerY,tracker,centerZ=0,shield=null){
  movingBodies.set(object,{mesh,centerY,centerZ,tracker,shield});
}
export const hasMovingBody=object=>movingBodies.has(object);
const ray=new Raycaster(),axis=new Vector3(),toward=new Vector3();
const scratch=new Vector3();
export function bindTorso(object,rig){
  const skin=[rig.Pellejo,rig.Esclavina,rig['Manto posterior']].filter(o=>o?.isMesh);
  if(!rig.Espina || !skin.length)return;
  const solids=Object.values(rig).filter(o=>o.isMesh && !o.userData.noContact && !o.material.transparent);
  profiles.set(object,{spine:rig.Espina,skin,solids});
}
export const hasTorso=object=>profiles.has(object);
// Un encuentro puede ocultar el grupo sin tocar la visibilidad de sus hijos.
export function isTargetVisible(object){
  if(!object)return false;
  for(let node=object;node;node=node.parent)if(node.visible===false)return false;
  return true;
}
export function torsoPart(object,mesh){
  if(movingBodies.get(object)?.shield===mesh)return false;
  const profile=profiles.get(object);
  return !profile||profile.skin.includes(mesh);
}

const chestLevels=[.6395,.55,.46],lowerChest=[.31];
function torsoAxis(profile,point,height=chestLevels[0]){
  // El esternón está en (0, .6395, -.325). Apuntar al interior a la
  // misma altura permite entrar por ambos flancos y por el dorso.
  return profile.spine.localToWorld(point.set(0,height,0));
}

function cast(profile,origin,direction,distance){
  ray.set(origin,direction);
  ray.far=distance;
  return ray.intersectObjects(profile.solids,false).find(hit=>
    hit.object.material.visible && isTargetVisible(hit.object));
}

export function aimAt(object,centerY,out){
  const profile=profiles.get(object);
  if(profile)return torsoAxis(profile,out);
  const body=movingBodies.get(object);
  // A altura cero el control de rumbo y alcance sigue usando la raíz.
  if(body && centerY!==0)return body.mesh.localToWorld(out.set(0,body.centerY,body.centerZ));
  object.getWorldPosition(out);
  out.y+=centerY??0;
  return out;
}

// Primera entrada en la superficie animada o en la esfera de combate.
// El radio adicional corresponde al núcleo del proyectil.
const bodyCenter=new Vector3(),travel=new Vector3();
const projectile=[{previous:null,current:null,radius:0}];
function movingBodyContact(body,start,end,radius){
  const sample=projectile[0];
  sample.previous=start;
  sample.current=end;
  sample.radius=Math.max(.001,radius);
  // El barrido usa tiempo normalizado. Aquí sólo interesa la entrada.
  const contact=body.tracker.sweep(projectile,1);
  if(contact)return {point:contact.point.clone(),blocked:contact.blocked};

  // En plena embestida la muesca puede estar ya dentro del cuerpo.
  // Comprobarlo contra la piel, sin conceder el golpe por agotar el vuelo.
  if(!body.mesh.geometry.boundingBox?.containsPoint(body.mesh.worldToLocal(scratch.copy(start))))return null;
  body.mesh.localToWorld(bodyCenter.set(0,body.centerY,body.centerZ));
  const distance=toward.subVectors(start,bodyCenter).length();
  if(distance>1e-6)toward.divideScalar(distance);
  else toward.set(0,0,1);
  ray.set(bodyCenter,toward);
  ray.far=Infinity;
  const first=ray.intersectObject(body.mesh,false)[0];
  return first && distance<=first.distance?{point:first.point}:null;
}
export function projectileContact(object,enemy,start,end,projectileRadius=0){
  if(hasTorso(object))return torsoCrossing(object,start,end);
  const body=movingBodies.get(object);
  if(body)return movingBodyContact(body,start,end,projectileRadius);
  const radius=enemy.radius??1;
  aimAt(object,enemy.centerY??0,bodyCenter);
  const c=start.distanceToSquared(bodyCenter)-(radius+projectileRadius)**2;
  let distance=0;
  if(c>0){
    const length=travel.subVectors(end,start).length();
    if(length<1e-7)return null;
    travel.divideScalar(length);
    const along=travel.dot(bodyCenter)-travel.dot(start),disc=along*along-c;
    if(along<0||disc<0)return null;
    distance=along-Math.sqrt(disc);
    if(distance>length)return null;
  }
  const point=start.clone().addScaledVector(travel,distance);
  point.sub(bodyCenter);
  if(point.lengthSq()<1e-10)point.subVectors(start,end);
  return {point:point.setLength(radius).add(bodyCenter)};
}

export function torsoSurface(object,origin,reach,low=false){
  const profile=profiles.get(object);
  if(!profile||!isTargetVisible(object))return null;
  object.updateWorldMatrix(true,true);
  // Buscar una entrada más baja en el mismo tórax si hay cobertura.
  // Con la guardia cerrada, frenar ante la primera pieza interpuesta.
  // Sólo el barrido del arma durante el ataque puede atribuir daño.
  let guard=null;
  for(const level of low?lowerChest:chestLevels){
    const anchor=torsoAxis(profile,new Vector3(),level);
    const normal=origin.clone().sub(anchor).setY(0);
    if(normal.lengthSq()<1e-8)normal.set(0,0,-1);
    normal.normalize();
    const from=scratch.copy(anchor).addScaledVector(normal,4);
    const hit=cast(profile,from,toward.copy(normal).negate(),4);
    if(!hit)continue;
    if(profile.skin.includes(hit.object))return approachSurface(anchor,normal,reach,hit,false);
    guard??=approachSurface(anchor,normal,reach,hit,true);
  }
  return guard;
}

function approachSurface(anchor,normal,reach,hit,blocked){
  const depth=4-hit.distance;
  const gap=reach>=1.5?1.32:reach<1?.59:.73;
  const stopDistance=depth+gap;
  const height=reach>=1.5?1.19:1.35;
  return {anchor,point:hit.point,mesh:hit.object,blocked,normal,depth,stopDistance,
    flightY:hit.point.y-height,obstacle:{x:anchor.x,z:anchor.z,radius:stopDistance-.1,dynamic:true}};
}

// Durante el salto el aliado conserva el impulso elegido al despegar. Solo se
// corrige al final el punto del efecto, nunca la posición del atacante.
export function planLeap(surface,tip){
  const offset=surface.point.clone().sub(tip);
  const height=Math.min(4.1,Math.max(0,offset.y));
  return offset.setY(0).clampLength(0,1.05).setY(height);
}

export function leapWeight(phase,contact){
  // La carga acaba al 12 %. La velocidad vertical se anula al morder o cortar.
  const t=(phase-contact)/(phase<contact?contact-.12:.96-contact);
  return Math.max(0,1-t*t);
}

export function chestContact(object,tip){
  const profile=profiles.get(object);
  if(!profile)return null;
  object.updateWorldMatrix(true,true);
  torsoAxis(profile,axis,lowerChest[0]);
  toward.subVectors(axis,tip).setY(0).normalize();
  // La punta debe rozar la piel a su propia altura, incluso si el enemigo gira.
  const start=scratch.copy(tip).addScaledVector(toward,-.12);
  const hit=cast(profile,start,toward,.24);
  return hit && profile.skin.includes(hit.object)?hit.point:null;
}

// Recorrer solo el segmento avanzado este cuadro. Un proyectil ya soltado
// puede fallar si el pecho se aparta del arco.
export function torsoCrossing(object,start,end){
  const profile=profiles.get(object);
  if(!profile)return null;
  const length=toward.subVectors(end,start).length();
  if(length<1e-7)return null;
  toward.divideScalar(length);
  torsoAxis(profile,axis);
  const along=Math.max(0,Math.min(length,scratch.subVectors(axis,start).dot(toward)));
  if(scratch.copy(start).addScaledVector(toward,along).distanceToSquared(axis)>9)return null;
  object.updateWorldMatrix(true,true);
  const hit=cast(profile,start,toward,length+.0001);
  return hit?{point:hit.point,blocked:!profile.skin.includes(hit.object)}:null;
}
