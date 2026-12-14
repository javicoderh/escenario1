import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {aplicarFase,muestraEnTiempo} from './lib/reproduccion.mjs';
import {crearEstela,recorridoGesto} from './modelos/orco-chaman/estela.mjs';
import {ataques} from './modelos/orco-chaman/baston.mjs';
import {referente,criterios,vistas,preguntas} from './lib/estandar.mjs';
import {createSpiritAura} from '../src/spirit-aura.js';

const fichas=import.meta.glob('./modelos/*/ficha.json',{import:'default',eager:true});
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
const centro=new THREE.Vector3(),destino=new THREE.Vector3(),delta=new THREE.Vector3();
let aura,nivel=0,plano,nodo;
const sinMascota={alive:false};

function seguir(){
  if(!nodo)return;
  nodo.getWorldPosition(destino);
  if(plano.centro)destino.add(delta.fromArray(plano.centro));
  delta.subVectors(destino,orbita.target);
  camara.position.add(delta);
  orbita.target.copy(destino);
}

function seleccionarPlano(){
  if(!actual)return;
  plano=ficha.estandar?.planos?.[el('plano').value];
  nodo=plano&&actual.grupo.getObjectByName(plano.nodo);
  el('estado').textContent=plano&&!nodo?'Falta el pivote '+plano.nodo:'';
  if(plano?.vista)el('vista').value=plano.vista;
  if(plano?.pose){
    el('pose').value=plano.pose;
    describir();
    cambiarFase(plano.fase??0);
  }else if(plano?.fase!==undefined)cambiarFase(plano.fase);
  if(plano?.lamina){
    const opcion=[...el('lamina').options].find(o=>o.text===plano.lamina);
    if(opcion){el('lamina').value=opcion.value;cambiarLamina();}
  }
  encuadrar();
}

function lista(id,pares){
  el(id).replaceChildren(...pares.flatMap(([clave,valor])=>{
    const nombre=document.createElement('dt'),texto=document.createElement('dd');
    nombre.textContent=clave;texto.textContent=valor;
    return [nombre,texto];
  }));
}

function describir(){
  const accion=el('pose').value,estudio=ficha.estandar?.estudios?.[accion];
  el('accion').textContent=estudio?'Estudio de '+accion:'Dirección artística';
  el('fuente').textContent=estudio?[estudio.fuente,estudio.tramo].filter(Boolean).join(' · '):'';
  lista('estudio',estudio?
    [['Observación',estudio.observacion],['Adaptación',estudio.adaptacion]]:
    [['Silueta',ficha.rasgos.join(' ')],['Acabado',ficha.acabado]]);
  const hitos=Array.isArray(estudio?.hitos)?estudio.hitos:[];
  el('hitos').replaceChildren(...hitos.filter(Array.isArray).map(([fase,gesto])=>{
    const boton=document.createElement('button');
    boton.textContent=Math.round(fase*100)+' % · '+gesto;
    boton.dataset.fase=fase;boton.onclick=()=>cambiarFase(fase);
    return boton;
  }));
}

function iluminar(){
  nivel=Number(el('spirit').value);
  el('nivel').value=nivel+' · '+(nivel/4).toLocaleString('es-CL')+' / 7 capas';
  aura?.update(segundos,60,nivel,nivel>0,null,sinMascota);
}

