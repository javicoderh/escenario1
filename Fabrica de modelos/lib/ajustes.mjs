// Medidas locales del maniquí. Cada expediente conserva su propia copia editable.
export function crearDinamica(perfil){
  const d={volumenes:[],inercia:[]};
  if(perfil!=='personaje')return d;
  d.cuerpo={nodo:'Hips',masa:75,gravedad:18,apoyos:[],
    tronco:{nodo:'Spine',punta:[0,.321,0],limite:.13}};
  d.volumenes.push({nodo:'Chest',desde:[0,-.1,0],hasta:[0,.03,0],radio:.15});
  for(const [id,s] of [['L',-1],['R',1]]){
    d.cuerpo.apoyos.push({nodo:'Foot'+id,puntos:[[0,-.163,.071],[0,-.163,-.212]]});
    d.volumenes.push(
      {nodo:'Thigh'+id,desde:[0,-.035,0],hasta:[0,-.35,0],radio:.102},
      {nodo:'Skirt'+id,desde:[s*.044,-.09,0],hasta:[s*.049,-.27,0],radio:.016,
        contra:['Thigh'+id],modo:'giro',limite:.65}
    );
    d.inercia.push({nodo:'Skirt'+id,punta:[s*.049,-.28,0],rigidez:125,amortiguacion:16,limite:.48});
  }
  return d;
}

export function crearDetalle(perfil){
  return {media:6,lejana:14,
    omitir:perfil==='personaje'?['PárpadoL','PárpadoR','Mandíbula','ComisuraL','ComisuraR']:[]};
}

const positivo=x=>Number.isFinite(x)&&x>0;
const punto=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const nombre=n=>typeof n==='string'&&n.trim().length>0;
const lista=a=>Array.isArray(a)&&a.every(nombre)&&new Set(a).size===a.length;
const objeto=x=>x&&typeof x==='object'&&!Array.isArray(x);

export function validarAjustes({dinamica:d,detalle}={}){
  const errores=[];
  if(detalle!==undefined&&(!objeto(detalle)||!positivo(detalle.media)||!positivo(detalle.lejana)||
    detalle.lejana<=detalle.media||!lista(detalle.omitir)))
    errores.push('estandar.detalle · ordena las distancias positivas media y lejana e indica la lista omitir');
  if(d===undefined)return errores;
  if(!objeto(d)||!Array.isArray(d.volumenes)||!Array.isArray(d.inercia))
    return [...errores,'estandar.dinamica · incluye las listas volumenes e inercia'];
  const c=d.cuerpo;
  if(c!==undefined&&(!nombre(c?.nodo)||!positivo(c.masa)||!positivo(c.gravedad)||
    !Array.isArray(c.apoyos)||!c.apoyos.length||c.apoyos.some(a=>!nombre(a?.nodo)||
      !Array.isArray(a.puntos)||!a.puntos.length||!a.puntos.every(punto))))
    errores.push('dinamica.cuerpo · define nodo, masa, gravedad y puntos de apoyo locales');
  const tronco=c?.tronco;
  if(tronco!==undefined&&(!nombre(tronco?.nodo)||!punto(tronco.punta)||!tronco.punta.some(Boolean)||
    !positivo(tronco.limite)||tronco.limite>Math.PI||d.inercia.some(v=>v?.nodo===tronco.nodo)))
    errores.push('dinamica.cuerpo.tronco · indica un pivote propio, punta y límite angular');
  const nodos=new Set(d.volumenes.map(v=>v?.nodo));
  if(nodos.size!==d.volumenes.length)errores.push('dinamica.volumenes · usa un volumen por pivote');
  for(const [i,v] of d.volumenes.entries()){
    if(!nombre(v?.nodo)||!punto(v.desde)||!punto(v.hasta)||!positivo(v.radio)||
      (v.contra!==undefined&&(!lista(v.contra)||v.contra.some(n=>n===v.nodo||!nodos.has(n))||
        !['giro','traslacion'].includes(v.modo)||!positivo(v.limite))))
      errores.push('dinamica.volumenes['+i+'] · revisa eje, radio, obstáculos, modo y límite');
  }
  if(!lista(d.inercia.map(v=>v?.nodo)))errores.push('dinamica.inercia · usa pivotes únicos');
  for(const [i,v] of d.inercia.entries()){
    if(!nombre(v?.nodo)||!punto(v.punta)||!v.punta.some(Boolean)||!positivo(v.rigidez)||
      !positivo(v.amortiguacion)||!positivo(v.limite)||v.limite>Math.PI)
      errores.push('dinamica.inercia['+i+'] · revisa punta, rigidez, amortiguación y límite angular');
  }
  return errores;
}
