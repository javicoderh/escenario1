import * as THREE from 'three';
import {materialesGLSL} from '../../lib/glsl.mjs';
import {construir,prepararPose} from './cuerpo.mjs';

const fuentes=import.meta.env
  ? import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'})
  : null;
const shader=materialesGLSL(import.meta.url,fuentes);
const vector=()=>new THREE.Vector3();
const puntos=n=>Array.from({length:n},vector);
const suave=THREE.MathUtils.smoothstep;

// Las ventanas de contacto son independientes de la persistencia de la tinta.
export const ventanas={
  siega:{from:.41,to:.68,next:'retorno',acento:.55},
  retorno:{from:.33,to:.65,next:'verdugo',acento:.49},
  verdugo:{from:.46,to:.64,acento:.59},
  'media luna':{from:.50,to:.72,acento:.62},
};
function intensidad(accion,fase){
  const v=ventanas[accion];
  return v?suave(fase,v.from-.07,v.from+.025)*(1-suave(fase,v.to-.012,v.to+.135)):0;
}

function efecto(g,mat,nombre){
  const mesh=new THREE.Mesh(g,mat);
  mesh.name=nombre;mesh.frustumCulled=false;
  mesh.userData.noContact=true;mesh.raycast=()=>{};
  mesh.renderOrder=2;
  return mesh;
}

// La coordenada longitudinal sigue el tiempo de la hoja o el arco de la onda.
// El shader dibuja las hebras mucho más finas que la triangulación de la cinta.
function cinta(nombre,n,onda=false){
  const g=new THREE.BufferGeometry(),indices=[],uv=[];
  const pos=new THREE.Float32BufferAttribute(n*2*3,3).setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<n;i++){
    const k=2*i;
    uv.push(i/(n-1),0,i/(n-1),1);
    if(i<n-1)indices.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  g.setAttribute('position',pos);
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  const u={onda:{value:Number(onda)},tiempo:{value:0},intensidad:{value:1},impulso:{value:0},frio:{value:1.45}};
  const mat=shader('tajo',{uniforms:u,side:THREE.DoubleSide,transparent:true,
    forceSinglePass:true,depthWrite:false});
  const mesh=efecto(g,mat,nombre);
  mesh.visible=false;
  function pintar(i,a,b){
    pos.setXYZ(2*i,a.x,a.y,a.z);
    pos.setXYZ(2*i+1,b.x,b.y,b.z);
    if(i===n-1)pos.needsUpdate=true;
  }
  return {mesh,pintar,u,liberar(){g.dispose();mat.dispose();}};
}

// Astillas afiladas con trayectorias balísticas a partir del filo. El instante
// de emisión es fijo para que retroceder el visor reproduzca la misma chispa.
function crearPavesas(){
  const n=38,g=new THREE.BufferGeometry(),indices=[],color=[];
  const pos=new THREE.Float32BufferAttribute(n*4*3,3).setUsage(THREE.DynamicDrawUsage);
  for(let i=0;i<n;i++){
    const k=i*4;
    indices.push(k,k+1,k+2,k,k+2,k+3);
    const fria=i%5===0;
    color.push(...(fria?[0,.42,.39]:[.83,.031,.004]),...(fria?[0,.86,.69]:[1,.39,.01]),
      1,1,.85,...(fria?[.24,1,.92]:[1,.69,.07]));
  }
  g.setIndex(indices);g.setAttribute('position',pos);
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false});
  const mesh=efecto(g,mat,'Pavesas del filo');
  mesh.renderOrder=3;
  const centro=vector(),eje=vector(),ancho=vector();
  const semilla=i=>(i*.61803398875)%1;
  function dibujar(fase,duracion,golpe,pesado,leer,opacidad){
    mat.opacity=opacidad;
    let k=0;
    for(let i=0;i<n;i++){
      const suelo=pesado&&i<24;
      const salida=golpe+(suelo?.021*semilla(i):.17*semilla(i)-.087);
      const t=(fase-salida)*duracion,vida=.126+.17*semilla(5*i);
      if(t<0||t>=vida)continue;
      const muestra=leer(salida);
      centro.copy(suelo?muestra.punta:muestra.filo);
      const ang=2.39996*i;
      const vel=(suelo?6:4)*(.49+.7*semilla(13*i));
      eje.set(Math.cos(ang)*vel,(suelo?2.4:0)+4*semilla(3*i),Math.sin(ang)*vel);
      centro.addScaledVector(eje,t);centro.y-=8.7*t*t;
      eje.y-=17.4*t;
      const f=1-t/vida;
      eje.normalize().multiplyScalar((.09+.22*semilla(9*i))*f);
      ancho.set(-Math.sin(ang),.48,Math.cos(ang)).multiplyScalar(.032*f);
      for(const [a,b] of [[-1,0],[.43,1],[1,0],[.43,-1]]){
        pos.setXYZ(k++,centro.x+eje.x*a+ancho.x*b,centro.y+eje.y*a+ancho.y*b,centro.z+eje.z*a+ancho.z*b);
      }
    }
    g.setDrawRange(0,k/4*6);
    pos.needsUpdate=true;
  }
  return {mesh,dibujar,liberar(){g.dispose();mat.dispose();}};
}

