import * as THREE from 'three';
import {articulacion} from '../../lib/construccion.mjs';
import {dibujarCara, cicatrizX} from '../guardian-espectral/mirada.mjs';
import {forma,piel,medio,luz,sombra,linea} from './brazos.mjs';
import {oro,marfil} from './piezas.mjs';

const blanco=0xfff6ee, plata=0xd7d0d6;
const superficie=(x,y)=>-.005-.092*Math.sqrt(Math.max(.02,1-(x/.091)**2 - Math.max(0,y-.051)**2/.012));

function mirada(h){
  const p=dibujarCara(superficie);
  for(const s of [-1,1]){
    // Órbita profunda, pliegue bajo el ojo y arruga del entrecejo.
    p.trazo(sombra,.002,.014,[s*.009,.031],[s*.078,.047]);
    p.trazo(sombra,.002,.0027,[s*.028,.024],[s*.059,.011]);
    p.trazo(sombra,.003,.002,[s*.003,.037],[s*.019,.075]);
    p.trazo(luz,.004,.0023,[s*.009,.05],[s*.03,.079]);
    p.trazo(luz,.003,.0045,[s*.049,.012],[s*.077,.028]);
  }
  cicatrizX(p,-.043,.025,.034,.065,.005,.0008);
  for(const s of [-1,1]){
    const y=s<0?.033:.034;
    for(const [a,b,c,h] of [[.029,.0108,linea,.008],[.023,.007,0xffefd5,.009]]){
      p.franja(c,h,18,t=>{
        const x=.04+a*(2*t-1),base=y+.225*(x-.04);
        const r=b*Math.pow(Math.sin(Math.PI*t),.68);
        return [s*x,base-r,s*x,base+r*.76];
      });
    }
    p.disco(linea,.010,s*.038,y,.009,.008);
    p.disco(0xffb51f,.0107,s*.038,y,.0076,.0068);
    p.disco(0x382132,.0114,s*.038,y,.003,.0061);
    p.disco(0xfffee8,.012,s*.038-.003,y+.0021,.00175,.00175);
    p.franja(linea,.013,15,t=>{
      const x=.011+.061*t,base=y+.22*(x-.04)+.004;
      return [s*x,base,s*x,base+.006*Math.sin(Math.PI*t)+.0004];
    });
    p.trazo(linea,.004,.0014,[s*.052,.020],[s*.073,.009]);
  }
  p.malla(h,'Mirada ámbar · cicatriz X');
}

export function cabeza(rig,t){
  const h=rig.Head;
  forma(t,h,piel,[[-76,40,54,0,-9],[-56,65,74,0,-7],[-27,76,81,0,-6],
    [0,84,89,0,-5],[17,90,92,0,-5],[40,90,92,0,-5],[58,91,94,0,-3],
    [83,85,88],[111,69,76],[130,45,54],[139,19,27]],18);
  mirada(h);
  // Puente, aletas y tabique achatado.
  forma(t,h,piel,[[-16,9,10,0,-104],[-9,22,17,0,-108],[-2,24,21,0,-108],
    [7,16,20,0,-106],[26,11,12,0,-96],[46,7,6,0,-91]],9);
  t.hilo(h,linea,.0025,[[-.053,-.046,-.104],[0,-.039,-.122],[.053,-.046,-.104]]);
  t.hilo(h,medio,.005,[[-.038,-.054,-.107],[0,-.049,-.119],[.038,-.054,-.107]]);
  // El centro de la barba utiliza el primer plano de la nueva lámina.
  t.perfil(h,'Barba blanca',[
    [10,9,7,1261,258,1262,271,0,-18,36],[14,16,11,1261,277,1261,274,0,-16,60],
    [20,21,14,1261,303,1261,302,0,-15,74],[28,18,14,1261,339,1261,333,0,-16,65],
    [34,13,11,1261,364,1261,361,0,-19,46],[40,5,6,1261,383,1261,382,0,-22,15]
  ]);
  for(const s of [-1,1]){
    const puntos=pts=>pts.map(([x,y])=>[s*x/1000,y/1000]);
    const placa=(c,pts,z,d=.004,fn=()=>0)=>t.hoja(h,c,puntos(pts),z,d,false,fn);
    // Cartílago, reborde y dos pendientes.
    placa(linea,[[62,25],[136,61],[108,-10],[79,-30],[62,-6]],0,.025);
    placa(piel,[[65,24],[130,55],[105,-8],[80,-25],[66,-6]],-.011,.021);
    placa(sombra,[[74,14],[121,45],[99,-3],[83,-13],[92,0]],-.024,.007);
    placa(luz,[[75,20],[124,48],[87,18],[80,-4]],-.029);
    for(let i=0;i<2;i++) t.pieza(h,new THREE.TorusGeometry(.014-.002*i,.0036,6,17)
      .rotateY(.36*s).translate(s*(.097+.009*i),-.02+.004*i,-.024),oro);
    // El bisel oscuro sigue la ceja, con puntas independientes hacia la sien.
    placa(linea,[[8,36],[15,51],[53,65],[79,73],[66,61],[84,63],[68,48],[21,36]],-.016,.006,superficie);
    placa(blanco,[[10,40],[21,57],[22,52],[51,70],[46,62],[72,70],[59,59],[79,61],[61,51],[35,46]],-.022,.005,superficie);
    placa(plata,[[14,40],[47,55],[38,48],[62,55],[35,44]],-.026,.002,superficie);
    if(s<0) placa(0x933e3c,[[29,56],[35,60],[42,42],[36,40]],-.031,.002,superficie);
    t.ovalo(h,linea,.013*s,-.006,-.124,.006,.003,.003);
    // Bigote peinado hacia los lados, patillas y mechones que rompen el perfil.
    placa(linea,[[0,-17],[16,-12],[48,-27],[61,-54],[24,-40],[0,-37]],-.119,.014);
    placa(blanco,[[0,-15],[15,-12],[43,-25],[57,-49],[33,-35],[39,-42],[17,-34],[0,-36]],-.127,.009);
    placa(plata,[[0,-17],[8,-29],[33,-37],[14,-34],[6,-23]],-.134);
    for(let i=0;i<3;i++){
      const x=76-i*12;
      placa(i===1?plata:blanco,[[x-7,-24-i*18],[x+12,-77-i*15],[x+2,-71-i*15],
        [x+4,-107-i*13],[x-23,-137-i*12],[x-15,-76-i*11]],-.066-i*.013,.014);
    }
    // Colmillos curvos con punta hacia dentro y raíz de marfil.
    forma(t,h,marfil,[[-56,10,8,50*s,-117],[-49,12,11,52*s,-123],
      [-34,9,9,55*s,-130],[-16,5,6,54*s,-133],[-3,1,1,50*s,-133]],7);
  }
  for(const y of [-.168,-.181]){
    t.pieza(h,new THREE.CylinderGeometry(.021,.020,.012,16).translate(0,y,-.095),oro);
  }
  forma(t,h,blanco,[[-260,1,1,2,-117],[-234,18,15,0,-113],[-212,24,20,0,-103],
    [-196,18,17,0,-98],[-186,11,12,0,-95]],8);
  const pelo=articulacion(h,'Coleta',0,.129,.045);
  t.ovalo(pelo,oro,0,0,0,.042,.042,.044);
  return pelo;
}
