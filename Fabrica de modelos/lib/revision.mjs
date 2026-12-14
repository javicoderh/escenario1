import * as THREE from 'three';
import {aplicarFase} from './reproduccion.mjs';
import {revisarEstandar} from './estandar.mjs';

const dimensiones=['ancho','alto','fondo'];
const texto=s=>typeof s==='string' && s.trim().length>0;
const intervalo=a=>Array.isArray(a) && a.length===2 && a.every(Number.isFinite) && a[0]<=a[1];
const faseValida=n=>Number.isFinite(n) && n>=0 && n<=1;
const nombresValidos=a=>Array.isArray(a) && a.every(texto) && new Set(a).size===a.length;

export function revisarFicha(f,etapa='todo') {
  const errores=[];
  if(!texto(f.nombre))errores.push('ficha.nombre · identifica la criatura');
  if(!['+Z','-Z'].includes(f.frente))errores.push('ficha.frente · usa +Z o -Z');
  if(!Array.isArray(f.rasgos) || !f.rasgos.length || !f.rasgos.every(texto))
    errores.push('ficha.rasgos · describe la silueta que distingue esta especie');
  if(f.laminas!==undefined && (!f.laminas || typeof f.laminas!=='object' || Array.isArray(f.laminas) ||
      !Object.entries(f.laminas).every(([nombre,ruta])=>texto(nombre) && texto(ruta) && /^[^\\/:]+\.(png|jpg|webp)$/i.test(ruta))))
    errores.push('ficha.laminas · usa nombres y archivos de imagen de la carpeta referencias');
  if(f.persistentes!==undefined && !nombresValidos(f.persistentes))
    errores.push('ficha.persistentes · usa nombres de piezas únicos');
  if(['ficha','silueta','todo'].includes(etapa))for(const eje of dimensiones){
    const r=f.medidas?.[eje];
    if(!intervalo(r) || r[0]<=0)errores.push('ficha.medidas.'+eje+' · define [mínimo,máximo] positivos en metros');
  }
  if(['ficha','silueta','todo'].includes(etapa) && f.cortes!==undefined){
    if(!Array.isArray(f.cortes))errores.push('ficha.cortes · usa una lista de secciones horizontales');
    else for(const [i,c] of f.cortes.entries()){
      const ejes=['ancho','fondo'].filter(k=>c?.[k]!==undefined);
      if(!texto(c?.nombre) || !Number.isFinite(c?.y) || !ejes.length ||
         !ejes.every(k=>intervalo(c[k]) && c[k][0]>=0) || (c.pieza!==undefined && !texto(c.pieza)))
        errores.push('ficha.cortes['+i+'] · define nombre, altura y un intervalo de ancho o fondo');
    }
  }
  if(['ficha','acabado','todo'].includes(etapa) && !texto(f.acabado))
    errores.push('ficha.acabado · indica material, motivo o detalle tomado de la lámina');
  if(!['ficha','poses','todo'].includes(etapa))return errores;
  if(f.estandar!==undefined)errores.push(...revisarEstandar(f,etapa));
  if(!f.poses || typeof f.poses!=='object' || Array.isArray(f.poses) || !Object.hasOwn(f.poses,'reposo'))
    errores.push('ficha.poses · incluye reposo');
  for(const [nombre,pose] of Object.entries(f.poses??{})){
    const ruta='ficha.poses.'+nombre;
    if(!texto(nombre) || !Array.isArray(pose?.fases) || !pose.fases.length || !pose.fases.every(faseValida))
      errores.push(ruta+'.fases · usa muestras entre 0 y 1');
    if(pose?.duracion!==undefined && !(Number.isFinite(pose.duracion) && pose.duracion>0))
      errores.push(ruta+'.duracion · usa segundos positivos');
    if(pose?.mantener!==undefined && typeof pose.mantener!=='boolean')
      errores.push(ruta+'.mantener · usa true o false');
    if(pose?.ciclo!==undefined&&(typeof pose.ciclo!=='boolean'||pose.ciclo&&pose.mantener))
      errores.push(ruta+'.ciclo · usa un booleano y elige entre repetir o mantener');
    if(pose?.anclajes!==undefined){
      if(!Array.isArray(pose.anclajes))errores.push(ruta+'.anclajes · indica una lista de distancias');
      else for(const [i,a] of pose.anclajes.entries()){
        if(!texto(a?.nodo)||!texto(a?.destino)||a.nodo===a.destino||!faseValida(a.fase)||!intervalo(a.rango)||a.rango[0]<0)
          errores.push(ruta+'.anclajes['+i+'] · indica nodo, destino, fase y distancia en metros');
      }
    }
    if(pose?.estados!==undefined){
      if(!Array.isArray(pose.estados))errores.push(ruta+'.estados · usa una lista de fases');
      else for(const [i,e] of pose.estados.entries()){
        const ver=e?.visibles??[],ocultar=e?.ocultos??[];
        if(!faseValida(e?.fase) || !nombresValidos(ver) || !nombresValidos(ocultar) ||
           !(ver.length+ocultar.length) || ver.some(n=>ocultar.includes(n)))
          errores.push(ruta+'.estados['+i+'] · indica fase y piezas visibles u ocultas sin repetir');
      }
    }
    if(etapa==='ficha' && !pose?.controles?.length && !pose?.estados?.length)continue;
    if(!Array.isArray(pose?.controles??[]) || (!pose?.controles?.length && !pose?.estados?.length && !pose?.anclajes?.length)){
      errores.push(ruta+'.controles · define un hito medible de esta pose');continue;
    }
    for(const [i,c] of (pose.controles??[]).entries()){
      const rango=intervalo(c?.rango) && faseValida(c?.fase);
      const recorrido=Number.isFinite(c?.recorridoMin) && c.recorridoMin>0 && Array.isArray(pose.fases) && new Set(pose.fases).size>=2;
      if(!texto(c?.nodo) || !['x','y','z'].includes(c?.eje) || !(rango || recorrido) ||
         (c?.origen!==undefined && !texto(c.origen)) ||
         (c?.rango!==undefined && !rango) || (c?.recorridoMin!==undefined && !recorrido))
        errores.push(ruta+'.controles['+i+'] · especifica nodo, eje y rango en una fase o recorridoMin');
    }
  }
  return errores;
}

