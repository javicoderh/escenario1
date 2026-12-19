import * as T from 'three';
import {copas} from './estructura.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';

const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const shader=materialesGLSL(import.meta.url,fuentes);

export function crearPetalos(suelo){
  const grupo=new T.Group(),tiempo={value:0};
  grupo.name='Pétalos de sakura';
  let semilla=14673;
  function azar(){semilla=(1664525*semilla+1013904223)>>>0;return semilla/4294967296;}
  // Una geometría por capa. Los pétalos de suelo siguen la pendiente de la isla.
  for(const aire of [false,true]){
    const g=new T.InstancedBufferGeometry();
    const contorno=[[0,0,0],[0,-1,1],[.53,-.48,1],[.68,.26,1],[.5,.84,1],[.2,1,1],
      [0,.68,1],[-.24,1,1],[-.52,.84,1],[-.66,.24,1],[-.55,-.48,1]];
    g.setAttribute('position',new T.Float32BufferAttribute(contorno.flat(),3));
    g.setIndex(Array.from({length:10},(_,i)=>[0,i+1,1+(i+1)%10]).flat());
    const origen=[],variacion=[],n=aire?460:2200;
    for(let i=0;i<n;i++){
      const [x,y,z,r]=copas[Math.floor(azar()*copas.length)];
      const a=azar()*Math.PI*2,d=(aire?r:5)*azar()**1.6;
      const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
      const h=suelo(px,pz);
      origen.push(px,aire?y-.3:h+.042+.023*azar(),pz,.073+.12*azar());
      variacion.push(azar(),azar(),(suelo(px+.2,pz)-h)*5,(suelo(px,pz+.2)-h)*5);
    }
    g.setAttribute('origen',new T.InstancedBufferAttribute(new Float32Array(origen),4));
    g.setAttribute('variacion',new T.InstancedBufferAttribute(new Float32Array(variacion),4));
    g.instanceCount=n;
    const material=shader('petalo',{side:T.DoubleSide,uniforms:{tiempo,aire:{value:aire}}});
    const m=new T.Mesh(g,material);
    m.name=aire?'Lluvia de sakura':'Pétalos entre raíces';
    m.raycast=()=>{};
    g.boundingSphere=new T.Sphere(new T.Vector3(0,10,2),34);
    grupo.add(m);
  }
  return {grupo,actualizar(t){tiempo.value=t;}};
}
