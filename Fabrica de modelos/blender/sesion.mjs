import {execFileSync,spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,renameSync,rmdirSync,unlinkSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Texture} from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {localizar} from './ejecutable.mjs';
import {referente} from '../lib/estandar.mjs';

const script=nombre=>fileURLToPath(new URL(nombre,import.meta.url));
const blend=dir=>join(dir,'modelo.blend');
const argumentos=['--factory-startup','--disable-autoexec','--offline-mode'];
function ejecutar(...args){
  execFileSync(localizar(),['--background',...argumentos,'--python-exit-code','1',
    '--python',script('escena.py'),'--',...args],{windowsHide:true,stdio:'inherit'});
}

// Preparar exclusivamente la escena inicial. Una reapertura nunca reconstruye el esculpido.
async function crear(dir,ficha,entrega){
  const {crearModelo}=await import(pathToFileURL(join(dir,'modelo.mjs')).href);
  const textura=new Texture(),modelo=crearModelo({textura,original:true});
  const piezas=[],indices=new Map();
  const tmp=mkdtempSync(join(tmpdir(),'lottus-')),ruta=join(tmp,'escena.json');
  try{
    await modelo.listo;
    modelo.grupo.traverseVisible(o=>{
      if(o.userData.noContact || o.parent && !indices.has(o.parent))return;
      indices.set(o,piezas.length);
      const pieza={nombre:o.name,padre:indices.get(o.parent),escala:o.scale.toArray(),
        posicion:o.position.toArray(),rotacion:o.quaternion.toArray(),claves:[],taller:true};
      if(o.isMesh){
        const g=o.geometry.index?o.geometry:mergeVertices(o.geometry,1e-6);
        pieza.atributos=Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,Array.from(a.array)]));
        pieza.indices=Array.from(g.index.array);
        pieza.atlas=!!o.material.map;
        pieza.luz=!!o.material.isMeshBasicMaterial;
        if(o.userData.grosor)pieza.grosor=o.userData.grosor;
        if(!pieza.atlas && !g.attributes.color && o.material.color)pieza.tono=o.material.color.toArray();
        if(g!==o.geometry)g.dispose();
      }
      piezas.push(pieza);
    });
    let fin=0;
    const marcas=[];
    for(const [nombre,pose] of Object.entries(ficha.poses)){
      const n=Math.max(2,Math.round((pose.duracion??1)*30));
      const inicio=fin+1,cuadros=pose.ciclo?n*2:n+1;
      marcas.push([inicio,nombre]);
      for(let j=0;j<cuadros;j++){
        modelo.posar(nombre,pose.ciclo?(j%n)/n:j/n,{tiempo:j/30});
        for(const [o,i] of indices)if(o.isBone){
          piezas[i].claves.push([inicio+j,o.position.toArray(),o.quaternion.toArray(),o.scale.toArray()]);
        }
      }
      fin+=cuadros;
    }
    const escena=JSON.stringify({piezas,referencia:ficha.referencia,fin,marcas,zonas:[]});
    if(entrega){
      writeFileSync(entrega+'.tmp',escena);
      renameSync(entrega+'.tmp',entrega);
      return;
    }
    writeFileSync(ruta,escena);
    ejecutar('crear',blend(dir),ruta);
  }finally{
    modelo.liberar();textura.dispose();
    if(existsSync(ruta))unlinkSync(ruta);
    rmdirSync(tmp);
  }
}

export function prepararLote(id){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))throw Error('Expediente inválido');
  const dir=script('../modelos/'+id+'/');
  const ficha=JSON.parse(readFileSync(join(dir,'ficha.json'),'utf8'));
  return crear(dir,ficha,script('../../.preview/escenas/'+id+'.json'));
}

export async function abrirBlender(dir,id){
  const ficha=JSON.parse(readFileSync(join(dir,'ficha.json'),'utf8'));
  if(!existsSync(blend(dir))){
    if(id===referente)throw Error('Falta el original del chamán. Usa npm run blender:crear para reconstruirlo.');
    if(ficha.estandar?.referente!==referente)throw Error('Este expediente histórico no tiene proyecto Blender.');
    await crear(dir,ficha);
  }
  const hijo=spawn(localizar(),[...argumentos,'--gpu-backend','opengl',blend(dir),
    '--python',script('abrir.py'),'--',dir],{detached:true,stdio:'ignore'});
  await new Promise((resolve,reject)=>{hijo.once('error',reject);hijo.once('spawn',resolve);});
  hijo.unref();
  console.log('Sesión Blender y GLSL · '+blend(dir));
}

export function exportarBlender(dir,id){
  if(id===referente){
    execFileSync(process.execPath,[script('conexion.mjs'),'exportar'],{stdio:'inherit'});
    return;
  }
  if(!existsSync(blend(dir)))throw Error('Falta '+blend(dir));
  const pendiente=join(dir,'.pendiente.glb');
  ejecutar('exportar-taller',blend(dir),pendiente);
  renameSync(pendiente,join(dir,'modelo.glb'));
  console.log('Geometría actualizada · '+join(dir,'modelo.glb'));
}
