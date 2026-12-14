import * as T from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {figura,cargarSuperficies} from '../../lib/figura.mjs';
import {osario} from './reliquias.mjs';

const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const shader=materialesGLSL(import.meta.url,fuentes);

export function crearAnima(original=false){
  const t=figura('Cometa de amatista'),grupo=new T.Bone();
  grupo.name='Espíritu oscuro';
  const cabeza=t.eje(grupo,'Calavera del cometa',0,-.097,0);
  cabeza.rotation.y=Math.PI;
  cabeza.scale.setScalar(1.17);
  osario(t,cabeza,'cometa');
  const cola=t.eje(grupo,'Llamas del cometa');
  // +Z es la dirección de vuelo. Los mechones rodean el núcleo por detrás
  // y se alternan en profundidad para que también haya fuego de perfil.
  const tonos=[0x511194,0x8622d8,0xc545ff,0xf29fff];
  for(let i=0;i<12;i++){
    const a=i*2.4, largo=i===0?.95:.47+.35*(.5+.5*Math.sin(i*4.2));
    const radio=i===0?0:.078+.054*(i%3)/2;
    const puntos=Array.from({length:8},(_,j)=>{
      const u=j/7,k=a+.81*Math.sin(5*u+i)*u;
      return [radio*Math.cos(k)*(1-.47*u),radio*Math.sin(k)+.12*u+.05*u*Math.sin(10*u+a),
        -.013-largo*u];
    });
    const r=i===0?.109:.04+.019*(i%2);
    t.curva(cola,tonos[i%3],puntos,[.23*r,r,r*.82,r*.59,r*.52,r*.28,r*.19,.0004],true,8);
    t.curva(cola,tonos[i%3+1],puntos.map(([x,y,z],j)=>
      [x+Math.cos(a)*r*.71*(1-j/7),y+Math.sin(a)*r*.71*(1-j/7),z]),
      [r*.21,r*.32,r*.18,r*.16,r*.08,.0002],true,6);
    if(i>0)t.gema(cola,0xf180ff,.17*Math.cos(a),.075+.19*Math.sin(a),-.09-(i%7)*.115,.005,.01,.032,true);
  }
  for(let i=0;i<3;i++){
    const s=i===0?0:i===1?1:-1;
    t.curva(cola,[0xffc4ff,0xcd49ff,0x9b25ff][i],
      [[0,.15,.03],[s*.033,.205,.017],[s*.027,.243,-.039],[s*.069,.265,-.134],[s*.085,.259,-.26]],
      [.018,.032,.017,.021,.0003],true);
  }
  t.unir();
  const velo=cola.children[0];
  velo.name='Velo de ánima';
  if(original)return grupo;
  const partes=[...cabeza.children,velo];
  const marfil=cabeza.children[0];
  marfil.material.dispose();
  marfil.material=shader('marfil',{vertexColors:true,uniforms:{borde:{value:0}}});
  const tinta=new T.Mesh(marfil.geometry,shader('marfil',{side:T.BackSide,vertexColors:true,uniforms:{borde:{value:.0055}}}));
  tinta.name='Tinta · Cometa';
  cabeza.add(tinta);
  velo.material=shader('anima',{vertexColors:true,transparent:true,depthWrite:false,uniforms:{reloj:{value:0}}});
  grupo.traverse(o=>{o.userData.noContact=true;});
  // Las copias en vuelo comparten las superficies, incluso si el GLB llega
  // después de la primera descarga.
  cargarSuperficies('nigromante').then(piezas=>{
    for(const m of partes){
      const pieza=piezas?.get(m.name);
      if(pieza)m.geometry.copy(pieza.geometry).applyMatrix4(pieza.matrix);
    }
  }).catch(error=>console.warn('Se conserva el cometa de origen.',error));
  return grupo;
}
