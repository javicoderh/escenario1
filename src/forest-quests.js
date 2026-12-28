import {BRIDGE,CALDERA,NEEDLE,THUMB_DOCK,sites,PALM,SIRA_STONES} from './forest-plan.js';
import {FOREST_ENEMIES,FOREST_REWARDS} from './hunt-catalog.js';
import {forestCenter} from './forest-population.js';
import {groundHeight} from './island.js';
import {tales,tusk,buoy,endings,dampLetter,taleAfterBattle} from './forest-stories.js';

const offset=(p,x,z)=>({x:p.x+x,z:p.z+z});
const spot=(name,p,r=5)=>({...p,name,r});
export const stations={
  pier:spot('Embarcadero del Pulgar',offset(THUMB_DOCK,0,-2),7),
  table:spot('Casa de los Ocho',offset(sites.E2,0,1.8)),
  needle:spot('Buzón del islote Aguja',NEEDLE,6),
  tusk:spot('Colmillo del Elefante de las Tres Lluvias',tusk,4),
  dam:spot('Lluvia Guardada',offset(sites.T1,0,2)),
  tracks:spot('Barro del dique',offset(sites.J1,0,4),7),
  bridge:spot('Puente de la Costura',offset(BRIDGE,-9,0)),
  pool:spot('Estanque de Cristal Llovido',offset(sites.T2,0,11.35),6),
  shop:spot('Taller de la Hebra Roja',offset(sites.E4,0,1.5)),
  wing:spot('Ala de la Garza',offset(sites.A3,0,3)),
  doors:spot('Astas Huecas',offset(sites.T3,0,2)),
  rest:spot('Horquilla de Úmbar',offset(sites.A4,0,3.5),1.36),
  mosaic:spot('La Última Barca',offset(sites.T4,0,2)),
  palm:spot('Raíz de la Barquera',offset(sites.A1,-16,13),6),
  loom:spot('Telar de las ocho huellas',offset(sites.A1,9,11),6),
  south:spot('Salida sur de la Barquera',offset(sites.A1,1,21),6),
  oar:spot('Pórtico del Oído del Bosque',offset(CALDERA,0,35),2.9),
};
const task=(place,text,button,kind='talk')=>({place,text,button,kind});
const hunt=(species,count,label,text)=>({kind:'hunt',species,count,label,text});
const puzzle=(place,text,labels,pattern)=>({kind:'sequence',place,text,labels,pattern});
const guardian=(species,text)=>({kind:'guardian',species,text});
export const quests={
  1:{title:'El dedo del puerto',reward:'Cabo azafrán · desembarco permanente',steps:[
    hunt('M1',4,'Amarras liberadas','Iria · Cuatro candiles tensan los cabos. Sigue los aros dorados y derrota a cada escarabajo marcado.'),
    task('pier','Iria · Tira cuando yo tire. Hay algo blanco entre las raíces.','Tirar con Iria'),
    task('pier','Bajo el último nudo asoma una uña de piedra. Una muesca parte el borde. Iria se frota el mismo dedo.','Tocar la muesca'),
  ]},
  2:{title:'La cena que sobra',item:'reedRing',reward:'Anillo de junco · manivela del dique',steps:[
    task('table','Cala · Todas las noches pongo ocho platos. Todas las mañanas lavo nueve. ¿Cuántos cuencos quedan en la mesa?','Contar','bowls'),
    hunt('M2',3,'Varillas recuperadas','Sigue las gotas de sopa hasta el bosque. Recupera una varilla de cada mantis distinta.'),
    task('table','Cala encaja las tres varillas a contraluz. La sombra de la trama dibuja un noveno plato frente a Iria.','Montar el bastidor'),
  ]},
  3:{title:'Lo que se bebe el dique',item:'damBoots',reward:'Botas del dique · paso de la Costura',steps:[
    task('dam','Cala · El elefante conserva la marca de cada riada. Con la manivela podremos mover las compuertas.','Recibir el encargo'),
    hunt('M3',2,'Sapos apartados','Despeja el camino de los surcos. Vence a dos sapos distintos.'),
    puzzle('dam','Gira la manivela en el orden de los surcos del colmillo. Primero el corto, luego el largo y al final el reparado.',['Largo','Reparado','Corto'],[2,0,1]),
    guardian('J1','Calma a Koru. Provoca tres choques contra los contrafuertes o agota su vida.'),
    task('tracks','La corriente deja nueve pisadas en el barro. Una se apoya de lado, como si empujara un bote.','Recoger el molde'),
  ]},
  4:{title:'La pasajera del reflejo',reward:'Estrofa del vidrio · prisma de ala',steps:[
    task('bridge','Iria · En el estanque hay alguien que deja de moverse cuando yo me quedo quieta. Mira bajo la borda.','Escuchar a Iria'),
    hunt('M4',4,'Marcos despejados','Aparta cuatro polillas distintas de los marcos del santuario.'),
    task('pool','Orienta ambos espejos hacia las marcas fijas. La sombra indica la línea de la borda incluso bajo las nubes.','Girar','mirrors'),
    task('pool','La novena figura toca el agua con la palma. El vidrio canta dos notas, una grave y otra aguda.','Calcar la mano'),
  ]},
  5:{title:'El reverso de la vela',reward:'Estrofa del hilo · carrete carmesí',
    memory:'En el reverso de la vela, un brazo sostiene el remo desde fuera de la barca. Nilo señala una pluma bordada. «Al noroeste hay un islote que llaman del Viento. Desde su orilla sureste, hasta la piedra recuerda cómo se vuela».',steps:[
    task('shop','Nilo · Sira bordaba el viaje al revés. Necesito hilo de tres panteras para levantar la costura.','Ayudar a Nilo'),
    hunt('M5',3,'Ovillos recuperados','Busca los ovillos entre los líquenes de tres panteras distintas.'),
    puzzle('wing','Enhebra las plumas de la garza con la hebra roja, desde la más baja hasta la punta.',['Media','Punta','Baja'],[2,0,1]),
    task('shop','En el reverso de la vela, un brazo sostiene el remo desde fuera de la barca. El hilo repite dos pulsos, agudo y grave.','Girar el bordado de Sira'),
  ]},
  6:{title:'El lugar donde calla Úmbar',item:'channelGloves',reward:'Guantes de cauce · patrón de la pausa',steps:[
    task('doors','Iria · Sé cómo sigue. Me da miedo saberlo. Copia las dos estrofas y escucha el espacio que queda al final.','Unir las estrofas'),
    hunt('M6',2,'Ciervos vencidos','Sigue a dos ciervos del vaho hacia los surcos y véncelos.'),
    task('doors','Abre las tres puertas. Repite el vidrio y el hilo. Deja libre la última losa.','Pisar','doors'),
    guardian('J2','Calma a Eira en los canales. La cierva que lleva la cinta roja es la verdadera.'),
    task('rest','Sube por la escalera norte o vuela hasta el círculo entre las astas. En la pausa verás a Iria con el agua al cuello, empujando la barca.','Escuchar la pausa','focus'),
  ]},
  7:{title:'Los dioses prestaron el cincel',reward:'Lanzadera de Cala · raíz hueca hacia la playa',steps:[
    task('mosaic','Nilo · El desgaste del mosaico cuenta quién entregó el primer cincel. Los custodios guardan sus fragmentos.','Examinar los huecos'),
    hunt('M7',3,'Fragmentos recuperados','Recupera las tres piezas de custodios distintos, al sur de la escalinata.'),
    puzzle('mosaic','Ordena las piedras de la más gastada a la más nueva. El cincel debe aparecer al final.',['Surcos finos','Cincel intacto','Piedra pulida'],[2,0,1]),
    task('mosaic','Los dioses entregan los cinceles. Pisa los ocho cuencos y respeta la pausa del remo para bajar la urdimbre.','Pisar','pedals'),
  ]},
  8:{title:'La piel de los nombres',item:'seatAmulet',reward:'Amuleto del noveno asiento · acceso a la caldera',steps:[
    task('palm','Iria · Si vuelvo a ser ella, ¿quién se va a acordar de mí? Ayúdame a sacar los ocho nombres del telar.','Seguir la raíz'),
    hunt('M8',3,'Ninfas vencidas','En la galería del bosque, busca la sombra del abdomen. Vence a tres ninfas distintas.'),
    task('loom','Usa la lanzadera de Cala. Saca la hebra inferior y elige la huella con la misma forma de cuenco.','Extraer hebra','loom'),
    task('south','Cala recibe el tejido. Iria apoya el meñique en la piedra. La muesca encaja en su cicatriz. Desde la caldera llega una voz prestada.','Entregar el tejido a Cala'),
  ]},
  9:{title:'El noveno remo',reward:'Testigo del silencio · Última Barca · Carta de la Bahía de Seda',steps:[
    task('oar','Iria · Sárak está atada a la guadaña. Cuenta las ocho voces. Suelta el cobre cuando se apaguen todas.','Tocar el agua con el remo','ritual'),
    guardian('J3','Sárak vuela libre. Cruza el pórtico y derrota a Baphomet en el patio.'),
    task('table','Baphomet ha caído. Iria · Te guardé un sitio en la Casa de los Ocho. Esta noche, por fin, sé para quién era el noveno plato.','Sentarse con Iria','dinner'),
    task('table','Iria · Si vuelvo a la piedra, el río recordará el camino. Si les enseño a remar, tal vez también pueda ser pasajera. ¿Qué haremos mañana?',null,'choice'),
    task('table','La Mesa guarda tu decisión. Puedes terminar los encargos pendientes y volver al patio de Baphomet.',null,'won'),
  ]},
  ...tales,
};

