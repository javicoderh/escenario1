import {crearDinamica,crearDetalle,validarAjustes} from './ajustes.mjs';

// El chamán es el referente de ejecución. La identidad la dicta cada lámina.
export const referente='orco-chaman';
export const perfiles={
  personaje:['personalidad','silueta','rostro','vestuario','postura'],
  criatura:['personalidad','silueta','rostro','superficie','postura'],
  espiritu:['personalidad','silueta','rostro','paleta','vinculo'],
  equipo:['silueta','materiales','anclaje','uso'],
};
export const preguntas={
  personalidad:'¿Qué temperamento se reconoce sin leer el nombre?',
  silueta:'¿Qué forma lo identifica de frente, de perfil y de espaldas?',
  rostro:'¿Cómo expresan su carácter la mirada, la línea de las cejas, la boca y la asimetría?',
  vestuario:'¿Qué prendas, materiales, cierres y signos de uso cuentan su oficio e historia?',
  postura:'¿Dónde descansa el peso y qué gesto propio tiene en reposo?',
  superficie:'¿Cómo cambia la textura entre articulaciones, lomo y extremidades?',
  paleta:'¿Qué color domina la masa, el núcleo, la luz y las puntas?',
  vinculo:'¿Dónde descansa y qué recorrido sigue al cambiar de ancla?',
  materiales:'¿Qué distingue el material base del acabado y las uniones?',
  anclaje:'¿Dónde se sujeta, cómo se guarda y qué espacio necesita?',
  uso:'¿Qué cambia al equiparlo, moverlo y devolverlo a su sitio?',
};
export const criterios={
  forma:['Volumen y escala','Contrastar frente, perfil, dorso y tres cuartos. Medir cortes y comprobar la lectura desde la cámara de juego.'],
  rostro:['Expresión','Separar ojos, párpados, cejas y boca. Definir expresión, parpadeo y lectura desde la cámara del juego.'],
  ropa:['Vestuario','Seguir costuras, pliegues, cierres y reversos. Medir el bajo de las prendas al flexionar, sentarse y recuperar el apoyo.'],
  pelo:['Pelo y barba','Comprobar el nacimiento, el flujo de las hebras, la punta del delineado y la inercia al girar.'],
  marcas:['Marcas en la piel','Seguir los cortes del músculo. Mirar de perfil el relieve al doblar y torcer el miembro.'],
  marcha:['Desplazamiento','Medir suela, talón y punta. Comparar dos ciclos de caminata y sprint, el apoyo fijo, el braceo y la suspensión. Revisar giro, impulso y recepción en terreno irregular.'],
  manos:['Manos y equipo','Seguir pulgar, falanges, muñeca y codo desde la mano libre hasta el agarre. Reservar espacio al equipo en mano, en tránsito y guardado.'],
  ataque:['Ataque','Seguir el arma durante anticipación, acento y recuperación. Contrastar el arco con el torso y el volumen de impacto con el filo o la punta.'],
  alas:['Alas','Seguir el desfase entre hombro, articulaciones, plumas y estela. Revisar la espalda con el equipo guardado.'],
  espiritu:['Compañeros','Comprobar el lugar propio de cada espíritu, el espacio de las colas y la transición entre destinos sin duplicados.'],
  efectos:['Luz y habilidades','Conservar la lectura de la cara. Revisar inicio, destino, efecto sostenido y salida, con su color y ritmo propios.'],
  recorrido:['Espacio y contacto','Declarar qué piezas deben quedar libres entre hitos. Distinguir apoyos y agarres intencionales de cruces con cuerpo, ropa, pelo y equipo.'],
  dinamica:['Peso y articulaciones','Ajustar masa y apoyos a la anatomía. Limitar los giros de tela, pelo y apéndices. Reservar espacio al equipo mediante volúmenes de contacto.'],
  detalle:['Distancia de cámara','Conservar la silueta al pasar de cerca a media y larga distancia. Retirar primero contornos finos y adornos secundarios.'],
  integracion:['Entrega','Alinear pivotes, superficies y materiales entre Blender, GLB y juego. Presupuestar reposo, poses y habilidades simultáneas. Distinguir el reloj del visor de la física y la progresión de la partida.'],
};
const basicos={
  personaje:['forma','rostro','ropa','manos','marcha','integracion'],
  criatura:['forma','rostro','integracion'],
  espiritu:['forma','rostro','espiritu','efectos','integracion'],
  equipo:['forma','manos','integracion'],
};
export const vistas=['Frente','Perfil','Perfil opuesto','Dorso','Tres cuartos','Tres cuartos opuesto'];
export const tipos=['desplazamiento','ataque','transición','gesto'];
export function estudio(tipo){
  if(!tipos.includes(tipo))throw Error('Elige '+tipos.join(', '));
  return {tipo,fuente:'',tramo:'',observacion:'',adaptacion:'',hitos:[]};
}
export function crearEstandar(perfil){
  if(!Object.hasOwn(perfiles,perfil))throw Error('Perfil desconocido. Elige '+Object.keys(perfiles).join(', '));
  const bipedo=perfil==='personaje';
  return {referente,perfil,identidad:Object.fromEntries(perfiles[perfil].map(k=>[k,''])),
    criterios:[...basicos[perfil],'recorrido','dinamica','detalle'],
    dinamica:crearDinamica(perfil),detalle:crearDetalle(perfil),
    recorrido:{divisiones:30,ejes:[],alcance:[],
      suelo:bipedo?[{piezas:['FootL · ornamentos','FootR · ornamentos'],margen:.001}]:[]},
    estudios:bipedo?{caminata:estudio('desplazamiento'),sprint:estudio('desplazamiento')}:{},
    planos:bipedo?{
      Rostro:{nodo:'Head',radio:.235},
      Torso:{nodo:'Chest',radio:.48,centro:[0,-.18,0]},
      Mano:{nodo:'HandL',radio:.2,centro:[0,-.08,0],vista:'Tres cuartos'},
      Apoyos:{nodo:'Hips',radio:.68,centro:[0,-.55,0],vista:'Perfil'},
    }:{}};
}

