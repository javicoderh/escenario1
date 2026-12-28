import {sites,forestPoint} from './forest-plan.js';

// Todos los encargos comparten el diario y el guardado de la ruta principal.
export const tales={
  S1:{after:2,title:'Bajo la mesa',xp:400,reward:'Tintura azafrán para el cabo',steps:[
    {place:'table',kind:'talk',button:'Mirar bajo la mesa',text:'Cala · Cojea desde que la trajimos del río. Hay una cuña en cada pata. ¿Me ayudas a nivelarla?'},
    {place:'table',kind:'wedges',labels:['Noroeste · 3 cm','Noreste · 1 cm','Suroeste · 4 cm','Sureste · 2 cm'],pattern:[1,3,0,2],
      text:'Encaja las cuatro cuñas de menor a mayor altura. Cada una levanta una esquina del tablero.'},
    {place:'table',kind:'talk',button:'Seguir la talla con el dedo',text:'Bajo el barniz hay una barca diminuta. «Iria, siete años». Cala sonríe. «Todavía no alcanzaba el remo. Se lo dibujé yo». La mesa queda firme.'},
  ]},
  S2:{after:3,title:'Una carta que flota',xp:500,reward:'Vela de garza',steps:[
    {place:'shop',kind:'talk',button:'Recibir el pliego seco',text:'Nilo · En la Aguja hay un buzón de piedra. Si el pliego toca el mar, vuelve a mi taller. Aquí puedo secarlo.'},
    {place:'needle',kind:'letter',button:'Depositar el pliego',text:'Lleva el pliego seco a la Aguja. Puedes volar, cruzar el bajío a pie en bajamar o entregarlo desde el velero junto a la boya del sur. Pulsa I para volver a bordo.'},
  ],memory:'El pliego llegó seco al buzón de la Aguja. Al recoger la vela descubriste una garza bordada entre las costuras.'},
  S3:{after:6,title:'Agua para un ojo',xp:600,reward:'Dos prismas de ala',steps:[
    {place:'tusk',kind:'talk',button:'Escuchar a Iria',text:'Iria · Antes de que hubiera un río, el elefante lloró la primera lluvia. Ahora tiene un ojo seco.'},
    {place:'tusk',kind:'channels',labels:['Quitar las hojas','Retirar el barro','Soltar la raíz'],text:'Despeja los tres surcos de la frente. Cada cauce abierto queda limpio al marcharte.'},
    {place:'tusk',kind:'talk',button:'Desviar el agua al ojo seco',text:'Los cauces ya rebosan. Gira la piedra sobre el colmillo roto para devolver el agua al ojo.'},
    {place:'tusk',kind:'focus',button:'Contemplar la primera lluvia',text:'Siéntate junto al colmillo en Mind Focus. En cada gota aparece un árbol donde antes solo había polvo.'},
  ]},
  S4:{after:8,title:'Los ocho de guardia',xp:700,reward:'Saludo con remo de Iria',steps:[
    {place:'table',kind:'talk',button:'Tomar los hilos de Cala',text:'Cala · Cada persona reconoce su cuenco por una señal. Mira la hebra y encuentra a quien le pertenece.'},
    {place:'table',kind:'threads',pattern:[6,1,3,0,7,5,2,4],text:'Reparte los ocho hilos entre los cuencos de la Mesa. Cada dibujo se usa una vez.'},
    {place:'table',kind:'talk',button:'Escuchar a la Mesa',text:'Los ocho practican a media voz. «Una luz por cada casa. Cuando calle la última, el agua será nuestra». Iria alza el remo en señal de saludo.'},
  ]},
};

export const dampLetter={place:'shop',kind:'dry',button:'Secar el pliego',text:'La tinta se ha corrido. Vuelve al taller de Nilo para secar el pliego antes de cruzar.'};
export const taleAfterBattle='Cala · Esa noche apagamos las lámparas una a una. Cuando la octava dejó de temblar, oímos las alas. Iria levanta el remo para saludar a la Mesa.';
export const endings={
  stay:{label:'Quedarse',promise:'Iria velará el paso desde la piedra por la noche. Al amanecer cada viajero le devolverá un recuerdo.',
    text:'Iria · Mañana cuéntame cómo nos conocimos.\nAl caer la noche, la Barquera abre los ojos. Un hilo nuevo rodea la muñeca de Iria.'},
  share:{label:'Repartir el remo',promise:'Los ocho aprenderán el cruce y se turnarán cada noche. Iria conservará su vida humana.',
    text:'Iria · Hoy me toca mirar por la ventana.\nDeja una moneda para pagar su primer viaje. Una higuera de hojas blancas brota al pie de la Barquera.'},
};
export const lastBoat={archer:'Arco de la orilla',necromancer:'Varita de los ausentes',shaman:'Bastón de los tres cauces',dragon:'Brazales de palada'};
export const epilogue='A contraluz, una costura sale de la vela y se hunde en el mar. Nilo marca el rumbo al Jardín de Bruma. Más allá, en la carta, asoma la Bahía de Seda.';
export const buoy={...forestPoint(139,-64),y:0,name:'Boya sur de la Aguja',r:12};
export const tusk={x:sites.A2.x-1.5,z:sites.A2.z+5.9};
