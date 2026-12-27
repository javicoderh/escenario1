import {abrirBlender,exportarBlender} from './blender/sesion.mjs';
import {constants} from 'node:fs';
import {access,copyFile,mkdir,readFile,rename,rmdir,unlink,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import * as THREE from 'three';
import {medir,revisarFicha,revisarModelo} from './lib/revision.mjs';
import {describirAviso} from './lib/recorrido.mjs';
import {aplicarFase} from './lib/reproduccion.mjs';
import {crearEstandar,estudio,revisarEstandar,referente,criterios} from './lib/estandar.mjs';
import {fotogramas} from './lib/locomocion.mjs';
import {ciclo} from './lib/ciclo.mjs';

const base=path.dirname(fileURLToPath(import.meta.url)), modelos=path.join(base,'modelos');
const etapas=['ficha','silueta','poses','recorrido','acabado','todo'];
const ayuda=`Desde la raíz del proyecto:
  node "Fabrica de modelos/fabrica.mjs" patrones
  node "Fabrica de modelos/fabrica.mjs" iniciar <id> "ruta/a/la referencia.png" [personaje|criatura|espiritu|equipo]
  node "Fabrica de modelos/fabrica.mjs" abrir <id>
  node "Fabrica de modelos/fabrica.mjs" exportar <id>
  node "Fabrica de modelos/fabrica.mjs" registrar <id> "nombre de la acción"
  node "Fabrica de modelos/fabrica.mjs" preparar <id> <desplazamiento|ataque|transición|gesto> "nombre de la acción"
  node "Fabrica de modelos/fabrica.mjs" plan <id>
  node "Fabrica de modelos/fabrica.mjs" ciclo [<id> [iniciar]]
  node "Fabrica de modelos/fabrica.mjs" revisar <id> [${etapas.join('|')}]`;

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

export async function iniciar(carpeta,id,origen,perfil='personaje') {
  const destino=expediente(carpeta,id);
  if(!origen)throw Error('Falta la ruta de la lámina');
  const imagen=await readFile(origen), referencia='referencia.'+formato(imagen);
  const ficha={nombre:id,referencia,laminas:{},frente:'-Z',estandar:crearEstandar(perfil),
    rasgos:[],decisiones:[],medidas:{ancho:[],alto:[],fondo:[]},cortes:[],acabado:'',
    persistentes:[],poses:{reposo:{duracion:1,fases:[0,.25,.5,.75,1],controles:[],estados:[]}},presupuesto:{}};
  if(perfil==='personaje'){
    const patron=JSON.parse(await readFile(path.join(modelos,referente,'ficha.json'),'utf8'));
    ficha.presupuesto={...patron.presupuesto};
    ficha.persistentes=['Chest','Head','HandL','HandR','FootL','FootR'];
    ficha.poses.reposo.duracion=4;
    ficha.poses.reposo.estados=[{fase:0,visibles:[...ficha.persistentes]}];
  }
  await mkdir(carpeta,{recursive:true});
  try{await mkdir(destino);}catch(error){if(error.code==='EEXIST')throw Error('El expediente ya existe: '+destino);throw error;}
  const creados=[];
  try{
    for(const [nombre,contenido] of [[referencia,imagen],['ficha.json',JSON.stringify(ficha,null,2)+'\n']]){
      const archivo=path.join(destino,nombre);
      await writeFile(archivo,contenido,{flag:'wx'});creados.push(archivo);
    }
    const shaders=path.join(destino,'shaders');
    await mkdir(shaders);
    creados.push(shaders);
    for(const [origen,archivo] of [
      ['plantillas/modelo.mjs','modelo.mjs'],
      ['plantillas/'+(perfil==='personaje'?'personaje':'otro')+'.mjs','cuerpo.mjs'],
      ['lib/shaders/tinta.vert.glsl','shaders/tinta.vert.glsl'],
      ['lib/shaders/tinta.frag.glsl','shaders/tinta.frag.glsl'],
    ]){
      const salida=path.join(destino,archivo);
      await copyFile(path.join(base,origen),salida,constants.COPYFILE_EXCL);
      creados.push(salida);
    }
  }catch(error){
    for(const archivo of creados.reverse()){
      if(archivo===path.join(destino,'shaders'))await rmdir(archivo);
      else await unlink(archivo);
    }
    await rmdir(destino);throw error;
  }
  return destino;
}

async function guardarFicha(archivo,ficha){
  const temporal=archivo+'.'+process.pid+'.tmp';
  await writeFile(temporal,JSON.stringify(ficha,null,2)+'\n',{flag:'wx'});
  try{await rename(temporal,archivo);}
  catch(error){await unlink(temporal);throw error;}
  return archivo;
}

// El estudio se reserva antes de implementar. Solo el registro publica la
// acción en el visor. Los movimientos propios se programan en cuerpo.mjs.
export async function registrar(carpeta,id,accion){
  const archivo=path.join(expediente(carpeta,id),'ficha.json');
  const ficha=JSON.parse(await readFile(archivo,'utf8')),e=ficha.estandar;
  if(!accion||!Object.hasOwn(e?.estudios??{},accion))throw Error('Reserva primero la acción con preparar.');
  if(Object.hasOwn(ficha.poses,accion))throw Error('La pose ya está registrada · '+accion);
  const pendientes=revisarEstandar(ficha,'plan',accion);
  if(pendientes.length)throw Error(pendientes.join('\n'));
  const fases=e.estudios[accion].hitos.map(h=>h[0]);
  const pose={duracion:1,fases,controles:[]};
  if(e.perfil==='personaje'&&Object.hasOwn(fotogramas,accion)){
    const sprint=accion==='sprint';
    pose.ciclo=true;
    pose.duracion=fotogramas[accion]/30;
    pose.fases=[...new Set([...fases,0,.125,.25,.375,.5,.625,.75,.875,1])].sort((a,b)=>a-b);
    pose.controles=['L','R'].flatMap(lado=>[
      {nodo:'Hand'+lado,origen:'Chest',eje:sprint?'y':'z',recorridoMin:sprint?.32:.35},
      {nodo:'Foot'+lado,eje:'y',recorridoMin:sprint?.42:.06},
    ]);
    if(e.planos.Apoyos&&(!sprint||!e.planos.Apoyos.pose))e.planos.Apoyos.pose=accion;
  }
  ficha.poses[accion]=pose;
  return guardarFicha(archivo,ficha);
}

export async function preparar(carpeta,id,tipo,accion){
  if(!accion?.trim()||accion!==accion.trim()||['reposo','__proto__','constructor','prototype'].includes(accion))
    throw Error('Indica un nombre de acción propio');
  const archivo=path.join(expediente(carpeta,id),'ficha.json');
  const ficha=JSON.parse(await readFile(archivo,'utf8'));
  const e=ficha.estandar;
  if(!e?.estudios)throw Error('Define primero el perfil de este expediente en ficha.estandar');
  if(Object.hasOwn(e.estudios,accion))throw Error('Ya existe un estudio para '+accion);
  e.estudios[accion]=estudio(tipo);
  if(tipo==='ataque'&&!e.criterios.includes('ataque'))e.criterios.push('ataque');
  return guardarFicha(archivo,ficha);
}

async function plan(id){
  const ficha=JSON.parse(await readFile(path.join(expediente(modelos,id),'ficha.json'),'utf8'));
  const e=ficha.estandar;
  if(!e)throw Error('Expediente histórico. El estándar de la fábrica es '+referente+'.');
  console.log(ficha.nombre+' · '+e.perfil+' · referente '+referente);
  for(const [campo,valor] of Object.entries(e.identidad??{}))if(valor)console.log(campo+' · '+valor);
  for(const clave of e.criterios??[])if(Object.hasOwn(criterios,clave))console.log(criterios[clave].join(' · '));
  const r=e.recorrido;
  if(e.dinamica){
    const {cuerpo,inercia,volumenes}=e.dinamica;
    if(cuerpo)console.log('Cuerpo · '+cuerpo.masa+' kg · '+cuerpo.apoyos?.length+' apoyos');
    console.log('Dinámica · '+volumenes?.length+' volúmenes · '+inercia?.length+' segmentos secundarios');
  }
  if(e.detalle)console.log('Distancias de detalle · '+e.detalle.media+' m y '+e.detalle.lejana+' m');
  if(r){
    console.log('Recorrido · '+(r.divisiones??30)+' divisiones por acción más los hitos');
    for(const clave of ['ejes','suelo','alcance'])console.log('  '+clave+' · '+(r[clave]?.length??0)+' reglas');
    if(!Object.keys(ficha.presupuesto??{}).length)console.log('  Sin límites de coste declarados');
  }
  for(const [nombre,s] of Object.entries(e.estudios??{})){
    if(!s)continue;
    console.log('\n'+nombre+' · '+s.tipo+' · '+(s.fuente||'fuente pendiente')+' · '+(s.tramo||'tramo pendiente'));
    if(s.observacion)console.log('Observación · '+s.observacion);
    if(s.adaptacion)console.log('Adaptación · '+s.adaptacion);
    if(Array.isArray(s.hitos))for(const h of s.hitos)if(Array.isArray(h))console.log('  '+Math.round(h[0]*100)+' % · '+h[1]);
    if(!Object.hasOwn(ficha.poses,nombre))console.log('  Pendiente de registrar en poses');
  }
  const pendientes=revisarEstandar(ficha,'plan');
  for(const pendiente of pendientes)console.log('• '+pendiente);
  console.log(pendientes.length?pendientes.length+' campos pendientes antes de animar':'Plan documentado. La revisión artística queda en manos del usuario.');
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
    const referencias=path.join(carpeta,'..','referencias');
    try{await access(path.join(referencias,archivo),constants.R_OK);}
    catch{
      try{await access(path.join(referencias,'Referencias ya usadas',archivo),constants.R_OK);}
      catch{errores.push('ficha.laminas · '+nombre+' · falta '+archivo);}
    }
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

export async function patrones(){
  const dir=expediente(modelos,referente);
  const ficha=JSON.parse(await readFile(path.join(dir,'ficha.json'),'utf8'));
  const {crearModelo}=await import(pathToFileURL(path.join(dir,'modelo.mjs')).href);
  const modelo=crearModelo(),tabla={};
  try{
    await modelo.listo;
    for(const accion of Object.keys(ficha.poses)){
      const tipo=ficha.estandar.estudios[accion]?.tipo;
      const fase=accion==='reposo'?0:tipo==='ataque'?.5:tipo==='desplazamiento'?.375:1;
      for(const combinacion of ['',...Object.keys(modelo.combinaciones?.[accion]??{})]){
        aplicarFase(modelo,ficha,accion,fase,0,combinacion);
        tabla[[ficha.nombre,accion,combinacion].filter(Boolean).join(' · ')]=medir(modelo.grupo);
      }
    }
    return tabla;
  }finally{modelo.liberar();}
}

async function main([comando,id,argumento,...extras]){
  if(!comando || comando==='--help'){console.log(ayuda);return;}
  if(extras.length>1||extras.length&&!['iniciar','preparar'].includes(comando))throw Error(ayuda);
  if(comando==='abrir'&&id&&!argumento)return abrirBlender(expediente(modelos,id),id);
  if(comando==='exportar'&&id&&!argumento)return exportarBlender(expediente(modelos,id),id);
  if(comando==='registrar'){
    console.log('Pose registrada en '+await registrar(modelos,id,argumento));
    return plan(id);
  }
  if(comando==='plan'&&id&&!argumento)return plan(id);
  if(comando==='ciclo')return ciclo(base,id,argumento);
  if(comando==='preparar'){
    console.log('Estudio creado en '+await preparar(modelos,id,argumento,extras[0]));
    return plan(id);
  }
  if(comando==='patrones' && !id){console.table(await patrones());return;}
  if(comando==='iniciar'){
    const dir=await iniciar(modelos,id,argumento,extras[0]);
    console.log('Expediente creado en '+dir);
    try{await abrirBlender(dir,id);}
    catch(error){throw Error(error.message+'\nSe conservó el expediente. Configura BLENDER_PATH y retoma con abrir '+id+'.');}
    return plan(id);
  }
  if(comando!=='revisar')throw Error(ayuda);
  const etapa=argumento??'todo',resultado=await revisar(modelos,id,etapa);
  if(resultado.medidas){
    const metricas=Object.fromEntries(Object.entries(resultado.medidas).map(([k,v])=>[k,Number(v.toFixed(3))]));
    console.log(JSON.stringify(metricas));
  }
  if(resultado.niveles){
    console.log('Coste en reposo por nivel de detalle');
    console.table(resultado.niveles);
  }
  if(resultado.muestras){
    console.log('Máximos en '+resultado.muestras+' muestras del visor');
    if(!resultado.reglasActivas)console.log('Solo costes · sin reglas de contacto, suelo o alcance');
    console.table(resultado.picos);
  }
  for(const aviso of resultado.avisos??[]){
    console.warn('• '+[aviso.accion,aviso.combinacion,describirAviso(aviso)].filter(Boolean).join(' · '));
  }
  if(resultado.errores.length){
    for(const e of resultado.errores.slice(0,12))console.error('• '+e);
    if(resultado.errores.length>12)console.error('Otros '+(resultado.errores.length-12)+' hallazgos. Repite después de la corrección.');
    process.exitCode=1;
  }else if(resultado.avisos?.length)console.log('Revisión con '+resultado.avisos.length+' avisos · '+id+' · '+etapa);
  else console.log('OK técnico · '+id+' · '+etapa);
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
