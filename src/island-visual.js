import * as THREE from 'three';
import {ISLAND,ISLAND_GRID,terrainHeight} from './island.js';
import {albaGround,createLandmarks} from './alba-landmarks.js';
import {albaPaint} from './alba-ink.js';
import {SAKURA} from './sakura-lobo.js';
import {prepareSakuraSpot} from './sakura-spot-view.js';
import {crearModelo as crearSakura} from '../Fabrica de modelos/modelos/sakura-lobo/modelo.mjs';
import {crearPetalos} from '../Fabrica de modelos/modelos/sakura-lobo/petalos.mjs';
export function createIsland() {
  const group=new THREE.Group();group.name='Isla del Alba · ocho zonas de caza';group.visible=false;
  const {size,segments}=ISLAND_GRID;
  const geometry=new THREE.PlaneGeometry(size,size,segments,segments);geometry.rotateX(-Math.PI/2);
  const p=geometry.attributes.position,colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)+ISLAND.x,z=p.getZ(i)+ISLAND.z,r=Math.hypot(x-ISLAND.x,z-ISLAND.z),h=terrainHeight(x,z);
    p.setXYZ(i,x,h??(-1.8-Math.max(0,r-ISLAND.radius)*.15),z);
    const color=albaGround(x,z);
    colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry,albaPaint('EARTH')));
  const wood=albaPaint('TIMBER','#865b60');
  const trim=albaPaint('BRONZE','#e2b778');
  function box(x,y,z,w,h,d,material){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);group.add(mesh);return mesh;}
  for(let z=-339;z<=-305;z+=1.2)box(170,1.10,z,7,.3,1.08,wood);
  for(let z=-336;z<=-307;z+=8)for(const x of [167,173]){box(x,.2,z,.28,2.4,.28,wood);box(x,1.65,z,.38,.16,.38,trim);}
  const landmarks=createLandmarks(group);
  let sakura,petalos,spot;
  return {group,
    get sakuraParts(){return group.visible&&spot?spot.parts:[];},
    update(visible,time=0,story,actor,route){
    group.visible=visible;
    if(!visible)return;
    landmarks(time,story);
    if(!sakura){
      sakura=crearSakura();
      sakura.grupo.position.set(SAKURA.x,SAKURA.y,SAKURA.z);
      sakura.grupo.rotation.y=SAKURA.rotation;
      petalos=crearPetalos((x,z)=>terrainHeight(SAKURA.x+z,SAKURA.z-x)-SAKURA.y);
      petalos.grupo.position.copy(sakura.grupo.position);
      petalos.grupo.rotation.copy(sakura.grupo.rotation);
      group.add(sakura.grupo,petalos.grupo);
      sakura.listo.then(()=>{
        if(sakura.grupo.parent===group)spot=prepareSakuraSpot(sakura);
      });
    }
    spot?.update(actor,route);
    sakura.posar('reposo',0,{tiempo:time});
    petalos.actualizar(time);
  },dispose(){
    sakura?.grupo.removeFromParent();
    sakura?.liberar();
    group.traverse(o=>{if(o.material?.map)o.material.map.dispose();});
  }};
}
