// La posición de cada claro y de su vestigio se mide desde el centro de la isla.
// El orden conserva los ocho identificadores del atlas y las partidas anteriores.
export const ALBA = [
  {id:'ruby',place:'Pradera del Despertar',x:1,z:53,radius:16,ground:'#94ac60',light:'#ff9a65',
    name:'Slime rubí',count:18,hp:82,damage:9,armor:2,resistance:0,xp:50,quota:10,
    title:'Un faro de día',clue:'El gran loto ya arde, pero el faro sigue pidiendo auxilio. Los rubíes de la playa repiten la llamada.',
    task:'Derrota slimes rubí',site:[20,46],action:'Leer la tabla del naufragio',
    memory:'«Soy Sira, farera del Alba. Hoy mi barco volvió al puerto. Lo vi hundirse hace nueve años.»'},
  {id:'wolf',place:'Bosque de Seda',x:42,z:39,radius:16,ground:'#396b59',light:'#b7a4ff',
    name:'Lobo de sombras',count:5,hp:320,damage:21,armor:5,resistance:2,xp:300,quota:5,
    title:'Huellas en la seda',clue:'Los lobos arrastran cabos de aquel barco. Todos los nudos miran hacia el sakura.',
    task:'Libera los cabos de los lobos',site:[-13,0],focus:true,action:'Escuchar al sakura',
    memory:'Bajo la corteza oyes a Sira contar siete campanadas. En el silencio de la octava, algo imita su voz desde el mar.'},
  {id:'wood',place:'Claro de las Luciérnagas',x:58,z:1,radius:16,ground:'#638249',light:'#e5ff75',
    name:'Gólem de madera',count:5,hp:760,damage:34,armor:9,resistance:3,xp:625,quota:4,
    title:'Madera de quilla',clue:'Las luciérnagas deletrean el nombre del barco en los pechos de los gólems. Entre las tablas falta una pieza.',
    task:'Recupera tablas de los gólems',site:[51,-21],action:'Armar la quilla',
    memory:'La madera guarda un dibujo. Una campana con ocho muescas y un badajo de ámbar, partido en dos.'},
  {id:'sand',place:'Terrazas de Ámbar',x:39,z:-43,radius:17,ground:'#c48b4d',light:'#ffbe54',
    name:'Dragón de arenisca',count:2,hp:2350,damage:58,armor:13,resistance:6,xp:1700,quota:2,
    title:'Dos mitades',clue:'Cada dragón custodia un trozo del badajo. Tras la tercera roca, salta para evitar la onda.',
    task:'Vence a los dos dragones',site:[18,-52],action:'Encajar el ámbar',
    memory:'Las mitades encajan sin dejar grieta. Al golpearlas juntas, el eco llega antes que el sonido.'},
  {id:'jade',place:'Jardín de Bruma',x:-5,z:-59,radius:18,ground:'#548e83',light:'#65ffe2',
    name:'Slime de jade',count:20,hp:720,damage:35,armor:5,resistance:14,xp:375,quota:12,
    title:'La marea al revés',clue:'Los jades saltan al ritmo del eco y llevan la bruma tierra adentro. Sepáralos o ataca en área.',
    task:'Disipa slimes de jade',site:[-27,-51],action:'Abrir el cuaderno de Sira',
    memory:'«Mi hija contestó desde la niebla. Habría salido a buscarla si no me hubiera tomado de la mano aquí, en la orilla.»'},
  {id:'obsidian',place:'Lomas del Viento',x:-48,z:-37,radius:16,ground:'#675772',light:'#d7a2ff',
    name:'Gólem de obsidiana',count:6,hp:2200,damage:55,armor:18,resistance:9,xp:900,quota:6,
    title:'La orden de romper',clue:'Los gólems afilan sus brazos en el cristal negro. En la roca se distingue la firma de la farera.',
    task:'Desarma gólems de obsidiana',site:[-54,-15],action:'Descifrar la orden',
    memory:'«Úmbar, rompe mi campana. Si la bruma aprende a tocarla, todos los barcos pondrán rumbo al arrecife.»'},
  {id:'lunar',place:'Santuario Lunar',x:-56,z:5,radius:18,ground:'#6a6498',light:'#a9cbff',
    name:'Dragón lunar',count:4,hp:4300,damage:82,armor:15,resistance:18,xp:1600,quota:4,
    title:'Los cuatro reflejos',clue:'Úmbar obedeció. La bruma le robó la silueta y dejó cuatro copias al pie del santuario.',
    task:'Rompe los reflejos lunares',site:[-13,0],focus:true,action:'Oír la última guardia',
    memory:'El sakura devuelve el recuerdo que le confió Sira. El verdadero Úmbar duerme entre sus raíces. Oyes raspar una guadaña contra la piedra del Mirador. La voz de Sira susurra «Baphomet».'},
  {id:'echo',place:'Mirador del Alba',x:-33,z:40,radius:14,ground:'#b08078',light:'#ffd483',
    name:'Baphomet',count:1,scale:2,hp:58400,damage:115,attackRate:5,respawnSeconds:10,armor:20,resistance:16,xp:33600,quota:1,
    memoryXp:8700,
    title:'La octava campanada',clue:'Baphomet alza la guadaña y te llama con tu propia voz. Cuando ardan las dos estrellas, sal del camino de la media luna.',
    task:'Vence a Baphomet',site:[-33,40],focus:true,action:'Decidir el destino de la campana',
    memory:'Al caer la guadaña, la bruma pierde sus voces. Puedes hacer sonar una alarma que aleje a los barcos o guardar silencio y guiarlos con las luces del sakura.'},
];

export const ALBA_ENDINGS = {
  bell:{label:'Tocar la alarma',color:'#ffbf63',text:'La octava campanada aparta una vela del arrecife. Desde el Jardín de Bruma, una boya responde con nueve golpes.'},
  blossom:{label:'Encender los pétalos',color:'#ff9ecd',text:'Los pétalos dibujan un canal seguro. En la primera vela que llega del Jardín de Bruma, Sira ha bordado una novena flor.'},
};

export const xpAtLevel=level=>100*(level-1)**2;
export const albaLevel=index=>1+3*index;
// Los siete primeros recuerdos completan tres niveles por tramo. El premio
// único del faro es independiente de la XP por cada baja de Baphomet.
export function chapterReward(index){
  const chapter=ALBA[index];
  if(chapter.memoryXp!==undefined)return chapter.memoryXp;
  return xpAtLevel(albaLevel(index+1))-xpAtLevel(albaLevel(index))-chapter.xp*chapter.quota;
}
export const ALBA_ENEMIES=Object.fromEntries(ALBA.map((entry,i)=>[entry.id,{...entry,level:albaLevel(i)}]));
