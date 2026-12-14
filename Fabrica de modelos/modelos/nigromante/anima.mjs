import * as T from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';

const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const shader=materialesGLSL(import.meta.url,fuentes);

export function crearAnima(){
  const grupo=new T.Group();
  grupo.name='Espíritu oscuro';
  const material=shader('anima',{transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{reloj:{value:0}}});
  const velo=new T.Mesh(new T.SphereGeometry(1,32,20),material);
  velo.name='Velo de ánima';
  const gema=new T.Mesh(new T.OctahedronGeometry(.093),new T.MeshBasicMaterial({color:0xb0ffdb,toneMapped:false}));
  gema.scale.set(.7,1.09,.74);
  const corte=new T.MeshStandardMaterial({color:0x27192f,emissive:0x391d53});
  grupo.add(velo,gema);
  for(const s of [-1,1]){
    const placa=new T.Mesh(new T.OctahedronGeometry(1),corte);
    placa.position.set(.064*s,.034,.082);placa.scale.set(.048,.017,.043);placa.rotation.z=s*.37;
    grupo.add(placa);
  }
  return grupo;
}