export const footprints=['Luna','Hoja','Espiral','Sol','Gota','Ala','Flor','Ojo'];
export const threadOrder=[4,2,7,5,1,6,0,3];
export const doors=[[0,1],[1,0],[0,1,1,0,2]];
export const doorSite=i=>spot('Astas Huecas · puerta '+(i+1),offset(sites.T3,0,9.5+i*4.7),3.9);
export const pedalPosition=i=>offset(stations.mosaic,(i%3-1)*1.56,(Math.floor(i/3)-1)*1.56);
export const onPalm=p=>dist(p,PALM)<2.3&&Math.abs(p.y-PALM.y)<1;
export function palmRope(s,position){
  if(!finished(s,1))return null;
  if(onPalm(position))return {name:'Bajar por el cabo azafrán',to:stations.palm};
  if(dist(position,stations.palm)<3.5)return {name:'Trepar a la palma por el cabo azafrán',to:PALM};
  return null;
}
export function forestPassage(s,position){
  if(!finished(s,7))return null;
  if(dist(position,stations.mosaic)<7)return {name:'Bajar por la raíz a la playa',to:stations.palm};
  if(dist(position,stations.palm)<7)return {name:'Subir por la raíz a la cresta',to:stations.mosaic};
  return null;
}
const unique=(a,n)=>Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<n))]:[];
const lastStep=id=>quests[id].steps.length-(Number(id)===9?1:0);
export function readForestQuest(raw){
  const jobs={};
  for(const [id,q] of Object.entries(quests)){
    const v=raw?.jobs?.[id],last=lastStep(id);
    let step=Number.isInteger(v?.step)&&v.step>=0&&v.step<=last?v.step:0;
    // El paso 2 de las partidas anteriores ya guardaba la victoria sobre J3.
    if(id==='9'&&step===last&&!Object.hasOwn(endings,raw?.ending))step=2;
    const stage=q.steps[step];
    let parts=[];
    const d=stage?.kind==='doors'&&Number.isInteger(v?.door)&&v.door>=0&&v.door<3?v.door:0;
    const pattern=stage?.kind==='doors'?doors[d]:stage?.pattern;
    if(stage?.kind==='hunt'){
      const limit=id==='1'?4:FOREST_ENEMIES[stage.species].count;
      parts=unique(v?.parts,limit).slice(0,stage.count-1);
    }else if(stage?.kind==='mirrors'){
      parts=[0,1].map(i=>[0,1,2,3].includes(v?.parts?.[i])?v.parts[i]:0);
    }else if(stage?.kind==='pedals'){
      parts=unique(v?.parts,9).filter(i=>i!==4).slice(0,7);
    }else if(stage?.kind==='channels'){
      parts=unique(v?.parts,3).slice(0,2);
    }else if(pattern||stage?.kind==='loom'){
      const order=pattern??threadOrder;
      while(parts.length<order.length-1&&v?.parts?.[parts.length]===order[parts.length])
        parts.push(order[parts.length]);
    }
    jobs[id]={step,door:d,thread:stage?.kind==='loom'&&v?.thread===true,parts};
    if(id==='S2'&&step===1)jobs[id].wet=v?.wet===true;
    if(id==='S4'&&step===last)jobs[id].afterBattle=v?.afterBattle===true;
  }
  const s={jobs,branch:raw?.branch===5?5:4,tracked:null,lowTide:raw?.lowTide===true,
    ending:jobs[9].step===lastStep(9)?raw.ending:null,outfit:raw?.outfit!==false,h1:null};
  const count=raw?.h1?.count;
  if(finished(s,1)&&Number.isInteger(count)&&count>=0&&count<SIRA_STONES.length){
    const lifted=count===SIRA_STONES.length-1&&raw.h1.lifted===true;
    s.h1={count,lifted,badge:lifted&&raw.h1.badge===true};
  }
  // La estampa acredita el hallazgo aunque se guarde el tinte.
  s.h2=finished(s,5)&&raw?.h2?.stamp===true?{stamp:true,pearl:raw.h2.pearl!==false}:null;
  if(openTales(s).includes(raw?.tracked))s.tracked=raw.tracked;
  return s;
}
export const finished=(s,id)=>s.jobs[id].step===lastStep(id);
export const releasedSarak=s=>finished(s,8)&&s.jobs[9].step>=1;
export const defeatedBoss=s=>releasedSarak(s)&&s.jobs[9].step>=2;
export const openTales=s=>Object.keys(tales).filter(id=>finished(s,tales[id].after)&&!finished(s,id));
export const trackedQuest=s=>s.tracked??('Q'+available(s)[0]);
export function available(s){
  for(const id of [1,2,3])if(!finished(s,id))return [id];
  const pair=[s.branch,9-s.branch].filter(id=>!finished(s,id));
  if(pair.length)return pair;
  for(const id of [6,7,8])if(!finished(s,id))return [id];
  return [9];
}

