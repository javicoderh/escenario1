import * as T from 'three';
import {cargarSuperficies} from './figura.mjs';
import {materialesGLSL} from './glsl.mjs';

const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const shader=materialesGLSL(import.meta.url,fuentes);
const nombre='Ola · cresta de espuma';
const {clamp,smoothstep}=T.MathUtils;

// Contornos Bézier de la lámina. Seccionamos las caras longitudinalmente
// para que la punta y la espuma conserven su perfil al doblar la cinta.
function perfil(){
  const xyz=[],rgb=[];
  function capa(tono,z,inicio,tramos){
    const forma=new T.Shape();
    forma.moveTo(...inicio);
    for(const tramo of tramos)forma.bezierCurveTo(...tramo);
    const puntos=forma.getPoints(12);
    const caras=T.ShapeUtils.triangulateShape(puntos,[]);
    const c=new T.Color(tono);
    function cortar(poligono,x,signo){
      const salida=[];
      for(let i=0;i<poligono.length;i++){
        const a=poligono[i],b=poligono[(i+1)%poligono.length];
        if((a.x-x)*signo>=0)salida.push(a);
        if((a.x-x)*(b.x-x)<0)salida.push(a.clone().lerp(b,(x-a.x)/(b.x-a.x)));
      }
      return salida;
    }
    for(const cara of caras){
      const vertices=cara.map(i=>puntos[i]);
      const min=Math.floor(Math.min(...vertices.map(v=>v.x))/39),max=Math.floor(Math.max(...vertices.map(v=>v.x))/39);
      for(let j=min;j<=max;j++){
        const pol=cortar(cortar(vertices,j*39,1),j*39+39,-1);
        for(let i=1;i+1<pol.length;i++)for(const p of [pol[0],pol[i],pol[i+1]]){
          xyz.push((p.x-72)/1096,(951-p.y)/1096,z);rgb.push(c.r,c.g,c.b);
        }
      }
    }
  }
  capa(0xffffff,0,[72,951],[
    [378,879,685,856,790,815],[937,762,1011,517,963,461],
    [941,459,964,440,974,472],[1031,447,1095,480,1127,533],
    [1105,398,1005,303,912,209],[1102,325,1224,541,1141,803],
    [1100,950,1022,985,881,984],[661,984,211,980,72,951]]);
  capa(0x0b18f9,.001,[128,950],[
    [443,894,731,880,822,835],[945,789,1032,548,964,460],
    [985,405,1111,435,1131,577],[1143,786,1073,947,921,948],
    [661,956,283,955,128,950]]);
  capa(0x0b18f9,.001,[959,445],[
    [1077,416,1040,344,978,266],[1070,354,1102,423,1116,484],
    [1076,434,1015,432,959,445]]);
  capa(0x00f7ff,.002,[211,944],[
    [451,924,748,894,875,857],[1009,818,1092,543,1001,459],
    [1140,540,1079,853,927,893],[816,921,429,937,211,944]]);
  capa(0xffffff,.003,[1132,531],[
    [1123,455,1049,325,956,359],[928,366,903,382,900,404],
    [861,403,824,443,844,476],[857,502,887,507,906,486],
    [866,492,880,431,930,449],[932,469,953,481,970,464],
    [929,447,1001,411,1053,443],[1093,460,1112,488,1132,531]]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  return g;
}

// En Blender y en el visor se puede recorrer una pose en ambos sentidos.
export function muestraOla(actor){
  const raiz=new T.Bone(),m=new T.Mesh(perfil(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  raiz.name='Estela de agua';m.name=nombre;raiz.add(m);actor.grupo.add(raiz);
  const x=new T.Vector3(1,0,0),tipo=new T.Vector3();
  return (punto,direccion,largo,ancho)=>{
    const longitud=Math.max(.00001,largo);
    tipo.copy(direccion).normalize();
    raiz.position.copy(punto).addScaledVector(tipo,-longitud);
    raiz.quaternion.setFromUnitVectors(x,tipo);
    raiz.scale.set(longitud,Math.max(.00001,ancho),longitud);
  };
}

// En partida las muestras están en el espacio del mundo, independientes
// de que el compañero se gire o de que la flecha siga un blanco móvil.
export function crearOla(id,ancho,vida){
  const perfilOla=perfil(),n=16,camino=Array.from({length:n},()=>new T.Vector3());
  const mat=shader('ola',{vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{camino:{value:camino},ancho:{value:ancho},opacidad:{value:1}}});
  const malla=new T.Mesh(perfilOla,mat);
  malla.name=nombre;malla.visible=false;malla.frustumCulled=false;malla.userData.noContact=true;
  cargarSuperficies(id).then(piezas=>{
    const pieza=piezas?.get(nombre);
    if(pieza)perfilOla.copy(pieza.geometry).applyMatrix4(pieza.matrix);
  }).catch(error=>console.warn('Se conserva la ola de origen.',error));
  const historia=Array.from({length:64},()=>({pos:new T.Vector3(),t:0}));
  let cursor=0,cantidad=0;
  const muestra=i=>historia[(cursor-i+historia.length)%historia.length];
  function reset(){cantidad=0;malla.visible=false;}
  function actualizar(t){
    if(cantidad<2){malla.visible=false;return;}
    const fin=muestra(0).t,inicio=Math.max(t-vida,muestra(cantidad-1).t);
    if(fin<=inicio){reset();return;}
    let k=1;
    for(let i=n-1;i>=0;i--){
      const fecha=inicio+(fin-inicio)*i/(n-1);
      while(k<cantidad-1&&muestra(k).t>fecha)k++;
      const a=muestra(k),b=muestra(k-1);
      camino[i].lerpVectors(a.pos,b.pos,clamp((fecha-a.t)/Math.max(.00001,b.t-a.t),0,1));
    }
    const peso=1-smoothstep(t-fin,vida*.1,vida);
    mat.uniforms.ancho.value=ancho*peso*smoothstep(fin-inicio,0,.07);
    mat.uniforms.opacidad.value=peso;
    malla.visible=true;
  }
  return {malla,reset,actualizar,push(pos,t){
    if(cantidad && t-muestra(0).t>vida)reset();
    if(!cantidad||t>muestra(0).t+.0001){
      cursor=(cursor+1)%historia.length;cantidad=Math.min(cantidad+1,historia.length);
    }
    muestra(0).pos.copy(pos);muestra(0).t=t;
  }};
}
