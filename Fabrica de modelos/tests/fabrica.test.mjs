import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdtemp,writeFile,readFile,readdir,rmdir,unlink} from 'node:fs/promises';
import * as THREE from 'three';
import {iniciar,revisar} from '../fabrica.mjs';
import {volumen,placa,uvDeHoja,articulacion} from '../lib/construccion.mjs';
import {revisarModelo} from '../lib/revision.mjs';

test('el volumen tiene profundidad, tapas exteriores, costuras suaves y dos vistas del atlas',()=>{
  const uv=uvDeHoja(512,256,[80,120,20,25],[400,120,-20,25]);
  const g=volumen([[0,1,.5],[2,1,.5]],{segmentos:8,uv});
  try{
    const {position:p,normal:n,uv:tex}=g.attributes;
    assert.equal(p.count,tex.count);g.computeBoundingBox();
    assert.deepEqual(g.boundingBox.getSize(new THREE.Vector3()).toArray(),[2,2,1]);
    const frente=4,dorso=p.count/2+4;
    assert.ok(n.getZ(frente)<-.98 && n.getZ(dorso)>.98);
    assert.ok(tex.getX(frente)<.25 && tex.getX(dorso)>.7);
    assert.ok(n.getY(18)<-.99 && n.getY(28)>.99);
    assert.ok(n.getX(0)<-.99 && n.getX(p.count/2)<-.99);
    assert.throws(()=>volumen([[2,1,1],[1,1,1]]),/Sección/);
  }finally{g.dispose();}
});

test('la placa conserva espesor y un pivote transforma la punta con ella',()=>{
  const g=placa([[-.3,0],[.3,0],[.1,1],[0,1.3]],{espesor:.06,curvar:(x,y)=>.2*y});
  const grupo=new THREE.Group(), e=articulacion(grupo,'bisagra',0,1,0);
  const punta=articulacion(e,'punta',0,1,0);
  try{
    g.computeBoundingBox();assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>.30);
    e.rotation.x=Math.PI/2;
    assert.ok(punta.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(0,1,1))<1e-7);
  }finally{g.dispose();}
});

test('expediente de principio a fin y diagnóstico por fase sin WebGL',async t=>{
  const base=fileURLToPath(new URL('../',import.meta.url));
  const temporal=await mkdtemp(path.join(base,'.ensayo-')), id='pieza-de-ensayo';
  const dir=path.join(temporal,id), ruta=path.join(temporal,'lámina de ensayo.png');
  t.after(async()=>{
    // Remove only files created inside this test's exclusive directory.
    const shaders=path.join(dir,'shaders');
    for(const archivo of await readdir(shaders).catch(()=>[]))await unlink(path.join(shaders,archivo));
    await rmdir(shaders).catch(e=>{if(e.code!=='ENOENT')throw e;});
    for(const archivo of await readdir(dir).catch(()=>[]))await unlink(path.join(dir,archivo));
    await rmdir(dir).catch(e=>{if(e.code!=='ENOENT')throw e;});
    await unlink(ruta);await rmdir(temporal);
  });
  const muestra=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=','base64');
  await writeFile(ruta,muestra);
  assert.equal(await iniciar(temporal,id,ruta,'equipo'),dir);
  assert.deepEqual(await readFile(path.join(dir,'referencia.png')),muestra);
  await assert.rejects(iniciar(temporal,id,ruta),/ya existe/);
  await assert.rejects(iniciar(temporal,'../salir',ruta),/identificador/);
  const archivo=path.join(dir,'ficha.json'),f=JSON.parse(await readFile(archivo,'utf8'));
  assert.ok((await revisar(temporal,id,'ficha')).errores.length>0);
  f.estandar.identidad={silueta:'Cono truncado',materiales:'Atlas pintado',anclaje:'Base fija',uso:'La punta avanza y vuelve'};
  Object.assign(f,{rasgos:['dos secciones de grosor distinto'],medidas:{ancho:[.99,1.01],alto:[.99,1.01],fondo:[.49,.51]},
    acabado:'Pintura aplicada al atlas',poses:{reposo:{fases:[0,.5,1],controles:[
      {nodo:'punta',eje:'z',fase:.5,rango:[.19,.21]},{nodo:'punta',eje:'z',recorridoMin:.19}]}}});
  await writeFile(archivo,JSON.stringify(f));
  await writeFile(path.join(dir,'modelo.mjs'),`
    import * as THREE from 'three';
    import {volumen,articulacion} from '../../lib/construccion.mjs';
    export function crearModelo({textura}){
      const grupo=new THREE.Group(), geometria=volumen([[0,.5,.25],[1,.15,.15]]);
      const material=new THREE.MeshStandardMaterial({map:textura});
      const pieza=new THREE.Mesh(geometria,material);grupo.add(pieza);
      const punta=articulacion(pieza,'punta',0,1,0);
      return {grupo,posar(accion,fase){pieza.position.z=.2*Math.sin(Math.PI*fase);},
        liberar(){geometria.dispose();material.dispose();}};
    }`);
  const ok=await revisar(temporal,id,'todo');
  assert.deepEqual(ok.errores,[]);assert.equal(ok.medidas.pasadas,1);
  f.cortes=[{nombre:'estrechamiento',y:.5,ancho:[.64,.66]}];await writeFile(archivo,JSON.stringify(f));
  assert.deepEqual((await revisar(temporal,id,'silueta')).errores,[]);
  f.cortes[0].ancho=[.35,.4];await writeFile(archivo,JSON.stringify(f));
  assert.match((await revisar(temporal,id,'silueta')).errores.join(' '),/estrechamiento.*ancho = 0.650/);
  f.cortes=[];
  f.poses.reposo.controles[0].rango=[.5,.6];await writeFile(archivo,JSON.stringify(f));
  assert.deepEqual((await revisar(temporal,id,'silueta')).errores,[]);
  assert.match((await revisar(temporal,id,'poses')).errores.join(' '),/reposo @ 0.5 · punta.z = 0.200/);
});

test('acabado identifica una malla texturada sin UV y poses detecta transformaciones acumulativas',()=>{
  const grupo=new THREE.Group(), g=new THREE.BoxGeometry(1,1,1),map=new THREE.Texture(),m=new THREE.MeshStandardMaterial({map});
  const pieza=new THREE.Mesh(g,m);pieza.name='pieza';grupo.add(pieza);g.deleteAttribute('uv');
  const modelo={grupo,posar(){pieza.rotation.y+=.1;},liberar(){g.dispose();m.dispose();map.dispose();}};
  const ficha={poses:{reposo:{fases:[0,.5],controles:[{nodo:'pieza',eje:'x',fase:0,rango:[-.1,.1]}]}}};
  try{
    assert.match(revisarModelo(modelo,ficha,'acabado').errores.join(' '),/pieza · .*UV/);
    assert.match(revisarModelo(modelo,ficha,'poses').errores.join(' '),/pieza no recupera su pose/);
  }finally{modelo.liberar();}
});