// Unique resource counts describe memory reuse. Triangles and calls describe
// one pass over visible mesh instances, not GPU timings.
export function medir(grupo) {
  grupo.updateMatrixWorld(true);
  const caja=new THREE.Box3(), punto=new THREE.Vector3(), materiales=new Set(),geometrias=new Set();
  let triangulos=0,mallas=0,pasadas=0;
  grupo.traverseVisible(obj=>{
    if(!obj.isMesh)return;
    const g=obj.geometry, p=g.getAttribute('position');
    if(!p)return;
    const indice=g.index?.count ?? p.count;
    const mats=Array.isArray(obj.material)?obj.material:[obj.material];
    for(const m of mats)materiales.add(m);
    geometrias.add(g);mallas++;
    const rangos=Array.isArray(obj.material)?g.groups:[{start:0,count:indice,materialIndex:0}];
    for(const r of rangos){
      if(!mats[r.materialIndex]?.visible)continue;
      const inicio=Math.max(r.start,g.drawRange.start);
      const fin=Math.min(r.start+r.count,g.drawRange.start+g.drawRange.count,indice);
      if(fin>inicio){pasadas++;triangulos+=Math.floor((fin-inicio)/3)*(obj.isInstancedMesh?obj.count:1);}
    }
    if(obj.isInstancedMesh){
      obj.computeBoundingBox();caja.union(obj.boundingBox.clone().applyMatrix4(obj.matrixWorld));
    }else{
      for(let i=0;i<p.count;i++)caja.expandByPoint(obj.getVertexPosition(i,punto).applyMatrix4(obj.matrixWorld));
    }
  });
  const size=caja.getSize(new THREE.Vector3());
  return {ancho:size.x,alto:size.y,fondo:size.z,triangulos,mallas,pasadas,geometrias:geometrias.size,materiales:materiales.size};
}

