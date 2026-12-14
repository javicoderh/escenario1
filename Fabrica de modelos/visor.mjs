import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {aplicarFase,muestraEnTiempo} from './lib/reproduccion.mjs';
import {crearEstela,recorridoGesto} from './modelos/orco-chaman/estela.mjs';
import {ataques} from './modelos/orco-chaman/baston.mjs';
import {fotogramas} from './modelos/orco-chaman/locomocion.mjs';

const fichas=import.meta.glob('./modelos/*/ficha.json',{import:'default'});
const modulos=import.meta.glob('./modelos/*/modelo.mjs');
const imagenes=import.meta.glob('./modelos/*/referencia.{png,jpg,webp}',{query:'?url',import:'default'});
const laminas=import.meta.glob('./referencias/*.{png,jpg,webp,PNG,JPG,WEBP}',{query:'?url',import:'default'});
const ids=Object.keys(fichas).map(k=>k.split('/')[2]).sort();
const el=id=>document.getElementById(id);
const escena=new THREE.Scene();escena.background=new THREE.Color('#203031');
const estela=crearEstela(),rutas=new Map();
escena.add(estela.malla);
escena.add(new THREE.HemisphereLight(0xffefd8,0x849c9a,1.65));
const luz=new THREE.DirectionalLight(0xffe1b2,2.1);luz.position.set(-3,5,-4);escena.add(luz);
const camara=new THREE.PerspectiveCamera(38,1,.01,1000);
let gpu,orbita,actual,textura,ficha,turno=0,animando=false,segundos=0,radio=1;
const centro=new THREE.Vector3();

