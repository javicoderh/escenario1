import {localizar} from './ejecutable.mjs';
import {execFileSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmdirSync, unlinkSync, watchFile, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Texture} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ataquesBase,combo,superficiesDeGolpe} from '../modelos/orco-chaman/baston.mjs';
import {crearModelo} from '../modelos/orco-chaman/modelo.mjs';
import {fotogramas} from '../modelos/orco-chaman/locomocion.mjs';
import {revisarModelo} from '../lib/revision.mjs';
import {leerEdicion,aplicarEdicion,vinculos} from './geometria.mjs';

const carpeta=fileURLToPath(new URL('../modelos/orco-chaman/',import.meta.url));
const python=fileURLToPath(new URL('./escena.py',import.meta.url));
const fuente=join(carpeta,'modelo.blend'), destino=join(carpeta,'modelo.glb');
const modo=process.argv[2]??'exportar';
const blender=localizar();
function ejecutar(...args){
  execFileSync(blender,['--background','--factory-startup','--disable-autoexec','--python-exit-code','1',
    '--python',python,'--',...args],{windowsHide:true,stdio:'inherit'});
}

// Exportar al juego nunca reescribe el archivo de trabajo de Blender.
function preparar(){
  if(modo==='crear' && existsSync(fuente)) throw Error('Ya existe modelo.blend. Usa npm run blender para exportarlo.');
  const modelo=crearModelo({textura:new Texture(),original:true});
  const piezas=[],juntas=new Map();
  modelo.grupo.traverseVisible(o=>{
    if(o.name.startsWith('Tinta · ') || o.name==='Fuego turquesa' || o.name.startsWith('Ascua ')) return;
    if(o.parent && !juntas.has(o.parent)) return;
    juntas.set(o,piezas.length);
    const pieza={nombre:o.name,padre:juntas.get(o.parent),escala:o.scale.toArray(),
      posicion:o.position.toArray(),rotacion:o.quaternion.toArray(),claves:[]};
    if(o.isMesh && (modo==='crear' || modo==='borrador' || (modo==='baston' && o.parent.name==='Bastón de jade'))){
      const g=o.geometry.index?o.geometry:mergeVertices(o.geometry,1e-6);
      pieza.atributos=Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,Array.from(a.array)]));
      pieza.indices=Array.from(g.index.array);
      pieza.atlas=!!o.material.map;
      if(o.userData.grosor) pieza.grosor=o.userData.grosor;
      if(!pieza.atlas && !g.attributes.color && o.material.color) pieza.tono=o.material.color.toArray();
    }
    piezas.push(pieza);
  });
  const marcas=[];
  const fuego=modelo.foco.getObjectByName('Llamas de posesión').geometry;
  const aura={indices:Array.from(fuego.index.array),color:Array.from(fuego.attributes.color.array),muestras:[]};
  let fin;
  // Añadir al final para conservar los marcadores y pistas del archivo original.
  const acrobacias=['giro','salto','aterrizaje','mortal direccional'];
  const {poses}=JSON.parse(readFileSync(join(carpeta,'ficha.json'),'utf8'));
  const acciones=['reposo',...ataquesBase,'posesión','fusión',...Object.keys(fotogramas),
    'bastón guardado','paso ígneo','alas de fuego','remate',combo,...acrobacias];
  for(const [i,accion] of acciones.entries()){
    const acrobacia=acrobacias.includes(accion);
    const inicio=acrobacia?fin+1:1+i*32;
    const ciclo=fotogramas[accion];
    const cantidad=acrobacia?1+Math.round(30*poses[accion].duracion):ciclo?2*ciclo:accion===combo?121:31;
    fin=inicio+cantidad-1;
    marcas.push([inicio,accion]);
    for(let f=0;f<cantidad;f++){
      if(accion===combo||acrobacia)modelo.posar(accion,f/(cantidad-1),{tiempo:f/30});
      else if(ciclo) modelo.posar(accion,(f%ciclo)/ciclo,{tiempo:f/30});
      else modelo.posar(accion,f/30);
      if(accion==='posesión' && modelo.foco.getObjectByName('Llamas de posesión').visible){
        aura.muestras.push([inicio+f,Array.from(fuego.attributes.position.array)]);
      }
      for(const [o,k] of juntas) if(!o.isMesh || o.name==='Corazón de jade'){
        piezas[k].claves.push([inicio+f,o.position.toArray(),o.quaternion.toArray(),o.scale.toArray()]);
      }
    }
  }
  const zonas=superficiesDeGolpe('staff').map(p=>[p.offset.toArray(),p.radius]);
  const dir=mkdtempSync(join(tmpdir(),'lottus-')),temporal=join(dir,'escena.json');
  try{
    writeFileSync(temporal,JSON.stringify({piezas,marcas,fin,zonas,aura}));
    if(modo==='combate'){
      // Producir una toma editable de los ataques conservando el original,
      // sus mallas esculpidas y las claves manuales de las demás acciones.
      const base=fileURLToPath(new URL('../../.preview/',import.meta.url));
      mkdirSync(base,{recursive:true});
      const dir=mkdtempSync(join(base,'combate-'));
      const copia=join(dir,'chaman-combate.blend');
      copyFileSync(fuente,copia);
      ejecutar('combate',copia,temporal);
      console.log('Secuencia de combate · '+copia);
    }else if(modo==='borrador'){
      const base=fileURLToPath(new URL('../../.preview/',import.meta.url));
      mkdirSync(base,{recursive:true});
      const dir=mkdtempSync(join(base,'chaman-'));
      copyFileSync(join(carpeta,'referencia.png'),join(dir,'referencia.png'));
      ejecutar('crear',join(dir,'modelo.blend'),temporal);
      console.log('Borrador · '+dir);
    }else ejecutar(modo,fuente,temporal);
  }finally{
    modelo.liberar();
    if(existsSync(temporal)) unlinkSync(temporal);
    rmdirSync(dir);
  }
}