function revisarMallas(grupo,acabado,avisar) {
  const vistos=new Set();
  grupo.traverseVisible(obj=>{
    if(!obj.isMesh)return;
    const g=obj.geometry, ruta=obj.name || g.name || '(malla sin nombre)';
    const p=g.getAttribute('position'), n=g.getAttribute('normal'), uv=g.getAttribute('uv');
    const mats=Array.isArray(obj.material)?obj.material:[obj.material];
    if(!p || p.count<3){avisar(ruta+' · sin vértices suficientes');return;}
    if(acabado){
      if(mats.some(m=>!m || !m.isMaterial))avisar(ruta+' · material ausente');
      if(mats.some(m=>m?.map) && (!uv || uv.count!==p.count))avisar(ruta+' · la textura necesita UV por vértice');
      if(mats.some(m=>m?.isMeshStandardMaterial || m?.isMeshPhongMaterial) && (!n || n.count!==p.count))
        avisar(ruta+' · faltan normales para el material iluminado');
    }
    if(obj.isSkinnedMesh){
      const w=g.getAttribute('skinWeight'),idx=g.getAttribute('skinIndex');
      if(!w || !idx || w.count!==p.count || idx.count!==p.count || w.itemSize!==4 || idx.itemSize!==4){
        avisar(ruta+' · atributos de skin incompletos');return;
      }
      for(let i=0;i<p.count;i++){
        let suma=0, valido=true;
        for(let j=0;j<4;j++){
          const peso=w.getComponent(i,j), hueso=idx.getComponent(i,j);suma+=peso;
          valido &&=peso>=0 && Number.isInteger(hueso) && hueso>=0 && hueso<obj.skeleton.bones.length;
        }
        if(!valido || !Number.isFinite(suma) || Math.abs(suma-1)>.002){
          avisar(ruta+' · pesos o índice de hueso inválidos en vértice '+i);break;
        }
      }
    }
    if(vistos.has(g))return;
    vistos.add(g);
    for(const clave of acabado?['position','normal','uv']:['position']){
      const a=g.getAttribute(clave);
      if(!a)continue;
      for(let i=0;i<a.count;i++){
        let finito=true;
        for(let j=0;j<a.itemSize;j++)finito &&=Number.isFinite(a.getComponent(i,j));
        if(!finito){avisar(ruta+' · '+clave+' no finito en vértice '+i);break;}
      }
    }
    const indices=g.index;
    if((indices?.count??p.count)%3!==0)avisar(ruta+' · triángulo incompleto');
    if(indices)for(let i=0;i<indices.count;i++){
      const v=indices.getX(i);
      if(!Number.isInteger(v) || v<0 || v>=p.count){avisar(ruta+' · índice inválido en '+i);break;}
    }
  });
}

function indexarPiezas(grupo) {
  const nombres=new Map();
  grupo.traverse(o=>{if(o.name)nombres.set(o.name,nombres.has(o.name)?null:o);});
  return nombres;
}

// Comparar en fase normalizada quita del cálculo la duración del clip.
// El desplazamiento del grupo por el mundo tampoco cuenta como zancada.
function compararMarchas(modelo,ficha,nodos,avisar){
  if(ficha.estandar?.perfil!=='personaje'||!ficha.poses.caminata||!ficha.poses.sprint)return;
  const pies=['FootL','FootR'].map(nombre=>nodos.get(nombre));
  if(pies.some(p=>!p))return;
  const trayectoria=(accion,fase)=>{
    aplicarFase(modelo,ficha,accion,fase);
    modelo.grupo.updateMatrixWorld(true);
    return pies.map(p=>modelo.grupo.worldToLocal(p.getWorldPosition(new THREE.Vector3())));
  };
  for(let i=0;i<16;i++){
    const paso=trayectoria('caminata',i/16),carrera=trayectoria('sprint',i/16);
    if(paso.some((p,k)=>p.distanceTo(carrera[k])>1e-5))return;
  }
  avisar('sprint · los pies repiten la caminata a igual fase. Revisa apoyo, suspensión y recobro.');
}