const texto=x=>typeof x==='string'&&x.trim().length>0;
const objeto=x=>x&&typeof x==='object'&&!Array.isArray(x);
const esFase=x=>Number.isFinite(x)&&x>=0&&x<=1;
const punto=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const nombres=v=>Array.isArray(v)&&v.length>0&&v.every(texto)&&new Set(v).size===v.length;

export function validarRecorrido(ficha,plan=false){
  const r=ficha.estandar?.recorrido,errores=[];
  if(r===undefined)return errores;
  if(!objeto(r))return ['estandar.recorrido · indica las reglas en un objeto'];
  if(r.divisiones!==undefined&&(!Number.isInteger(r.divisiones)||r.divisiones<1||r.divisiones>240))
    errores.push('recorrido.divisiones · usa un entero entre 1 y 240');
  const reglas={
    ejes:c=>texto(c.nodo)&&punto(c.desde)&&punto(c.hasta)&&c.desde.some((x,i)=>x!==c.hasta[i])&&
      nombres(c.contra)&&!c.contra.includes(c.nodo),
    suelo:c=>nombres(c.piezas)&&(c.margen===undefined||Number.isFinite(c.margen)&&c.margen>=0),
    alcance:c=>texto(c.pieza)&&texto(c.foco)&&['x','y','z','-x','-y','-z'].includes(c.extremo),
  };
  for(const [clave,lista] of Object.entries(r)){
    if(clave==='divisiones')continue;
    if(!Object.hasOwn(reglas,clave)||!Array.isArray(lista)){
      errores.push('recorrido.'+clave+' · usa listas de ejes, suelo o alcance');continue;
    }
    for(const [i,c] of lista.entries()){
      const ruta='recorrido.'+clave+'['+i+']';
      if(!objeto(c)||!reglas[clave](c))errores.push(ruta+' · revisa piezas y medidas según el contrato del taller');
      if(c?.acciones!==undefined&&(!nombres(c.acciones)||!c.acciones.every(a=>
        Object.hasOwn(ficha.poses??{},a)||plan&&Object.hasOwn(ficha.estandar.estudios??{},a))))
        errores.push(ruta+' · incluye únicamente acciones registradas y sin repetir');
    }
  }
  return errores;
}