function encuadrar(){
  if(!orbita || !ficha)return;
  const z=ficha.frente==='+Z'?1:-1;
  const direccion={'Frente':[0,0,z],'Perfil':[1,0,0],'Perfil opuesto':[-1,0,0],'Dorso':[0,0,-z],
    'Tres cuartos':[.65,.28,z],'Tres cuartos opuesto':[-.65,.28,z]}[el('vista').value];
  const angulo=THREE.MathUtils.degToRad(camara.fov/2);
  const distancia=radio*1.12/Math.sin(Math.min(angulo,Math.atan(Math.tan(angulo)*camara.aspect)));
  camara.position.fromArray(direccion).normalize().multiplyScalar(distancia).add(centro);
  camara.near=Math.max(.001,radio/100);camara.far=Math.max(50,distancia+radio*80);camara.updateProjectionMatrix();
  orbita.target.copy(centro);orbita.update();
}
function prepararEscena(){
  if(gpu)return;
  gpu=new THREE.WebGLRenderer({antialias:true});gpu.setPixelRatio(Math.min(devicePixelRatio,2));
  gpu.toneMapping=THREE.ACESFilmicToneMapping;el('escena').append(gpu.domElement);
  orbita=new OrbitControls(camara,gpu.domElement);
  const redimensionar=()=>{
    const {clientWidth:w,clientHeight:h}=el('escena');
    if(!w || !h)return;
    gpu.setSize(w,h,false);camara.aspect=w/h;camara.updateProjectionMatrix();encuadrar();
  };
  new ResizeObserver(redimensionar).observe(el('escena'));redimensionar();
  let antes=performance.now();
  gpu.setAnimationLoop(ahora=>{
    const dt=Math.min(.05,(ahora-antes)/1000);antes=ahora;
    try{
      if(animando && actual){
        segundos+=dt*Number(el('velocidad').value);
        const {fase,extra}=muestraEnTiempo(ficha.poses[el('pose').value],segundos);
        mostrarFase(fase,extra);
      }
      gpu.render(escena,camara);
    }catch(error){reproduccion(false);el('estado').textContent=error.message;}
  });
}
function reproduccion(valor){animando=valor;el('reproducir').textContent=valor?'Pausar':'Reproducir';}
function mostrarFase(fase,extra=0){
  el('fase').value=fase;
  el('porcentaje').value=Math.round(fase*100)+' %';
  const accion=el('pose').value;
  if(actual.foco && ataques.includes(accion)){
    if(!rutas.has(accion)) rutas.set(accion,recorridoGesto(actual,accion));
    estela.mostrar(rutas.get(accion),fase,1,false);
  }else estela.malla.visible=false;
  // Al repetir la zancada, el reloj de la órbita y la coleta sigue avanzando.
  if(actual.foco && Object.hasOwn(fotogramas,accion)) extra=segundos-fase*ficha.poses[accion].duracion;
  aplicarFase(actual,ficha,accion,fase,extra);
}
function cambiarLamina(){
  const opcion=el('lamina').selectedOptions[0];
  el('titulo-hoja').textContent=opcion.text;
  el('hoja').alt='Lámina de referencia · '+opcion.text;
  el('hoja').src=opcion.value;
}
function limpiar(){
  rutas.clear();estela.malla.visible=false;
  if(actual){escena.remove(actual.grupo);actual.liberar();actual=null;}
  textura?.dispose();textura=null;
}
async function abrir(id){
  const revision=++turno,carpeta='./modelos/'+id+'/';
  reproduccion(false);limpiar();el('estado').textContent='Cargando '+id+'…';el('hoja').removeAttribute('src');
  try{
    const datos=await fichas[carpeta+'ficha.json']();
    const fuente=await imagenes[carpeta+datos.referencia]();
    const opciones=await Promise.all(Object.entries(datos.laminas??{}).map(async ([titulo,archivo])=>{
      const cargar=laminas['./referencias/'+archivo];
      if(!cargar)throw Error('Falta la lámina '+archivo);
      return new Option(titulo,await cargar());
    }));
    if(revision!==turno)return;
    ficha=datos;
    el('lamina').replaceChildren(new Option(datos.nombre,fuente),...opciones);
    el('laminas').hidden=!opciones.length;
    cambiarLamina();
    el('pose').replaceChildren(...Object.keys(datos.poses).map(k=>new Option(k,k)));
    prepararEscena();
    const {crearModelo}=await modulos[carpeta+'modelo.mjs']();
    const mapa=await new THREE.TextureLoader().loadAsync(fuente);
    if(revision!==turno){mapa.dispose();return;}
    textura=mapa;textura.colorSpace=THREE.SRGBColorSpace;
    actual=crearModelo({textura});await actual.listo;
    if(revision!==turno)return;
    segundos=0;mostrarFase(0);
    escena.add(actual.grupo);actual.grupo.updateMatrixWorld(true);
    const caja=new THREE.Box3().setFromObject(actual.grupo,true);caja.getCenter(centro);
    radio=Math.max(.1,caja.getSize(new THREE.Vector3()).length()/2);
    encuadrar();el('estado').textContent=caja.isEmpty()?'La malla está pendiente.':'';
  }catch(error){if(revision===turno){limpiar();el('estado').textContent=error.message;}}
}
function cambiarFase(valor){
  if(!actual)return;
  reproduccion(false);
  segundos=valor*(ficha.poses[el('pose').value].duracion??1);
  try{mostrarFase(valor);}catch(error){el('estado').textContent=error.message;}
}
if(!ids.length)el('estado').textContent='La mesa está lista. Crea el primer expediente con el comando iniciar.';
else{
  el('mesa').hidden=el('controles').hidden=false;
  el('modelo').replaceChildren(...ids.map(id=>new Option(id,id)));
  el('modelo').onchange=e=>abrir(e.target.value);
  el('lamina').onchange=cambiarLamina;
  el('reiniciar').onclick=()=>{cambiarFase(0);reproduccion(true);};
  el('pose').onchange=()=>cambiarFase(0);el('fase').oninput=e=>cambiarFase(Number(e.target.value));
  el('reproducir').onclick=()=>reproduccion(!animando);el('vista').onchange=encuadrar;
  abrir(ids[0]);
}