async function exportar(){
  if(!existsSync(fuente)) throw Error('Falta modelo.blend. Ejecuta npm run blender:crear una vez.');
  const temporal=join(carpeta,'.pendiente.glb');
  ejecutar('exportar',fuente,temporal);
  const modelo=crearModelo({textura:new Texture(),original:true});
  try{
    const edicion=await leerEdicion(readFileSync(temporal));
    aplicarEdicion(vinculos(modelo.grupo),modelo.foco,edicion);
    const ficha=JSON.parse(readFileSync(join(carpeta,'ficha.json'),'utf8'));
    const {errores,medidas,avisos}=revisarModelo(modelo,ficha,'todo');
    if(errores.length) throw Error(errores.join('\n'));
    if(avisos.length){
      const resumen=new Map();
      for(const {accion,motivo} of avisos){
        const clave=accion+' · '+motivo;
        resumen.set(clave,(resumen.get(clave)??0)+1);
      }
      console.warn(avisos.length+' avisos del taller · consulta revisar orco-chaman todo');
      for(const [clave,total] of resumen)console.warn('  '+clave+' × '+total);
    }
    renameSync(temporal,destino);
    console.log('GLB actualizado ·',medidas.triangulos,'triángulos ·',destino);
  }finally{modelo.liberar();}
}

if(['crear','poses','baston','borrador','combate'].includes(modo)) preparar();
else if(modo==='slash') ejecutar('slash',fuente);
else if(modo==='comprobar') ejecutar('comprobar');
else if(modo==='vivo'){
  const visor=fileURLToPath(new URL('./vivo.py',import.meta.url));
  if(!existsSync(fuente)) throw Error('Falta el archivo del chamán · '+fuente);
  execFileSync(blender,['--factory-startup','--disable-autoexec','--offline-mode','--gpu-backend','opengl',
    '--python-exit-code','1','--python',visor,'--',fuente],{stdio:'inherit'});
}
else if(modo==='exportar') await exportar();
else if(modo==='vigilar'){
  let timer,ocupado=false,pendiente=false;
  async function guardar(){
    if(ocupado){pendiente=true;return;}
    ocupado=true;
    try{await exportar();}catch(e){console.error(e.message);}
    finally{ocupado=false;if(pendiente){pendiente=false;programar();}}
  }
  function programar(){clearTimeout(timer);timer=setTimeout(guardar,600);}
  watchFile(fuente,{interval:500},programar);
  console.log('Observando',fuente,'· Ctrl+C para salir');
  await guardar();
}else throw Error('Usa crear, poses, combate, baston, slash, comprobar, vivo, exportar o vigilar.');
