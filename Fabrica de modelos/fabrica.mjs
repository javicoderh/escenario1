import {constants} from 'node:fs';
import {access,copyFile,mkdir,readFile,rmdir,unlink,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import * as THREE from 'three';
import {medir,revisarFicha,revisarModelo} from './lib/revision.mjs';

const base=path.dirname(fileURLToPath(import.meta.url)), modelos=path.join(base,'modelos');
const etapas=['ficha','silueta','poses','acabado','todo'];
const ayuda=`Desde la raíz del proyecto:
  node "Fabrica de modelos/fabrica.mjs" patrones
  node "Fabrica de modelos/fabrica.mjs" iniciar <id> "ruta/a/la referencia.png"
  node "Fabrica de modelos/fabrica.mjs" revisar <id> [ficha|silueta|poses|acabado|todo]`;

function expediente(carpeta,id) {
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id??'') || /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(id))
    throw Error('El identificador debe usar letras minúsculas, números y guiones, y ser un nombre de carpeta válido');
  return path.join(carpeta,id);
}

function formato(bytes) {
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';
  if(bytes[0]===255 && bytes[1]===216 && bytes[2]===255)return 'jpg';
  if(bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP')return 'webp';
  throw Error('La referencia debe ser una lámina PNG, JPEG o WebP');
}

export async function iniciar(carpeta,id,origen) {
  const destino=expediente(carpeta,id);
  if(!origen)throw Error('Falta la ruta de la lámina');
  const imagen=await readFile(origen), referencia='referencia.'+formato(imagen);
  const ficha={nombre:id,referencia,laminas:{},frente:'-Z',rasgos:[],decisiones:[],medidas:{ancho:[],alto:[],fondo:[]},cortes:[],acabado:'',
    persistentes:[],poses:{reposo:{duracion:1,fases:[0,.25,.5,.75,1],controles:[],estados:[]}},presupuesto:{}};
  await mkdir(carpeta,{recursive:true});
  try{await mkdir(destino);}catch(error){if(error.code==='EEXIST')throw Error('El expediente ya existe: '+destino);throw error;}
  const creados=[];
  try{
    for(const [nombre,contenido] of [[referencia,imagen],['ficha.json',JSON.stringify(ficha,null,2)+'\n']]){
      const archivo=path.join(destino,nombre);
      await writeFile(archivo,contenido,{flag:'wx'});creados.push(archivo);
    }
    await copyFile(path.join(base,'plantillas','modelo.mjs'),path.join(destino,'modelo.mjs'),constants.COPYFILE_EXCL);
  }catch(error){
    for(const archivo of creados)await unlink(archivo);
    await rmdir(destino);throw error;
  }
  return destino;
}

export async function revisar(carpeta,id,etapa='todo') {
  if(!etapas.includes(etapa))throw Error('Etapa desconocida. Elige '+etapas.join(', '));
  const dir=expediente(carpeta,id);
  const ficha=JSON.parse(await readFile(path.join(dir,'ficha.json'),'utf8'));
  if(!ficha || typeof ficha!=='object' || Array.isArray(ficha))throw Error('ficha.json debe contener un objeto');
  const errores=revisarFicha(ficha,etapa);
  if(typeof ficha.referencia!=='string' || !/^referencia\.(png|jpg|webp)$/.test(ficha.referencia))
    errores.push('ficha.referencia · usa la lámina del expediente');
  else try{await access(path.join(dir,ficha.referencia),constants.R_OK);}catch{errores.push('ficha.referencia · falta '+ficha.referencia);}
  if(!errores.length)for(const [nombre,archivo] of Object.entries(ficha.laminas??{})){
    try{await access(path.join(carpeta,'..','referencias',archivo),constants.R_OK);}
    catch{errores.push('ficha.laminas · '+nombre+' · falta '+archivo);}
  }
  if(errores.length || etapa==='ficha')return {errores};
  const {crearModelo}=await import(pathToFileURL(path.join(dir,'modelo.mjs')).href);
  if(typeof crearModelo!=='function')throw Error('modelo.mjs debe exportar crearModelo');
  // Exercise the textured material path without loading DOM, WebGL or image pixels.
  const textura=new THREE.Texture();textura.colorSpace=THREE.SRGBColorSpace;
  let modelo;
  try{modelo=crearModelo({textura});await modelo.listo;return revisarModelo(modelo,ficha,etapa);}
  finally{try{modelo?.liberar?.();}finally{textura.dispose();}}
}

export async function patrones() {
  const {createCharacter}=await import('../src/character.js');
  const {createRubyModels}=await import('../src/ruby-slime-model.js');
  const {disposeMeshes}=await import('../src/world-guides.js');
  const elfa=createCharacter(), rubi=createRubyModels(null);
  try{
    elfa.update(0,{grounded:true});
    const slime=rubi.create({x:0,y:0,z:0,heading:0,phase:0,biteWindup:0,biteRecovery:0,flash:0});
    const tabla={'Náyade · en tierra':medir(elfa.group),'Slime rubí · reposo':medir(slime.group)};
    for(const [id,poses] of [['guardian-espectral',['reposo']],['orco-chaman',['reposo','fusión','posesión']]]){
      const {crearModelo}=await import('./modelos/'+id+'/modelo.mjs');
      const modelo=crearModelo();
      try{
        await modelo.listo;
        for(const accion of poses){
          modelo.posar(accion,accion==='reposo'?0:1);
          tabla[modelo.grupo.name+' · '+accion]=medir(modelo.grupo);
        }
      }finally{modelo.liberar();}
    }
    return tabla;
  }finally{elfa.dispose();disposeMeshes(elfa.group);rubi.dispose();}
}

async function main([comando,id,argumento,...extras]){
  if(!comando || comando==='--help'){console.log(ayuda);return;}
  if(extras.length)throw Error(ayuda);
  if(comando==='patrones' && !id){console.table(await patrones());return;}
  if(comando==='iniciar'){console.log('Expediente creado en '+await iniciar(modelos,id,argumento));return;}
  if(comando!=='revisar')throw Error(ayuda);
  const etapa=argumento??'todo',resultado=await revisar(modelos,id,etapa);
  if(resultado.medidas){
    const metricas=Object.fromEntries(Object.entries(resultado.medidas).map(([k,v])=>[k,Number(v.toFixed(3))]));
    console.log(JSON.stringify(metricas));
  }
  if(resultado.errores.length){
    for(const e of resultado.errores.slice(0,12))console.error('• '+e);
    if(resultado.errores.length>12)console.error('Otros '+(resultado.errores.length-12)+' hallazgos. Repite después de la corrección.');
    process.exitCode=1;
  }else console.log('OK técnico · '+id+' · '+etapa);
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
