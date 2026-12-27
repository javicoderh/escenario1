import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {revisar} from '../fabrica.mjs';
import {medir,revisarFicha,revisarModelo} from '../lib/revision.mjs';
import {aplicarFase,muestraEnTiempo} from '../lib/reproduccion.mjs';
import {materialesGLSL} from '../lib/glsl.mjs';
import {crearModelo} from '../modelos/orco-chaman/modelo.mjs';
import {FUSION_SECONDS,POSSESSION_SECONDS} from '../../src/shaman.js';

const carpeta=fileURLToPath(new URL('../modelos/',import.meta.url));
const chaman=JSON.parse(await readFile(new URL('../modelos/orco-chaman/ficha.json',import.meta.url),'utf8'));

test('el catálogo completo se revisa con sus referencias y mallas finales',async t=>{
  for(const dir of await readdir(carpeta,{withFileTypes:true})){
    if(!dir.isDirectory())continue;
    await t.test(dir.name,async()=>{
      const resultado=await revisar(carpeta,dir.name,'todo');
      assert.deepEqual(resultado.errores,[]);
      assert.ok(resultado.medidas.triangulos>0);
    });
  }
});

test('el aliento eléctrico no cambia la silueta de reposo al reutilizar el búfer de rayos',async()=>{
  const {crearModelo}=await import('../modelos/iguana-dragon/modelo.mjs');
  const dragon=crearModelo();
  try{
    await dragon.listo;
    function silueta(accion,fase){
      dragon.posar(accion,fase);
      const {ancho,alto,fondo}=medir(dragon.grupo);
      return [ancho,alto,fondo];
    }
    const antes=silueta('reposo',0);
    const ataque=silueta('aliento',.5);
    assert.ok(ataque[0]>antes[0] && ataque[2]>antes[2]);
    assert.deepEqual(silueta('reposo',0),antes);
  }finally{dragon.liberar();}
});

test('una ficha detecta láminas externas, estados contradictorios y tiempos inválidos',()=>{
  const ficha=structuredClone(chaman);
  ficha.laminas.extra='../otra.png';
  ficha.poses.reposo.estados=[{fase:.4,visibles:['Pieza'],ocultos:['Pieza']}];
  ficha.poses.reposo.duracion=0;
  const errores=revisarFicha(ficha,'ficha').join(' ');
  for(const campo of ['laminas','estados','duracion'])assert.ok(errores.includes(campo));
});

test('se comprueba la visibilidad heredada incluso en fases intermedias y se detectan duplicados y sustituciones',()=>{
  const grupo=new THREE.Group(), pivote=new THREE.Group();
  const g=new THREE.BoxGeometry(), otra=g.clone(), material=new THREE.MeshBasicMaterial();
  const pieza=new THREE.Mesh(g,material);
  pieza.name='Alma';
  pivote.add(pieza);grupo.add(pivote);
  const ficha={persistentes:['Alma'],poses:{reposo:{fases:[0,1],
    estados:[{fase:0,visibles:['Alma']},{fase:.6,ocultos:['Alma']}]}}};
  let mostrar=false,cambiar=false;
  const modelo={grupo,posar(accion,fase){
    pivote.visible=mostrar || fase!==.6;
    pieza.geometry=cambiar && fase===1?otra:g;
  },liberar(){g.dispose();otra.dispose();material.dispose();}};
  const errores=()=>revisarModelo(modelo,ficha,'poses').errores.join(' ');
  try {
    assert.equal(errores(),'');
    mostrar=true;
    assert.match(errores(),/reposo @ 0.6 · Alma debe estar ocult/);
    mostrar=false;cambiar=true;
    assert.match(errores(),/reposo @ 1 .*persistente.*Alma/);
    cambiar=false;grupo.add(pieza.clone());
    assert.match(errores(),/repetida.*Alma/);
  }finally{modelo.liberar();}
});

test('un estado mantenido conserva el destino y el reloj del aura avanza al terminar el cambio',async()=>{
  const modelo=crearModelo();
  try {
    await modelo.listo;
    assert.deepEqual(muestraEnTiempo({duracion:2},2.5),{fase:.25,extra:0});
    for(const [accion,segundos,efecto] of [['fusión',FUSION_SECONDS,'Aura de jade'],['posesión',POSSESSION_SECONDS,'Aura del bastón']]){
      const pose=chaman.poses[accion],aura=modelo.grupo.getObjectByName(efecto);
      assert.equal(pose.duracion,segundos);
      const {fase,extra}=muestraEnTiempo(pose,segundos+.5);
      assert.equal(fase,1);
      aplicarFase(modelo,chaman,accion,fase,extra);
      assert.ok(aura.visible);
      assert.equal(aura.material.uniforms.tiempo.value,segundos+.5);
      aplicarFase(modelo,chaman,accion,0);
      assert.equal(aura.visible,false);
    }
  }finally{modelo.liberar();}
});

test('los shaders de Vite y Node comparten fuentes y cada instancia conserva sus uniformes',async()=>{
  const url=new URL('../modelos/guardian-espectral/materiales.mjs',import.meta.url);
  const fuentes={};
  for(const etapa of ['vert','frag']){
    const ruta='./shaders/fusion.'+etapa+'.glsl';
    fuentes[ruta]=await readFile(new URL(ruta,url),'utf8');
  }
  const a=materialesGLSL(url)('fusion',{uniforms:{tiempo:{value:0}}});
  const b=materialesGLSL(url,fuentes)('fusion',{uniforms:{tiempo:{value:0}}});
  try {
    assert.equal(a.vertexShader,b.vertexShader);
    assert.equal(a.fragmentShader,b.fragmentShader);
    a.uniforms.tiempo.value=5;
    assert.equal(b.uniforms.tiempo.value,0);
    delete fuentes['./shaders/fusion.frag.glsl'];
    assert.throws(()=>materialesGLSL(url,fuentes)('fusion'),/fusion.frag.glsl/);
  }finally{a.dispose();b.dispose();}
});
