import {ataques as ataquesBronce,ritmoAtaque as ritmoBronce} from '../Fabrica de modelos/modelos/bronce/acciones.mjs';
import {RESPAWN_SECONDS} from './hunt-time.js';
// La posición de cada claro y de su vestigio se mide desde el centro de la isla.
// El orden conserva los ocho identificadores del atlas y las partidas anteriores.
export const ALBA = [
  {id:'ruby',place:'Pradera del Despertar',x:1,z:53,radius:16,ground:'#94ac60',light:'#ff9a65',
    name:'Slime rubí',count:18,level:1,hp:82,damage:9,armor:2,resistance:0,xp:24,memoryXp:120,quota:10,
    title:'Un faro de día',clue:'El faro da ocho destellos a pleno sol. Los slimes de la playa contestan con un noveno.',
    task:'Derrota slimes rubí',site:[20,46],action:'Leer la tabla del naufragio',
    memory:'«Soy Sira, farera del Alba. Hoy mi barco volvió al puerto. Lo vi hundirse hace nueve años.»'},
  {id:'wolf',place:'Bosque de Seda',x:42,z:39,radius:16,ground:'#396b59',light:'#b7a4ff',
    name:'Lobo de sombras',count:5,level:3,hp:245,damage:16,armor:4,resistance:1,xp:65,memoryXp:220,quota:5,
    title:'Huellas en la seda',clue:'Los lobos arrastran cabos de aquel barco. Todos los nudos miran hacia el sakura.',
    task:'Libera los cabos de los lobos',site:[-13,0],focus:true,action:'Escuchar al sakura',
    memory:'Bajo la corteza oyes a Sira contar siete campanadas. En el silencio de la octava, algo imita su voz desde el mar.'},
  {id:'wood',place:'Claro de las Luciérnagas',x:58,z:1,radius:16,ground:'#638249',light:'#e5ff75',
    name:'Gólem de madera',count:5,level:4,hp:420,damage:22,armor:7,resistance:3,xp:120,memoryXp:300,quota:4,
    title:'Madera de quilla',clue:'Las luciérnagas deletrean el nombre del barco en los pechos de los gólems. Entre las tablas falta una pieza.',
    task:'Recupera tablas de los gólems',site:[51,-21],action:'Armar la quilla',
    memory:'La madera guarda un dibujo. Una campana con ocho muescas y un badajo de ámbar, partido en dos.'},
  {id:'sand',place:'Terrazas de Ámbar',x:39,z:-43,radius:17,ground:'#c48b4d',light:'#ffbe54',
    name:'Dragón de arenisca',count:2,level:5,hp:880,damage:34,armor:9,resistance:4,xp:280,memoryXp:350,quota:2,
    title:'Dos mitades',clue:'Cada dragón custodia un trozo del badajo. Tras la tercera roca, salta para evitar la onda.',
    task:'Vence a los dos dragones',site:[18,-52],action:'Encajar el ámbar',
    memory:'Las mitades encajan sin dejar grieta. Al golpearlas juntas, el eco llega antes que el sonido.'},
  {id:'jade',place:'Jardín de Bruma',x:-5,z:-59,radius:18,ground:'#548e83',light:'#65ffe2',
    name:'Slime de jade',count:20,level:7,hp:340,damage:20,armor:4,resistance:7,xp:50,memoryXp:400,quota:12,
    title:'La marea al revés',clue:'Los jades saltan al ritmo del eco y llevan la bruma tierra adentro. Sepáralos o ataca en área.',
    task:'Disipa slimes de jade',site:[-27,-51],action:'Abrir el cuaderno de Sira',
    memory:'«Mi hija contestó desde la niebla. Habría salido a buscarla si no me hubiera tomado de la mano aquí, en la orilla.»'},
  {id:'obsidian',place:'Lomas del Viento',x:-48,z:-37,radius:16,ground:'#675772',light:'#d7a2ff',
    name:'Gólem de obsidiana',count:6,level:8,hp:970,damage:34,armor:11,resistance:6,xp:155,memoryXp:475,quota:6,
    title:'La orden de romper',clue:'Los gólems afilan sus brazos en el cristal negro. En la roca se distingue la firma de la farera.',
    task:'Desarma gólems de obsidiana',site:[-54,-15],action:'Descifrar la orden',
    memory:'«Úmbar, rompe mi campana. Si la bruma aprende a tocarla, todos los barcos pondrán rumbo al arrecife.»'},
  {id:'lunar',place:'Santuario Lunar',x:-56,z:5,radius:18,ground:'#6a6498',light:'#a9cbff',
    name:'Dragón lunar',count:4,level:10,hp:1650,damage:46,armor:12,resistance:9,xp:315,memoryXp:520,quota:4,
    title:'Los cuatro reflejos',clue:'Úmbar obedeció. La bruma le robó la silueta y dejó cuatro copias al pie del santuario.',
    task:'Rompe los reflejos lunares',site:[-13,0],focus:true,action:'Oír la última guardia',
    memory:'El sakura devuelve el recuerdo que le confió Sira. El verdadero Úmbar duerme entre sus raíces. En el Mirador, una pinza golpea el bronce. Sira susurra «Esa campana no debería sonar».'},
  {id:'bronce',place:'Mirador del Alba',x:-33,z:40,radius:14,ground:'#b08078',light:'#ffd483',
    name:'Bronce, el cangrejo campanero',count:1,level:12,scale:1,hp:25200,damage:ataquesBronce.pinza.dano,interval:2.1/ritmoBronce,
    mass:520,walk:.9,run:3.5,alert:10,leash:14,respawnSeconds:RESPAWN_SECONDS,
    armor:12,resistance:8,xp:1800,quota:1,memoryXp:500,
    title:'La octava campanada',clue:'Una estrella grabada en la campana obliga a Bronce a golpearla. Esquiva hacia la pinza pequeña. Tras dos barridos, lleva su carga contra un poste. Salta la espuma o cruza por la abertura.',
    task:'Libera a Bronce en el Mirador',site:[-33,40],focus:true,action:'Decidir el destino de la campana',
    memory:'Bronce se aleja libre. Entre los fragmentos de la campana descubres una placa con una guadaña y una estrella. En el silencio, Sira pregunta «¿Tocamos la alarma o encendemos los pétalos?».'},
];

export const ALBA_ENDINGS = {
  bell:{label:'Tocar la alarma',color:'#ffbf63',text:'La octava campanada aparta una vela del arrecife. Desde el Jardín de Bruma, una boya responde con nueve golpes.'},
  blossom:{label:'Encender los pétalos',color:'#ff9ecd',text:'Los pétalos dibujan un canal seguro. En la primera vela que llega del Jardín de Bruma, Sira ha bordado una novena flor.'},
};

export const xpAtLevel=level=>100*(level-1)**2;
export const albaLevel=index=>ALBA[index]?.level;
export const chapterReward=index=>ALBA[index].memoryXp;
export const ALBA_ENEMIES=Object.fromEntries(ALBA.map(entry=>[entry.id,entry]));
