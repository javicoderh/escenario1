import * as THREE from 'three';
import {ISLAND,ISLAND_GRID,HUNTING_ZONES,terrainHeight} from './island.js';
import {SAKURA} from './sakura-lobo.js';
import {crearModelo as crearSakura} from '../Fabrica de modelos/modelos/sakura-lobo/modelo.mjs';
import {crearPetalos} from '../Fabrica de modelos/modelos/sakura-lobo/petalos.mjs';
export function createIsland() {
  const group=new THREE.Group();group.name='Isla del Alba · ocho zonas de caza';group.visible=false;
  const {size,segments}=ISLAND_GRID;
  const geometry=new THREE.PlaneGeometry(size,size,segments,segments);geometry.rotateX(-Math.PI/2);
  const p=geometry.attributes.position,colors=[];
  const sand=new THREE.Color('#c5b38c'),grass=new THREE.Color('#668b77'),rock=new THREE.Color('#516479');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)+ISLAND.x,z=p.getZ(i)+ISLAND.z,r=Math.hypot(x-ISLAND.x,z-ISLAND.z),h=terrainHeight(x,z);
    p.setXYZ(i,x,h??(-1.8-Math.max(0,r-84)*.15),z);
    const color=sand.clone().lerp(grass,THREE.MathUtils.smoothstep(84-r,5,19));
    const clearing=HUNTING_ZONES.find(q=>Math.hypot(q.x-x,q.z-z)<q.radius);
    if(clearing){const i=HUNTING_ZONES.indexOf(clearing),tint=new THREE.Color(['#8b9b78','#4f7c72','#859c96','#b9a478','#8993a3','#a5ad8b','#9a91ac','#acb6a0'][i]);color.lerp(tint,.65);}
    color.lerp(rock,Math.max(0,(h??0)-3.3)*.16);color.multiplyScalar(.94+.06*Math.sin(x*.9)*Math.cos(z*.7));colors.push(color.r,color.g,color.b);
  }
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95})));
  const wood=new THREE.MeshStandardMaterial({color:'#70596b',roughness:.8});
  const trim=new THREE.MeshStandardMaterial({color:'#c7d5bd',emissive:'#477e80',emissiveIntensity:.18});
  function box(x,y,z,w,h,d,material){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);group.add(mesh);return mesh;}
  for(let z=-339;z<=-305;z+=1.2)box(170,1.10,z,7,.3,1.08,wood);
  for(let z=-336;z<=-307;z+=8)for(const x of [167,173]){box(x,.2,z,.28,2.4,.28,wood);box(x,1.65,z,.38,.16,.38,trim);}
  // Eight quiet clearings, each with a numbered boundary, approaches and a marker.
  for(let i=0;i<HUNTING_ZONES.length;i++){
    const zone=HUNTING_ZONES[i],points=[];
    for(let j=0;j<=96;j++){const a=j/96*Math.PI*2,x=zone.x+Math.cos(a)*zone.radius,z=zone.z+Math.sin(a)*zone.radius;points.push(new THREE.Vector3(x,(terrainHeight(x,z)??0)+.08,z));}
    const border=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:i%2?'#c2a9dc':'#b9d7bc',transparent:true,opacity:.65}));group.add(border);
    for(let j=0;j<8;j++){
      const a=j/8*Math.PI*2,x=zone.x+Math.cos(a)*16,z=zone.z+Math.sin(a)*16;
      box(x,(terrainHeight(x,z)??0)+.45,z,.35,.9,.35,trim);
    }
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#142c32ee';ctx.fillRect(0,0,256,128);ctx.fillStyle='#e0ebcf';ctx.textAlign='center';ctx.font='bold 38px sans-serif';ctx.fillText(`0${i+1}`,128,50);ctx.font='16px sans-serif';ctx.fillText(zone.name,128,83);ctx.fillStyle='#aac6ba';ctx.font='13px sans-serif';ctx.fillText('ZONA DE CAZA',128,108);
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    const sign=new THREE.Sprite(new THREE.SpriteMaterial({map,depthWrite:false}));sign.position.set(zone.x,(terrainHeight(zone.x,zone.z)??0)+3,zone.z);sign.scale.set(9,4.5,1);group.add(sign);
    const path=[];
    for(let j=0;j<=24;j++){const u=j/24,x=ISLAND.x+(zone.x-ISLAND.x)*u,z=ISLAND.z+(zone.z-ISLAND.z)*u;path.push(new THREE.Vector3(x,terrainHeight(x,z)+.04,z));}
    const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(path),new THREE.LineBasicMaterial({color:'#c7bda0',transparent:true,opacity:.55}));group.add(line);
  }
  const foliage=new THREE.MeshStandardMaterial({color:'#416c67',roughness:.9}),bark=new THREE.MeshStandardMaterial({color:'#65556b',roughness:1});
  for(let i=0;i<32;i++){
    const a=i*2.39996,r=25+(i%4)*12,x=ISLAND.x+Math.cos(a)*r,z=ISLAND.z+Math.sin(a)*r;
    if(HUNTING_ZONES.some(q=>Math.hypot(q.x-x,q.z-z)<18) ||
      (Math.abs(x-SAKURA.x)<23 && Math.abs(z-SAKURA.z)<10))continue;
    const y=terrainHeight(x,z);box(x,y+1,z,.4,2,.4,bark);
    const crown=new THREE.Mesh(new THREE.ConeGeometry(1.5,3.7,7),foliage);crown.position.set(x,y+3.1,z);group.add(crown);
  }
  let sakura,petalos;
  return {group,update(visible,time=0){
    group.visible=visible;
    if(!visible)return;
    if(!sakura){
      sakura=crearSakura();
      sakura.grupo.position.set(SAKURA.x,SAKURA.y,SAKURA.z);
      sakura.grupo.rotation.y=SAKURA.rotation;
      petalos=crearPetalos((x,z)=>terrainHeight(SAKURA.x+z,SAKURA.z-x)-SAKURA.y);
      petalos.grupo.position.copy(sakura.grupo.position);
      petalos.grupo.rotation.copy(sakura.grupo.rotation);
      group.add(sakura.grupo,petalos.grupo);
    }
    sakura.posar('reposo',0,{tiempo:time});
    petalos.actualizar(time);
  },dispose(){
    sakura?.grupo.removeFromParent();
    sakura?.liberar();
    group.traverse(o=>{if(o.material?.map)o.material.map.dispose();});
  }};
}