export function revisarEstandar(ficha,etapa='todo',accionElegida){
  const e=ficha.estandar,errores=[];
  if(!e||e.referente!==referente||!Object.hasOwn(perfiles,e.perfil))
    return ['estandar · indica el referente '+referente+' y un perfil válido'];
  for(const campo of perfiles[e.perfil])if(!texto(e.identidad?.[campo]))
    errores.push('identidad.'+campo+' · '+preguntas[campo]);
  if(!Array.isArray(e.criterios)||!e.criterios.length||e.criterios.some(c=>!Object.hasOwn(criterios,c)))
    errores.push('estandar.criterios · selecciona criterios del taller');
  else for(const clave of basicos[e.perfil])if(!e.criterios.includes(clave))
    errores.push('estandar.criterios · falta '+criterios[clave][0]);
  const poses=ficha.poses??{};
  errores.push(...validarRecorrido(ficha,etapa==='plan'),...validarAjustes(e));
  if(!objeto(e.estudios))errores.push('estandar.estudios · falta el registro de referencias');
  for(const [accion,s] of Object.entries(e.estudios??{})){
    if(accionElegida && accionElegida!==accion)continue;
    const ruta='estudios.'+accion;
    if(!texto(accion)||!tipos.includes(s?.tipo))errores.push(ruta+' · define el tipo de movimiento');
    if(s?.tipo==='ataque'&&Array.isArray(e.criterios)&&!e.criterios.includes('ataque'))
      errores.push(ruta+' · añade el criterio de ataque');
    for(const clave of ['fuente','tramo','observacion','adaptacion'])if(!texto(s?.[clave]))
      errores.push(ruta+'.'+clave+' · documentar antes de animar');
    const hitos=s?.hitos;
    if(!Array.isArray(hitos)||hitos.length<2||hitos.some((h,i)=>!Array.isArray(h)||!esFase(h[0])||
      !texto(h[1])||(i>0&&h[0]<=hitos[i-1][0])))
      errores.push(ruta+'.hitos · registra al menos dos pares [fase, gesto] en orden');
    if(etapa==='todo'&&!Object.hasOwn(poses,accion))errores.push(ruta+' · falta implementar la pose estudiada');
  }
  for(const nombre of Object.keys(poses))if(nombre!=='reposo'&&!Object.hasOwn(e.estudios??{},nombre))
    errores.push('poses.'+nombre+' · falta estudiar y registrar la referencia de movimiento');
  if(e.perfil==='personaje'){
    for(const nombre of ['caminata','sprint'])if((!accionElegida||accionElegida===nombre)&&e.estudios?.[nombre]?.tipo!=='desplazamiento')
      errores.push('estudios.'+nombre+' · documenta su mecánica por separado');
  }
  if(!objeto(e.planos))errores.push('estandar.planos · usa un objeto de encuadres');
  for(const [nombre,p] of Object.entries(e.planos??{})){
    if(!texto(nombre)||!texto(p?.nodo)||!Number.isFinite(p?.radio)||p.radio<=0||
      (p.centro!==undefined&&!punto(p.centro))||
      (p.vista!==undefined&&!vistas.includes(p.vista))||(p.pose!==undefined&&!Object.hasOwn(poses,p.pose))||
      (p.fase!==undefined&&!esFase(p.fase))||(p.lamina!==undefined&&!Object.hasOwn(ficha.laminas??{},p.lamina)))
      errores.push('planos.'+nombre+' · revisa nodo, radio, centro, vista, pose, fase o lámina');
  }
  return errores;
}