function advance(job){
  job.step++;job.parts=[];job.door=0;job.thread=false;
}
export function needed(stage,job,e){
  return stage.kind==='hunt'&&e.species===stage.species&&e.index<FOREST_ENEMIES[stage.species].count&&
    (e.species!=='M1'||e.index<4)&&!job.parts.includes(e.index);
}
export function recordForestKill(s,e){
  for(const id of available(s)){
    const job=s.jobs[id],stage=quests[id].steps[job.step];
    if(needed(stage,job,e)){
      job.parts.push(e.index);
      if(job.parts.length>=stage.count)advance(job);
      return true;
    }
    if(stage.kind==='guardian'&&stage.species===(e.slot??e.species)){
      advance(job);return true;
    }
  }
  return false;
}

// Una liberación en caza libre sigue siendo válida al abrir las compuertas.
export function creditGuardian(s,released){
  const id=available(s)[0],job=s.jobs[id],step=quests[id].steps[job.step];
  if(step.kind!=='guardian'||!released.includes(step.species)||id===9)return false;
  advance(job);return true;
}

const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
export function canWaitForTide(s,p){
  return finished(s,1)&&(dist(p,stations.pier)<8||dist(p,stations.shop)<6||dist(p,stations.palm)<6);
}

// H1 se descubre por el paisaje. Nunca ocupa el objetivo seguido ni otorga XP.
export function followReflections(s,p){
  if(!s.lowTide||!finished(s,1))return false;
  if(!s.h1){
    if(!onPalm(p))return false;
    s.h1={count:0,lifted:false,badge:false};
    return true;
  }
  if(s.h1.count===SIRA_STONES.length-1||dist(p,SIRA_STONES[s.h1.count])>2.2)return false;
  s.h1.count++;
  return true;
}
export function stoneAction(s,p){
  if(!s.lowTide||s.h1?.count!==SIRA_STONES.length-1||s.h1.badge||dist(p,SIRA_STONES.at(-1))>3)return null;
  return s.h1.lifted?'take-badge':'lift-stone';
}
export function uncoverFootprints(s,p,action){
  if(!action||action!==stoneAction(s,p))return false;
  if(action==='lift-stone')s.h1.lifted=true;
  else s.h1.badge=true;
  return true;
}
export function collectWindPrint(s){
  if(!finished(s,5)||s.h2)return false;
  s.h2={stamp:true,pearl:true};
  return true;
}
export function wetLetter(s,p){
  const job=s.jobs.S2;
  if(job.step!==1||job.wet||p.y>.45||groundHeight(p.x,p.z)!==null)return false;
  job.wet=true;
  return true;
}
export function forestObjective(s,position,targets,aboard=false){
  const [main,branch]=available(s),id=s.tracked??main,other=s.tracked?null:branch;
  const job=s.jobs[id],quest=quests[id];
  let stage=quest.steps[job.step];
  if(id==='S2'&&job.wet)stage=dampLetter;
  if(id==='S4'&&job.step===2&&defeatedBoss(s))stage={...stage,text:taleAfterBattle};
  if(stage.kind==='ritual')stage={...stage,text:(finished(s,'S4')?
    'La Mesa apaga las lámparas como en el ensayo. ':'Cala reparte los ocho hilos entre los comensales. ')+stage.text};
  let point=stage.kind==='doors'?doorSite(job.door):stations[stage.place],prey=null;
  if(aboard&&stage.kind==='letter')point=buoy;
  if(stage.species){
    const name=FOREST_ENEMIES[stage.species].name;
    point={...forestCenter(stage.species),name};
    for(const e of targets.values()){
      if(e.hp<=0||!(needed(stage,job,e)||stage.kind==='guardian'&&e.slot===stage.species))continue;
      if(!prey||dist(position,e)<dist(position,prey))prey=e;
    }
    if(prey)point={x:prey.x,z:prey.z,name};
  }
  const distance=dist(position,point);
  const near=!!stage.place&&distance<=point.r&&(aboard?point===buoy&&position.y===0:
    Math.abs(position.y-(groundHeight(point.x,point.z)??0))<3);
  return {id,main,other,quest,stage,job,point,distance,near,key:[id,job.step,job.door,stage.kind].join('-')};
}

