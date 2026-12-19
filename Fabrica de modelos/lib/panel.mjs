import {Vector3} from 'three';
import {nombresDedos} from './manos.mjs';
import {expresiones} from './expresion.mjs';
import {costeVisible} from './medidas.mjs';
import {prepararDetalle} from './detalle.mjs';
import {crearDetalle} from './ajustes.mjs';

const el=id=>document.getElementById(id);
const ojos={abiertos:0,cerrados:1,L:{L:1,R:0},R:{L:0,R:1}};

export function abrirPanel(modelo,ficha,muestra,refrescar,continuar){
  const {rig,dinamica,grupo}=modelo;
  const d=ficha.estandar?.dinamica;
  const rostro=Boolean(rig?.['PárpadoL']),dedos=Boolean(rig?.['NudillosÍndiceL']);
  const peso=Boolean(dinamica?.impulsar),aire=Boolean(d?.inercia?.length);
  const detalle=modelo.detalle??(ficha.estandar&&prepararDetalle(grupo,crearDetalle()));
  const manos={L:{},R:{}},viento=new Vector3();
  el(muestra?'plantilla':'caja-ajustes').append(el('ajustes'));
  el('ajustes').hidden=!(rostro||dedos||peso||aire||detalle);
  el('cara').hidden=!rostro;el('agarre').hidden=!dedos;
  el('respuesta').hidden=!peso&&!aire;
  el('peso').hidden=el('impulso').hidden=!peso;
  el('aire').hidden=!aire;el('distancias').hidden=!detalle;
  el('lod').value=modelo.detalle?'auto':'cerca';
  el('coste').textContent='';
  el('expresion').replaceChildren(new Option('De la pose',''),...Object.keys(expresiones).map(v=>new Option(v,v)));
  el('ojos').value='auto';
  el('expresion').onchange=el('ojos').onchange=refrescar;

  function mostrarDedos(){
    const id=el('mano').value;
    el('dedos').replaceChildren(...nombresDedos.map(nombre=>{
      const label=document.createElement('label'),slider=document.createElement('input');
      slider.type='range';slider.min=0;slider.max=1;slider.step=.01;
      slider.value=manos[id][nombre]??.12;
      slider.oninput=()=>{manos[id][nombre]=Number(slider.value);refrescar();};
      label.append(nombre,slider);
      return label;
    }));
  }
  el('mano').value='L';el('mano').onchange=mostrarDedos;
  el('soltar').onclick=()=>{manos[el('mano').value]={};mostrarDedos();refrescar();};
  if(dedos)mostrarDedos();
  if(peso){
    const masa=d.cuerpo.masa;
    el('masa').min=masa*.4;el('masa').max=masa*2.5;el('masa').step='any';
    el('masa').value=masa;el('kg').value=masa+' kg';
    el('masa').oninput=()=>{
      const kg=Number(el('masa').value);
      dinamica.ajustarMasa(kg);el('kg').value=kg.toFixed(1)+' kg';refrescar();
    };
    // Aplicar el mismo impulso al variar la masa, una sola vez por pulsación.
    const impulso=masa*1.9;
    el('impulso').textContent='Impulso de '+impulso.toFixed(1)+' N·s';
    el('impulso').onclick=()=>{continuar();dinamica.impulsar(impulso);};
  }
  el('viento').value=0;el('fuerza').value='0 m/s²';
  el('viento').oninput=()=>{
    viento.x=Number(el('viento').value);el('fuerza').value=viento.x+' m/s²';refrescar();
  };

  let previo,proxima=0;
  return {
    controles(delta){
      if(!dinamica)return;
      const gesto={};
      if(el('expresion').value)gesto.expresion=el('expresion').value;
      if(el('ojos').value!=='auto')gesto.cierre=ojos[el('ojos').value];
      if(Object.keys(manos.L).length||Object.keys(manos.R).length)gesto.manos=manos;
      return {delta,viento,gesto:Object.keys(gesto).length?gesto:undefined};
    },
    dibujar(camara,ahora){
      if(!detalle)return;
      const nivel=detalle.actualizar(camara,el('lod').value);
      if(nivel===previo&&ahora<proxima)return;
      previo=nivel;proxima=ahora+250;
      const coste=costeVisible(grupo,null,camara.layers);
      const contactos=dinamica?.pendientes?.length??0;
      const resumen=nivel+' · '+coste.triangulos.toLocaleString('es-CL')+' triángulos · '+coste.pasadas+' pasadas'+
        (contactos?' · Contactos pendientes '+contactos:'');
      if(el('coste').value!==resumen)el('coste').value=resumen;
    },
    restaurar(){detalle?.restaurar();},
    cerrar(){
      detalle?.restaurar();
      for(const id of ['expresion','ojos','mano','soltar','masa','impulso','viento']){
        el(id).oninput=el(id).onclick=el(id).onchange=null;
      }
      el('dedos').replaceChildren();el('ajustes').hidden=true;
    },
  };
}