export function crearEstela(){
  const n=36,cola=cinta('Pincelada de fuego',n),pavesas=crearPavesas();
  const mesh=new THREE.Group();
  mesh.name='Estela de la guadaña';mesh.visible=false;
  mesh.add(cola.mesh,pavesas.mesh);
  cola.mesh.visible=true;
  // Se guarda el trazo en espacio de mundo, sin arrastrarlo con el torso.
  // El intervalo mínimo entre muestras acota el búfer a cualquier tasa de cuadros.
  const huella=Array.from({length:64},()=>({fase:0,base:vector(),filo:vector(),punta:vector()}));
  const interpolada={base:vector(),filo:vector(),punta:vector()};
  let cantidad=0,anterior='';
  function reiniciar(){cantidad=0;mesh.visible=false;}
  function registrar(accion,fase,m){
    if(accion!==anterior||cantidad&&fase<huella[cantidad-1].fase)reiniciar();
    anterior=accion;
    const v=ventanas[accion];
    if(!v||fase<v.from-.1||fase>v.to+.035)return;
    if(cantidad>=2&&fase-huella[cantidad-2].fase<1/115)cantidad--;
    const h=huella[cantidad++];
    h.fase=fase;
    const fuerte=accion==='verdugo';
    // El engaste y el asta dan anchura incluso cuando el filo se ve de canto.
    h.base.set(.02,fuerte?-1.63:-1.35,0).applyMatrix4(m);
    h.filo.set(fuerte?1.018:.71,fuerte?-.65:-.006,0).applyMatrix4(m);
    h.punta.set(1.072,-.82,0).applyMatrix4(m);
  }
  function leer(t){
    let i=cantidad-1;
    while(i>0&&huella[i-1].fase>t)i--;
    const a=huella[Math.max(0,i-1)],b=huella[i];
    const x=THREE.MathUtils.clamp((t-a.fase)/Math.max(.00001,b.fase-a.fase),0,1);
    for(const k of ['base','filo','punta'])interpolada[k].lerpVectors(a[k],b[k],x);
    return interpolada;
  }
  const exterior=vector();
  function dibujar(accion,fase,duracion){
    const brillo=intensidad(accion,fase);
    if(!brillo||cantidad<2){mesh.visible=false;return;}
    mesh.visible=true;
    const v=ventanas[accion],pesado=accion==='verdugo';
    const fin=huella[cantidad-1].fase;
    const inicio=Math.max(huella[0].fase,fase-(pesado?.293:.26));
    for(let i=0;i<n;i++){
      const h=leer(THREE.MathUtils.lerp(fin,inicio,i/(n-1)));
      // El borde blanco de la textura está en v=.75, justo sobre la hoja.
      exterior.lerpVectors(h.base,h.filo,4/3);
      cola.pintar(i,h.base,exterior);
    }
    cola.u.intensidad.value=brillo;
    cola.u.tiempo.value=fase*duracion;
    cola.u.impulso.value=1-suave(Math.abs(fase-v.acento),.009,.1);
    cola.u.frio.value=accion==='media luna'?2.15:accion==='retorno'?1.6:1;
    pavesas.dibujar(fase,duracion,v.acento,pesado,leer,brillo);
  }
  return {mesh,registrar,dibujar,reiniciar,liberar(){cola.liberar();pavesas.liberar();}};
}

