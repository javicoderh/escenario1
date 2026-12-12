import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmdirSync, unlinkSync, watchFile, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Texture} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {ataques,superficiesDeGolpe} from '../modelos/orco-chaman/baston.mjs';
import {crearModelo} from '../modelos/orco-chaman/modelo.mjs';
import {revisarModelo} from '../lib/revision.mjs';
import {leerEdicion,aplicarEdicion,vinculos} from './geometria.mjs';

const carpeta=fileURLToPath(new URL('../modelos/orco-chaman/',import.meta.url));
const python=fileURLToPath(new URL('./escena.py',import.meta.url));
const fuente=join(carpeta,'modelo.blend'), destino=join(carpeta,'modelo.glb');
const modo=process.argv[2]??'exportar';
function localizar(){
  if(process.env.BLENDER_PATH) return process.env.BLENDER_PATH;
  const base=join(process.env.ProgramFiles??'C:/Program Files','Blender Foundation');
  if(existsSync(base)){
    const versiones=readdirSync(base).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}));
    for(const dir of versiones){
      const exe=join(base,dir,'blender.exe');
      if(existsSync(exe)) return exe;
    }
  }
  return 'blender';
}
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
    if(o.isMesh && (modo==='crear' || (modo==='baston' && o.parent.name==='Bastón de jade'))){
      const g=o.geometry.index?o.geometry:mergeVertices(o.geometry,1e-6);
      pieza.atributos=Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,Array.from(a.array)]));
      pieza.indices=Array.from(g.index.array);
      pieza.atlas=!!o.material.map;
    }
    piezas.push(pieza);
  });
  const marcas=[];
  for(const [i,accion] of ['reposo',...ataques,'posesión','fusión'].entries()){
    const inicio=1+i*32;
    marcas.push([inicio,accion]);
    for(let f=0;f<=30;f++){
      modelo.posar(accion,f/30);
      for(const [o,k] of juntas) if(!o.isMesh || o.name==='Corazón de jade'){
        piezas[k].claves.push([inicio+f,o.position.toArray(),o.quaternion.toArray(),o.scale.toArray()]);
      }
    }
  }
  const zonas=superficiesDeGolpe('staff').map(p=>[p.offset.toArray(),p.radius]);
  const dir=mkdtempSync(join(tmpdir(),'lottus-')),temporal=join(dir,'escena.json');
  try{
    writeFileSync(temporal,JSON.stringify({piezas,marcas,zonas}));
    ejecutar(modo,fuente,temporal);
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
    const {errores,medidas}=revisarModelo(modelo,ficha,'todo');
    if(errores.length) throw Error(errores.join('\n'));
    renameSync(temporal,destino);
    console.log('GLB actualizado ·',medidas.triangulos,'triángulos ·',destino);
  }finally{modelo.liberar();}
}

if(modo==='crear' || modo==='poses' || modo==='baston') preparar();
else if(modo==='comprobar') ejecutar('comprobar');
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
}else throw Error('Usa crear, poses, baston, comprobar, exportar o vigilar.');
