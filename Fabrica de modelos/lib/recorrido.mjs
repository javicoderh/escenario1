import {Matrix4,Raycaster,Vector3} from 'three';
import {validarRecorrido} from './estandar.mjs';
import {costeVisible,indexarPiezas,porRango} from './medidas.mjs';
import {aplicarFase,fasesDePose} from './reproduccion.mjs';

const recursos=['triangulos','pasadas','materiales','geometrias'];
const cm=metros=>(metros*100).toFixed(2)+' cm';

export function validarPresupuesto(presupuesto){
  if(presupuesto===undefined)return [];
  if(!presupuesto||typeof presupuesto!=='object'||Array.isArray(presupuesto))
    return ['presupuesto · indica un objeto con límites por recurso'];
  return Object.entries(presupuesto)
    .filter(([clave,max])=>!recursos.includes(clave)||!Number.isFinite(max)||max<=0)
    .map(([clave])=>'presupuesto inválido · '+clave);
}

// Solo se inspeccionan las superficies nombradas, sin recorrer tinta ni efectos hijos.
function cruza(desde,hasta,malla){
  const direccion=hasta.clone().sub(desde),largo=direccion.length();
  if(!largo)return false;
  const rayo=new Raycaster(desde,direccion.normalize(),0,largo);
  const corta=()=>rayo.intersectObject(malla,false).some(hit=>
    !Array.isArray(malla.material)||malla.material[hit.face.materialIndex]?.visible);
  if(corta())return true;
  // Si un extremo ya está dentro, la única cara cruzada puede mirar al otro lado.
  rayo.set(hasta,direccion.negate());
  return corta();
}

function extremo(malla,eje,matriz){
  const signo=eje.startsWith('-')?-1:1,coord=eje.at(-1);
  const v=new Vector3(),mejor=new Vector3(),indice=malla.geometry.index;
  let max=-Infinity;
  porRango(malla,(inicio,fin)=>{
    for(let i=inicio;i<fin;i++){
      malla.getVertexPosition(indice?indice.getX(i):i,v);
      if(matriz)v.applyMatrix4(matriz);
      if(v[coord]*signo>max){max=v[coord]*signo;mejor.copy(v);}
    }
  });
  return mejor;
}

function prepararReglas(grupo,reglas,accion,errores){
  const nodos=indexarPiezas(grupo),controles=[];
  function buscar(nombre,malla=false){
    const pieza=nodos.get(nombre);
    if(!pieza)errores.add('recorrido · nodo ausente o repetido · '+nombre);
    else if(malla&&(!pieza.isMesh||pieza.isInstancedMesh))
      errores.add('recorrido · se necesita una malla individual · '+nombre);
    else return pieza;
  }
  const activas=lista=>(lista??[]).filter(c=>!c.acciones||c.acciones.includes(accion));
  for(const e of activas(reglas.ejes)){
    const nodo=buscar(e.nodo),objetivos=e.contra.map(n=>buscar(n,true)).filter(Boolean);
    if(!nodo)continue;
    controles.push((visibles,anotar)=>{
      if(!visibles.has(nodo))return;
      const desde=new Vector3().fromArray(e.desde).applyMatrix4(nodo.matrixWorld);
      const hasta=new Vector3().fromArray(e.hasta).applyMatrix4(nodo.matrixWorld);
      for(const m of objetivos)if(visibles.has(m)&&cruza(desde,hasta,m))
        anotar('Eje de '+nodo.name+' cruza '+m.name);
    });
  }
  for(const {piezas,margen=0} of activas(reglas.suelo)){
    const mallas=piezas.map(n=>buscar(n,true)).filter(Boolean);
    controles.push((visibles,anotar)=>{
      const inversa=grupo.matrixWorld.clone().invert(),matriz=new Matrix4();
      for(const m of mallas)if(visibles.has(m)){
        const debajo=-extremo(m,'-y',matriz.multiplyMatrices(inversa,m.matrixWorld)).y;
        if(debajo>margen+1e-6)anotar(m.name+' bajo el suelo',debajo,cm(debajo));
      }
    });
  }
  for(const regla of activas(reglas.alcance)){
    const m=buscar(regla.pieza,true),foco=buscar(regla.foco);
    if(!m||!foco)continue;
    controles.push((visibles,anotar)=>{
      if(!visibles.has(m))return;
      const zonas=foco.userData.contactos;
      if(!Array.isArray(zonas)||!zonas.length||zonas.some(z=>!z?.offset?.isVector3||
        !z.offset.toArray().every(Number.isFinite)||!Number.isFinite(z.radius)||z.radius<=0)){
        errores.add('recorrido · esferas de contacto ausentes o inválidas · '+foco.name);return;
      }
      const punto=extremo(m,regla.extremo).applyMatrix4(m.matrixWorld);
      punto.applyMatrix4(foco.matrixWorld.clone().invert());
      const distancia=Math.min(...zonas.map(z=>punto.distanceTo(z.offset)-z.radius));
      if(distancia>1e-6)anotar(m.name+' · extremo '+regla.extremo+' fuera de '+foco.name,distancia,cm(distancia));
    });
  }
  return controles;
}