// El borde delantero es también la línea de contacto. Los extremos retroceden
// y se afinan, de modo que hay espacio seguro detrás de cada punta.
export function crearMediaLuna(){
  const n=37,onda=cinta('Media luna de Baphomet',n,true);
  const borde=puntos(n),anterior=puntos(n);
  const origen=vector(),frente=vector(),lado=vector(),dorso=vector(),exterior=vector();
  let distancia=0,altura=0,alcance=0,base=0;
  const velocidad=13.5,limite=26;
  function colocar(suelo){
    const ancho=THREE.MathUtils.lerp(.37,2.68,suave(distancia,0,3.4));
    const x=origen.x+frente.x*distancia,z=origen.z+frente.z*distancia;
    const y=(suelo(x,z)??base)+THREE.MathUtils.lerp(origen.y-base,altura,Math.min(1,distancia/alcance));
    for(let i=0;i<n;i++){
      const s=2*i/(n-1)-1,r=s*s;
      anterior[i].copy(borde[i]);
      borde[i].set(x,y+.29*ancho*s,z).addScaledVector(lado,s*ancho).addScaledVector(frente,-.57*r*ancho);
      dorso.copy(borde[i]).addScaledVector(frente,-.41*ancho*(1-r));
      dorso.y-=.14*(1-r);
      exterior.lerpVectors(dorso,borde[i],4/3);
      onda.pintar(i,dorso,exterior);
    }
    onda.u.intensidad.value=1-suave(distancia,21,limite);
    onda.u.tiempo.value=distancia/velocidad;
    onda.u.impulso.value=1-suave(distancia,0,4);
  }
  function soltar(pos,destino,direccion,suelo){
    distancia=0;
    origen.copy(pos);base=suelo(pos.x,pos.z)??pos.y;
    frente.subVectors(destino,pos);frente.y=0;
    alcance=Math.max(1,frente.length());
    if(frente.dot(direccion)<.2)frente.copy(direccion);
    frente.normalize();
    lado.set(-frente.z,0,frente.x);
    altura=destino.y-(suelo(destino.x,destino.z)??destino.y)+.93;
    onda.mesh.visible=true;
    colocar(suelo);
  }
  function avanzar(dt,suelo,contacto){
    if(!onda.mesh.visible)return;
    distancia=Math.min(limite,distancia+dt*velocidad);
    colocar(suelo);
    contacto?.(anterior,borde);
    if(distancia>=limite)onda.mesh.visible=false;
  }
  return {...onda,soltar,avanzar};
}

// La mesa puede saltar en ambas direcciones. Reconstruir sólo los controles
// del tramo de estela sin alterar la simulación del ejemplar en pantalla.
export function cortesDeMesa(grupo,borde,soltar){
  const luz=crearEstela(),onda=crearMediaLuna(),base=new THREE.Group(),rig={};
  construir(base);base.traverse(o=>{rig[o.name]=o;});
  grupo.add(luz.mesh,onda.mesh);
  const animar=prepararPose(rig),a=vector();
  const suelo=()=>0,blanco=new THREE.Vector3(0,0,-13),rumbo=new THREE.Vector3(0,0,-1);
  function engaste(accion,fase,tiempo){
    animar(accion,fase,{tiempo});
    rig.Engaste.updateWorldMatrix(true,false);
    return rig.Engaste.matrixWorld;
  }
  return (accion,fase,tiempo,duracion)=>{
    luz.reiniciar();
    if(intensidad(accion,fase)){
      const ventana=ventanas[accion];
      const fin=Math.min(fase,ventana.to+.035);
      const inicio=ventana.from-.1;
      for(let i=0;i<=24;i++){
        const t=THREE.MathUtils.lerp(inicio,fin,i/24);
        luz.registrar(accion,t,engaste(accion,t,tiempo-(fase-t)*duracion));
      }
      luz.dibujar(accion,fase,duracion);
    }
    onda.mesh.visible=false;
    if(accion==='media luna'&&fase>=soltar){
      const dt=(fase-soltar)*duracion;
      a.copy(borde[6]).applyMatrix4(engaste(accion,soltar,tiempo-dt));
      onda.soltar(a,blanco,rumbo,suelo);
      onda.avanzar(dt,suelo);
    }
  };
}
