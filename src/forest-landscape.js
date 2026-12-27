import * as T from 'three';
import {albaPaint} from './alba-ink.js';
import {FOREST,FOREST_SCALE as S,pathDistance} from './forest-plan.js';
import {TILE,HALF_X,HALF_Z,terrainVertex,coastDistance,ramp,riverSection,rivers} from './forest-terrain.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {forestShader} from './forest-shaders.js';

const riverVertex=forestShader('river.vert'),riverFragment=forestShader('river.frag');

const colors=['#edc287','#49846b','#6b9856','#235859','#a89a78','#55516a','#303246','#693239','#a27b5f'].map(hex=>new T.Color(hex));
const [sand,jade,grass,fern,trail,slate,ash,wine,clay]=colors;

function patch(x0,z0,step){
  const vertices=[],rgb=[],indices=[],uv=[],c=new T.Color(),lookup=new Map();
  function point(i,j){
    const key=i+j*(TILE+1);
    if(lookup.has(key))return lookup.get(key);
    const x=x0+i,z=z0+j,y=terrainVertex(x,z);
    const u=(x-FOREST.x)/S,v=(z-FOREST.z)/S;
    const wave=Math.sin(x*.123+Math.sin(z*.47))*.18+Math.cos(z*.082-x*.047)*.22;
    const grove=ramp(-16,58,v);
    const basin=1-ramp(17,46,Math.hypot(u,v+16)+wave*6);
    const path=1-ramp(1.4,3.9,pathDistance(u,v)+wave);
    c.copy(fern).lerp(jade,.44+wave).lerp(grass,grove*(.66+wave*.7))
      .lerp(slate,ramp(27,42,y)*.74).lerp(ash,basin)
      .lerp(wine,basin*(.51+wave)).lerp(trail,path*.81).lerp(clay,path*basin)
      .lerp(sand,1-ramp(.44,2.7,y+.6*wave));
    const id=vertices.length/3;
    vertices.push(x,y,z);rgb.push(c.r,c.g,c.b);uv.push(x/3,z/3);
    lookup.set(key,id);
    return id;
  }
  for(let i=0;i<TILE;i+=step)for(let j=0;j<TILE;j+=step){
    const a=point(i,j),b=point(i,j+step),c=point(i+step,j),d=point(i+step,j+step);
    if(step===2||(i&&j&&i+step<TILE&&j+step<TILE))indices.push(a,b,c,b,d,c);
    else{
      // Conservar el borde a 2 m para que dos niveles contiguos encajen.
      const mid=point(i+step/2,j+step/2);
      function side(x,z,dx,dz,boundary){
        const count=boundary?step/2:1;
        for(let n=0;n<count;n++)indices.push(mid,point(x+dx*n/count,z+dz*n/count),
          point(x+dx*(n+1)/count,z+dz*(n+1)/count));
      }
      side(i,j,0,step,!i);side(i,j+step,step,0,j+step===TILE);
      side(i+step,j+step,0,-step,i+step===TILE);side(i+step,j,-step,0,!j);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

function waterways(group){
  const uniforms={clock:{value:0},night:{value:0},moon:{value:new T.Vector3()}};
  const material=new T.ShaderMaterial({vertexShader:riverVertex,fragmentShader:riverFragment,
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:true});
  for(const river of rivers){
    const n=Math.ceil((river.to-river.from)*S*1.6);
    const g=new T.PlaneGeometry(1,1,10,n),pos=g.attributes.position;
    const foam=[];
    for(let j=0;j<=n;j++){
      const v=river.from+(river.to-river.from)*j/n,section=riverSection(river,v);
      for(let i=0;i<=10;i++){
        const side=i/5-1;
        pos.setXYZ(j*11+i,FOREST.x+S*section.u+side*section.width,
          section.y-.16*Math.abs(side)**6,FOREST.z+S*v);
        foam.push(section.fall);
      }
    }
    g.setAttribute('rapids',new T.Float32BufferAttribute(foam,1));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name=river.east?'Estanques del Vidrio':'Cauce de la Costura';
    mesh.renderOrder=-2;group.add(mesh);
  }
  return (time,light)=>{
    uniforms.clock.value=time;uniforms.night.value=light.night;
    uniforms.moon.value.copy(light.moonDirection);
  };
}

export function createLandscape(group){
  const earth=albaPaint('EARTH'),tiles=[],water=waterways(group);
  for(let i=-HALF_X;i<HALF_X;i+=TILE)for(let j=-HALF_Z;j<HALF_Z;j+=TILE){
    const x=FOREST.x+i,z=FOREST.z+j;
    if(coastDistance(x+32,z+32)<-47)continue;
    const coarse=patch(x,z,8),mesh=new T.Mesh(coarse,earth);
    group.add(mesh);
    tiles.push({x,z,mesh,coarse});
  }
  // A distancia la costa completa se dibuja de una vez, también en los reflejos.
  const distant=new T.Mesh(mergeGeometries(tiles.map(t=>t.coarse)),earth);
  distant.name='Silueta del bosque';
  distant.visible=false;
  group.add(distant);
  const last=new T.Vector3(Infinity,0,0);
  return {
    update(camera,time,light){
      water(time,light);
      if(last.distanceToSquared(camera.position)<36)return;
      last.copy(camera.position);
      const far=Math.hypot(last.x-FOREST.x,last.z-FOREST.z,last.y)>780;
      if(far&&distant.visible)return;
      distant.visible=far;
      for(const tile of tiles){
        tile.mesh.visible=!far;
        const d=Math.hypot(last.x-tile.x-32,last.z-tile.z-32,Math.max(0,last.y-50));
        if(d<155&&tile.mesh.geometry===tile.coarse)tile.mesh.geometry=patch(tile.x,tile.z,2);
        if(d>196&&tile.mesh.geometry!==tile.coarse){
          tile.mesh.geometry.dispose();tile.mesh.geometry=tile.coarse;
        }
      }
    },
    dispose(){for(const tile of tiles)if(tile.mesh.geometry!==tile.coarse)tile.coarse.dispose();},
  };
}