function encuadrar(){
  if(!orbita || !actual || !ficha)return;
  const z=ficha.frente==='+Z'?1:-1;
  const direccion={'Frente':[0,0,z],'Perfil':[1,0,0],'Perfil opuesto':[-1,0,0],'Dorso':[0,0,-z],
    'Tres cuartos':[.65,.28,z],'Tres cuartos opuesto':[-.65,.28,z]}[el('vista').value];
  const angulo=THREE.MathUtils.degToRad(camara.fov/2);
  const encuadre=nodo?plano.radio:radio;
  const distancia=encuadre*1.12/Math.sin(Math.min(angulo,Math.atan(Math.tan(angulo)*camara.aspect)));
  camara.position.fromArray(direccion).normalize().multiplyScalar(distancia).add(centro);
  camara.near=Math.max(.001,encuadre/100);camara.far=Math.max(50,distancia+radio*80);camara.updateProjectionMatrix();
  orbita.target.copy(centro);seguir();orbita.update();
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
  aplicarFase(actual,ficha,accion,fase,extra);
  seguir();
  if(aura && nivel)aura.update(segundos,0,nivel,true,null,sinMascota);
  for(const boton of el('hitos').children){
    const activo=Math.abs(Number(boton.dataset.fase)-fase)<.005;
    if(activo!==boton.hasAttribute('aria-current')){
      if(activo)boton.setAttribute('aria-current','true');else boton.removeAttribute('aria-current');
    }
  }
}
function cambiarLamina(){
  const opcion=el('lamina').selectedOptions[0];
  el('titulo-hoja').textContent=opcion.text;
  el('hoja').alt='Lámina de referencia · '+opcion.text;
  el('hoja').src=opcion.value;
}
function limpiar(){
  rutas.clear();estela.malla.visible=false;
  nodo=plano=null;
  if(aura){
    const {mesh}=aura;
    escena.remove(mesh);mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();aura=null;
  }
  el('luz').hidden=el('reloj').hidden=el('notas').hidden=true;
  el('hitos').replaceChildren();
  if(actual){escena.remove(actual.grupo);actual.liberar();actual=null;}
  textura?.dispose();textura=null;
}
async function abrir(id){
  const revision=++turno,carpeta='./modelos/'+id+'/';
  reproduccion(false);limpiar();el('estado').textContent='Cargando '+id+'…';el('hoja').removeAttribute('src');
  let modelo,mapa;
  try{
    const datos=fichas[carpeta+'ficha.json'];
    const fuente=await imagenes[carpeta+datos.referencia]();
    const opciones=await Promise.all(Object.entries(datos.laminas??{}).map(async ([titulo,archivo])=>{
      const cargar=laminas['./referencias/'+archivo];
      if(!cargar)throw Error('Falta la lámina '+archivo);
      return new Option(titulo,await cargar());
    }));
    if(revision!==turno)return;
    ficha=datos;
    const e=ficha.estandar;
    el('nombre').textContent=datos.nombre;
    el('plano').replaceChildren(new Option('Vista completa',''),...Object.keys(e?.planos??{}).map(k=>new Option(k,k)));
    el('vista').value='Frente';
    lista('identidad',Object.entries(e?.identidad??{}).map(([k,v])=>[k,v||preguntas[k]]));
    lista('criterios',(e?.criterios??[]).filter(k=>Object.hasOwn(criterios,k)).map(k=>criterios[k]));
    el('lamina').replaceChildren(new Option(datos.nombre,fuente),...opciones);
    el('laminas').hidden=!opciones.length;
    cambiarLamina();
    el('pose').replaceChildren(...Object.keys(datos.poses).map(k=>new Option(k,k)));
    prepararEscena();
    const {crearModelo}=await modulos[carpeta+'modelo.mjs']();
    if(revision!==turno)return;
    mapa=await new THREE.TextureLoader().loadAsync(fuente);
    if(revision!==turno){mapa.dispose();return;}
    mapa.colorSpace=THREE.SRGBColorSpace;
    modelo=crearModelo({textura:mapa});await modelo.listo;
    if(revision!==turno){modelo.liberar();mapa.dispose();return;}
    actual=modelo;textura=mapa;modelo=mapa=null;
    el('reloj').hidden=false;el('notas').hidden=!e;
    if(e?.perfil==='personaje'){
      aura=createSpiritAura({group:actual.grupo},0);
      escena.add(aura.mesh);
      el('luz').hidden=false;el('spirit').value=0;iluminar();
    }
    segundos=0;describir();mostrarFase(0);
    escena.add(actual.grupo);actual.grupo.updateMatrixWorld(true);
    const caja=new THREE.Box3().setFromObject(actual.grupo,true);caja.getCenter(centro);
    radio=Math.max(.1,caja.getSize(new THREE.Vector3()).length()/2);
    encuadrar();el('estado').textContent=caja.isEmpty()?'La malla está pendiente.':'';
  }catch(error){
    modelo?.liberar();mapa?.dispose();
    if(revision===turno){limpiar();el('estado').textContent=error.message;}
  }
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
  const taller=document.createElement('optgroup'),archivo=document.createElement('optgroup');
  taller.label='En producción';archivo.label='Archivo histórico';
  if(ids.includes(referente))el('modelo').append(new Option('Orco chamán · Estándar',referente));
  for(const id of ids)if(id!==referente){
    const datos=fichas['./modelos/'+id+'/ficha.json'];
    const grupo=datos.estandar?.referente===referente?taller:archivo;
    grupo.append(new Option(datos.nombre,id));
  }
  for(const grupo of [taller,archivo])if(grupo.childElementCount)el('modelo').append(grupo);
  el('vista').replaceChildren(...vistas.map(v=>new Option(v,v)));
  el('modelo').value=ids.includes(referente)?referente:ids[0];
  el('plano').onchange=seleccionarPlano;
  el('spirit').oninput=iluminar;
  el('modelo').onchange=e=>abrir(e.target.value);
  el('lamina').onchange=cambiarLamina;
  el('reiniciar').onclick=()=>{cambiarFase(0);reproduccion(true);};
  el('pose').onchange=()=>{if(actual){describir();cambiarFase(0);}};
  el('fase').oninput=e=>cambiarFase(Number(e.target.value));
  el('reproducir').onclick=()=>reproduccion(!animando);el('vista').onchange=encuadrar;
  abrir(el('modelo').value);
}