function revisarPoses(modelo,ficha,avisar) {
  const iniciales=indexarPiezas(modelo.grupo);
  for(const [nombre,p] of Object.entries(ficha.estandar?.planos??{})){
    if(!iniciales.get(p.nodo))avisar('Plano '+nombre+' · pivote ausente o repetido · '+p.nodo);
  }
  const persistentes=(ficha.persistentes??[]).map(nombre=>{
    const nodo=iniciales.get(nombre);
    return {nombre,nodo,geometria:nodo?.geometry,material:nodo?.material};
  });
  compararMarchas(modelo,ficha,iniciales,avisar);
  for(const [nombre,pose] of Object.entries(ficha.poses)){
    const {controles=[],estados=[],anclajes=[]}=pose;
    const hitos=ficha.estandar?.estudios?.[nombre]?.hitos??[];
    const muestras=[...new Set([...pose.fases,...controles.filter(c=>c.rango).map(c=>c.fase),
      ...estados.map(e=>e.fase),...anclajes.map(a=>a.fase),...hitos.map(h=>h[0]),...(pose.ciclo?[0,1]:[])])].sort((a,b)=>a-b);
    const valores=controles.map(()=>[]);
    const primeraPose=new Map();
    for(const fase of muestras){
      aplicarFase(modelo,ficha,nombre,fase);modelo.grupo.updateMatrixWorld(true);
      const etiqueta=nombre+' @ '+fase;
      const nombres=indexarPiezas(modelo.grupo);
      for(const a of anclajes)if(a.fase===fase){
        const nodo=nombres.get(a.nodo),destino=nombres.get(a.destino);
        if(!nodo||!destino){avisar(etiqueta+' · ancla ausente o repetida · '+(!nodo?a.nodo:a.destino));continue;}
        const d=nodo.getWorldPosition(new THREE.Vector3()).distanceTo(destino.getWorldPosition(new THREE.Vector3()));
        if(!(d>=a.rango[0]-1e-6&&d<=a.rango[1]+1e-6))
          avisar(etiqueta+' · '+a.nodo+' a '+a.destino+' · '+d.toFixed(4)+' m fuera de '+a.rango.join('…'));
      }
      for(const p of persistentes){
        const actual=nombres.get(p.nombre);
        if(!actual || actual!==p.nodo || actual.geometry!==p.geometria || actual.material!==p.material)
          avisar(etiqueta+' · pieza persistente ausente, repetida o sustituida · '+p.nombre);
      }
      for(const estado of estados)if(estado.fase===fase){
        // Un hijo con visible=true también desaparece si se oculta un antecesor.
        const visibles=new Set();
        modelo.grupo.traverseVisible(o=>visibles.add(o));
        for(const [lista,esperado] of [[estado.visibles,true],[estado.ocultos,false]]){
          for(const pieza of lista??[]){
            const nodo=nombres.get(pieza);
            if(!nodo)avisar(etiqueta+' · pieza ausente o repetida · '+pieza);
            else if(visibles.has(nodo)!==esperado)avisar(etiqueta+' · '+pieza+' debe estar '+(esperado?'visible':'oculto'));
          }
        }
      }
      modelo.grupo.traverse(o=>{
        if(!o.matrixWorld.elements.every(Number.isFinite))avisar(etiqueta+' · transformación no finita en '+o.name);
        if(fase===muestras[0])primeraPose.set(o,[Number(o.visible),...o.matrixWorld.elements,...(o.morphTargetInfluences??[])]);
      });
      for(const [i,c] of controles.entries()){
        const nodo=nombres.get(c.nodo),origen=c.origen?nombres.get(c.origen):modelo.grupo;
        if(!nodo || !origen){avisar(nombre+' · ancla ausente o repetida: '+(!nodo?c.nodo:c.origen));continue;}
        const punto=origen.worldToLocal(nodo.getWorldPosition(new THREE.Vector3()));
        const valor=punto[c.eje];valores[i].push(valor);
        if(pose.ciclo && fase===1 && Math.abs(valor-valores[i][0])>1e-5)
          avisar(etiqueta+' · salto al cerrar el ciclo en '+c.nodo+'.'+c.eje);
        if(c.rango && fase===c.fase && !(valor>=c.rango[0]-1e-6 && valor<=c.rango[1]+1e-6))
          avisar(etiqueta+' · '+c.nodo+'.'+c.eje+' = '+valor.toFixed(3)+' m; esperado '+c.rango.join('…')+' m');
      }
    }
    aplicarFase(modelo,ficha,nombre,muestras[0]);modelo.grupo.updateMatrixWorld(true);
    for(const [o,primera] of primeraPose){
      const actual=[Number(o.visible),...o.matrixWorld.elements,...(o.morphTargetInfluences??[])];
      if(actual.some((v,i)=>!Number.isFinite(v) || Math.abs(v-primera[i])>1e-6))
        avisar(nombre+' @ '+muestras[0]+' · '+(o.name||o.type)+' no recupera su pose al repetir la fase');
    }
    for(const [i,c] of controles.entries()){
      if(c.recorridoMin && valores[i].length){
        const recorrido=Math.max(...valores[i])-Math.min(...valores[i]);
        if(!(recorrido+1e-6>=c.recorridoMin))avisar(nombre+' · '+c.nodo+'.'+c.eje+' recorrió '+recorrido.toFixed(3)+' m; mínimo '+c.recorridoMin);
      }
    }
  }
}