// La mesa llama a esta función para una selección. La CLI recorre todas las variantes.
export function revisarRecorrido(modelo,ficha,seleccion){
  const reglas=ficha.estandar?.recorrido??{};
  const errores=new Set([...validarRecorrido(ficha),...validarPresupuesto(ficha.presupuesto)]);
  const avisos=[],picos={};
  let muestras=0,reglasActivas=0;
  if(errores.size)return {errores:[...errores],avisos,picos,muestras};
  const acciones=seleccion?[seleccion.accion]:Object.keys(ficha.poses);
  const visibles=new Set();
  for(const accion of acciones){
    const fases=fasesDePose(ficha,accion,reglas.divisiones??30);
    const controles=prepararReglas(modelo.grupo,reglas,accion,errores);
    reglasActivas+=controles.length+(ficha.estandar?.dinamica?.volumenes??[]).filter(v=>v.contra?.length).length;
    const variantes=seleccion?[seleccion.combinacion??'']:['',...Object.keys(modelo.combinaciones?.[accion]??{})];
    for(const combinacion of variantes){
      const hallazgos=new Map();
      for(const fase of fases){
        aplicarFase(modelo,ficha,accion,fase,0,combinacion,seleccion?.controles);
        modelo.grupo.updateMatrixWorld(true);muestras++;
        function anotar(motivo,valor=1,detalle=''){
          const anterior=hallazgos.get(motivo);
          if(!anterior){
            hallazgos.set(motivo,{accion,combinacion,fase,motivo,valor,detalle,
              afectadas:1,total:fases.length,ultima:fase});
          }else{
            if(anterior.ultima!==fase){anterior.afectadas++;anterior.ultima=fase;}
            if(valor>anterior.valor+1e-6)Object.assign(anterior,{fase,valor,detalle});
          }
        }
        visibles.clear();
        for(const {nodo,contra,metros} of modelo.dinamica?.pendientes??[])
          anotar('Contacto sin resolver · '+nodo+' y '+contra,metros,cm(metros));
        const coste=costeVisible(modelo.grupo,m=>visibles.add(m));
        for(const recurso of recursos){
          const valor=coste[recurso],limite=ficha.presupuesto?.[recurso];
          if(!picos[recurso]||valor>picos[recurso].valor)picos[recurso]={valor,accion,combinacion,fase};
          if(valor>limite)anotar('Presupuesto de '+recurso,valor,valor+' / '+limite);
        }
        if(controles.length){
          modelo.grupo.traverseVisible(o=>{if(!o.isMesh)visibles.add(o);});
          for(const controlar of controles)controlar(visibles,anotar);
        }
      }
      for(const {ultima,...aviso} of hallazgos.values())avisos.push(aviso);
    }
  }
  return {errores:[...errores],avisos,picos,muestras,reglasActivas};
}

export function describirAviso({fase,motivo,detalle,afectadas,total}){
  const frecuencia=total?afectadas+'/'+total+' muestras':'';
  return [Number((fase*100).toFixed(2))+' %',motivo,detalle,frecuencia].filter(Boolean).join(' · ');
}