// El ritmo solo corre durante el juego. Recargar permite empezar la cuenta de nuevo.
export function ritualBeat(time,start){
  if(start===null)return null;
  const elapsed=Math.max(0,time-start);
  return elapsed>=11?null:Math.min(8,Math.floor(elapsed));
}
export function solve(s,view,value,{focus,beat}){
  const {id,stage,job}=view;
  const {kind,pattern}=stage;
  const p=job.parts;
  const retry=message=>({message});
  let complete=false;
  if(kind==='talk'||kind==='focus'||kind==='letter'||kind==='dinner'){
    if(value!=='act'||kind==='focus'&&!focus)return;
    complete=true;
  }else if(kind==='choice'){
    if(value==='rise'){job.step=2;return {};}
    if(!Object.hasOwn(endings,value)||s.ending)return;
    s.ending=value;
    complete=true;
  }else if(kind==='dry'){
    if(value!=='act')return;
    job.wet=false;
    return {message:'El pliego está seco. La tinta vuelve a brillar.'};
  }else if(kind==='channels'){
    if(!Number.isInteger(value)||value<0||value>2||p.includes(value))return;
    p.push(value);complete=p.length===3;
  }else if(kind==='wedges'||kind==='threads'){
    if(value!==pattern[p.length])return retry(kind==='wedges'?'Prueba con la cuña más baja que queda.':'Busca el mismo dibujo en el cuenco.');
    p.push(value);complete=p.length===pattern.length;
  }else if(kind==='bowls'){
    if(value!==8)return retry('Vuelve a contar los cuencos que ya están servidos.');
    complete=true;
  }else if(kind==='sequence'||kind==='doors'){
    const order=pattern??doors[job.door];
    if(order[p.length]!==value){
      job.parts=[];
      return retry(kind==='doors'?'Se borran las notas de esta puerta.':'El mecanismo vuelve al inicio. Prueba de nuevo.');
    }
    p.push(value);
    if(p.length===order.length){
      if(kind==='doors'&&job.door<2){
        job.door++;job.parts=[];
        return retry('Se abre otra puerta.');
      }
      complete=true;
    }
  }else if(kind==='mirrors'){
    if(value!==0&&value!==1)return;
    if(p.length!==2)job.parts=[0,0];
    job.parts[value]=(job.parts[value]+1)%4;
    complete=job.parts[0]===1&&job.parts[1]===3;
  }else if(kind==='pedals'){
    if(!Number.isInteger(value)||value<0||value>8||p.includes(value))return;
    if(value===4){job.parts=[];return retry('Ha sonado el remo. Vuelve a pisar solo los cuencos.');}
    p.push(value);complete=p.length===8;
  }else if(kind==='loom'){
    const next=threadOrder[p.length];
    if(value==='draw'&&!job.thread){job.thread=true;return {};}
    if(!job.thread)return;
    if(value!==next)return retry('La hebra no encaja. Conservas las anteriores.');
    job.thread=false;
    p.push(next);complete=p.length===8;
  }else if(kind==='ritual'){
    if(value==='play'&&beat===null)return {start:true};
    if(value!=='release'||beat===null)return;
    if(beat!==8)return {stop:true,message:'Aún vibraba una voz. Toca el agua para repetir.'};
    complete=true;
  }else return;
  if(!complete)return {};
  advance(job);
  if(finished(s,id)){
    if(id==='S4')job.afterBattle=defeatedBoss(s);
    s.tracked=null;
    return {reward:quests[id].xp??FOREST_REWARDS['Q'+id],item:quests[id].item};
  }
  return {message:kind==='ritual'?'La hebra se suelta. Sárak alza el vuelo.':null};
}