// Intersect triangles, not just vertex rows. The reference height may fall
// between two rings, and a posed skin or a translated limb must still measure correctly.
function revisarCorte(grupo,corte,avisar) {
  const piezas=corte.pieza ? grupo.getObjectsByProperty('name',corte.pieza) : [grupo];
  const ruta='silueta · '+corte.nombre+' a Y='+corte.y+' m';
  if(piezas.length!==1){avisar(ruta+' · pieza ausente o repetida: '+corte.pieza);return;}
  const limites=new THREE.Box2(),punto=new THREE.Vector2(),instancia=new THREE.Matrix4();
  const y=corte.y;
  function arista(a,b){
    if((a.y<y && b.y<y) || (a.y>y && b.y>y))return;
    if(a.y===b.y){
      limites.expandByPoint(punto.set(a.x,a.z));limites.expandByPoint(punto.set(b.x,b.z));return;
    }
    const t=(y-a.y)/(b.y-a.y);
    limites.expandByPoint(punto.set(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t));
  }
  piezas[0].traverseVisible(obj=>{
    if(!obj.isMesh)return;
    const g=obj.geometry, pos=g.getAttribute('position'),idx=g.index;
    for(let instance=0;instance<(obj.isInstancedMesh?obj.count:1);instance++){
      if(obj.isInstancedMesh){obj.getMatrixAt(instance,instancia);instancia.premultiply(obj.matrixWorld);}
      else instancia.copy(obj.matrixWorld);
      const puntos=Array.from({length:pos.count},(_,i)=>obj.getVertexPosition(i,new THREE.Vector3()).applyMatrix4(instancia));
      const indice=i=>idx?idx.getX(i):i;
      const end=Math.min(idx?.count??pos.count,g.drawRange.start+g.drawRange.count);
      for(let i=g.drawRange.start;i+2<end;i+=3){
        const a=puntos[indice(i)],b=puntos[indice(i+1)],c=puntos[indice(i+2)];
        arista(a,b);arista(b,c);arista(c,a);
      }
    }
  });
  if(limites.isEmpty()){avisar(ruta+' · ninguna superficie cruza esa altura');return;}
  const talla=limites.getSize(punto);
  for(const [eje,valor] of [['ancho',talla.x],['fondo',talla.y]]){
    const rango=corte[eje];
    if(rango && !(valor>=rango[0]-1e-6 && valor<=rango[1]+1e-6))
      avisar(ruta+' · '+eje+' = '+valor.toFixed(3)+' m; esperado '+rango.join('…'));
  }
}

export function revisarModelo(modelo,ficha,etapa) {
  const errores=new Set(),avisar=e=>errores.add(e);
  if(!modelo?.grupo?.isGroup || typeof modelo.posar!=='function' || typeof modelo.liberar!=='function')
    throw Error('modelo.mjs debe entregar {grupo, posar(acción,fase), liberar()}');
  modelo.posar('reposo',0);modelo.grupo.updateMatrixWorld(true);
  revisarMallas(modelo.grupo,etapa==='acabado' || etapa==='todo',avisar);
  if(errores.size)return {errores:[...errores]};
  const medidas=medir(modelo.grupo);
  if(!medidas.triangulos)avisar('silueta · agrega geometría visible con triángulos');
  if(etapa==='silueta' || etapa==='todo'){
    for(const eje of dimensiones){
      const [min,max]=ficha.medidas[eje],valor=medidas[eje];
      if(!(valor>=min-1e-6 && valor<=max+1e-6))avisar('silueta · '+eje+' = '+valor.toFixed(3)+' m; esperado '+min+'…'+max);
    }
    for(const corte of ficha.cortes??[])revisarCorte(modelo.grupo,corte,avisar);
  }
  if(etapa==='poses' || etapa==='todo')revisarPoses(modelo,ficha,avisar);
  if(etapa==='acabado' || etapa==='todo')for(const [clave,max] of Object.entries(ficha.presupuesto??{})){
    if(!['triangulos','pasadas','materiales','geometrias'].includes(clave) || !Number.isFinite(max) || max<=0)avisar('presupuesto inválido · '+clave);
    else if(medidas[clave]>max)avisar('acabado · '+clave+' = '+medidas[clave]+'; máximo '+max);
  }
  return {errores:[...errores],medidas};
}
