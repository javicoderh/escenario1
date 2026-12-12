import * as THREE from 'three';
import {articulacion as pivot} from '../../lib/construccion.mjs';
import {P, oro, jade, marfil, tinta} from './piezas.mjs';

function coleta(pelo,pieza){
  // Secciones perpendiculares a la curva para que el cabello pueda subir
  // desde la presilla antes de caer sobre la espalda.
  for(let i=-3;i<=3;i++) {
    const x=i*.026;
    const eje=new THREE.CatmullRomCurve3([
      [0,0,0],[x*.61,.056,.06],[x,.036,.168],[x*1.10,-.065,.248],
      [x,-.21,.278],[x*.76,-.339,.23],[x*.45,-.461+Math.abs(x),.145],
    ].map(a=>new THREE.Vector3(...a)));
    const g=new THREE.TubeGeometry(eje,22,1,9,false), pos=g.attributes.position;
    for(let k=0;k<pos.count;k++){
      const u=Math.floor(k/10)/22;
      const c=eje.getPointAt(u),r=(.28+.72*Math.sin(Math.PI*u)**.58)*(1-u**5);
      const w=.038*r+.001;
      pos.setXYZ(k,c.x+(pos.getX(k)-c.x)*w,c.y+(pos.getY(k)-c.y)*w*1.65,c.z+(pos.getZ(k)-c.z)*w*1.65);
    }
    g.computeVertexNormals();
    pieza(pelo,g,[0xdadbea,0xf7f5f6,0xe1e1ee,0xfaf8f8][Math.abs(i)]);
  }
}

function cabeza(rig,{perfil,ovalo,hilo,hoja,pieza}) {
  const h=rig.Head;
  perfil(h,'Cráneo',[
    [-31,5,7,297,30,297,33],[-28,12,14,297,33,296,35],[-22,17,19,297,38,296,38],
    [-14,19.1,21,297,46,1195,42,0,0,15],[-10,19.5,22,297,50,1195,42,0,0,15],
    [-6,19,21,297,54,1195,42,0,0,15],[-1,18.5,21,297,59,1195,43,0,0,15],
    [5,18,21,297,65,1195,44,0,-1],[11,16,17,297,71,1195,45,0,-3],
    [17,9,11,297,77,299,589,0,-4],
  ]);
  perfil(h,'Nariz',[
    [-12,2,2,297,48,298,48,0,-20],[-3,4,4,297,57,298,57,0,-22],
    [1,6,4,297,61,298,61,0,-23],[3,4,2,297,63,298,63,0,-22],
  ]);
  perfil(h,'Barba blanca',[
    [7,12,8,297,68,297,70,0,-15],[11,18,12,297,71,297,72,0,-15],
    [20,20,14,297,80,297,81,0,-16],[29,16,12,297,89,297,89,0,-20],
    [38,8,7,297,98,297,98,0,-23],[45,1,1,297,104,297,103,0,-26],
  ]);
  ovalo(h,oro,0,-.194,-.111,.013,.017,.013);
  for(const s of [-1,1]){
    hoja(h,0xa89a52,[[.056,.032],[.13,.056],[.109,.005],[.075,-.038],[.06,-.016]].map(([x,y])=>[x*s,y]),0,.034,false,x=>-.28*Math.abs(x)+.026);
    hoja(h,0x61502a,[[.068,.014],[.115,.043],[.091,0],[.075,-.013]].map(([x,y])=>[x*s,y]),-.027,.009);
    pieza(h,new THREE.TorusGeometry(.017,.004,6,16).translate(.094*s,-.033,-.019),oro);
    // Ceja en relieve, colmillo curvo y mechones de bigote.
    hoja(h,marfil,[[.009,.046],[.015,.056],[.056,.071],[.069,.055],[.054,.06]].map(([x,y])=>[s*x,y]),-.098,.013,false,x=>Math.abs(x)*.24);
    hilo(h,marfil,.009,[[0,-.028,-.107],[.033*s,-.032,-.112],[.067*s,-.045,-.093]]);
    pieza(h,new THREE.ConeGeometry(.013,.057,9).rotateZ(-.25*s).rotateX(-.22).translate(s*.064,-.017,-.094),marfil);
    for(let i=0;i<3;i++) {
      const x=s*(.079-i*.015);
      hoja(h,i%2?0xd7d4c9:0xf6f0dc,[[x,-.051],[x+s*.009,-.095],[x*.62,-.152-i*.01],[x-s*.01,-.092]],-.09-i*.011,.009);
    }
  }
  const pelo=pivot(h,'Coleta',0,.118,.045);
  ovalo(pelo,oro,0,0,0,.037,.035,.037);
  coleta(pelo,pieza);
}

function tatuajes(p,s,{hilo,hoja}) {
  const negro=0x192e2b;
  // Las bandas siguen el contorno de los deltoides, incluso al girar el brazo.
  const curva=(y,r)=>Array.from({length:19},(_,i)=>{
    const a=i*Math.PI/9;
    return [s*r*Math.sin(a),y+.008*Math.cos(2*a),-r*Math.cos(a)];
  });
  hilo(p,negro,.012,curva(-.157,.083));
  hilo(p,negro,.005,curva(-.184,.081));
  const piel=(x,y)=>-Math.sqrt(Math.max(.0001,(.100+y*.058)**2-x*x))-.005;
  for(const signo of [-1,1]) {
    hoja(p,negro,[[0,.046],[.047,.023],[.082,-.04],[.065,-.092],[.056,-.034],[.036,-.006],[.025,-.085],[0,-.138],[.013,-.048]]
      .map(([x,y])=>[x*signo,y]),0,.006,false,piel);
    hilo(p,negro,.008,[[.053,-.01],[.046,-.081],[.023,-.116],[.043,-.094],[.058,-.101],[.057,-.127]].map(([x,y])=>[x*signo,y,piel(x,y)]));
  }
  hoja(p,0x215546,[[0,.021],[.012,-.025],[0,-.065],[-.012,-.025]],-.107,.005);
}

export function crearCuerpo(grupo,t) {
  const {perfil,hilo,ovalo,hoja}=t;
  const rig={};
  function joint(parent,name,x,y,z=0){return rig[name]=pivot(parent,name,x,y,z);}
  const hips=joint(grupo,'Hips',0,1), spine=joint(hips,'Spine',0,47/P), chest=joint(spine,'Chest',0,77/P);
  joint(chest,'Head',0,63/P,-.03);
  perfil(chest,'Torso',[
    [-50,14,15,298,74,300,580],[-42,19,20,298,81,300,586],[-34,31,24,299,89,300,594],
    [-25,47,28,299,98,300,603],[-12,53,34,300,111,300,615],[0,53,35,300,123,300,627],
    [8,50,33,300,131,300,636],[15,46,28,300,138,300,644],[27,43,26,300,150,300,655],
    [42,35,25,300,165,300,669],[56,34,25,300,179,300,684],[73,36,26,300,196,300,700],
    [86,35,26,300,205,300,708],
  ]);
  // Rombo central y dos ganchos simétricos sobre los omóplatos.
  for(const s of [-1,1]) {
    for(const back of [false,true]){
      const puntos=back?[[.012,-.122],[.077,-.026],[.137,-.012],[.162,.027],[.128,.055],[.077,.039],[.085,.018],[.106,.016]]:
        [[.045,.101],[.105,.06],[.164,.068],[.187,.032],[.155,.002],[.128,.019],[.143,.036]];
      if(s<0&&!back) continue;
      hilo(chest,0x21362e,.009,puntos.map(([x,y])=>{
        const r=.149-.32*Math.abs(y);
        return [x*s,y,(back?1:-1)*(Math.sqrt(Math.max(.0004,1-(x/.215)**2))*r+.012)];
      }));
    }
  }
  cabeza(rig,t);
  perfil(hips,'Faja y pantalón',[
    [-68,37,28,300,179,300,685],[-56,41,30,300,191,300,696],
    [-41,45,31,300,206,300,710],[-30,49,35,300,217,300,722],
    [-12,48,36,300,235,300,741],[12,43,33,300,259,300,764],[26,32,24,300,273,300,778],
  ]);
  ovalo(hips,oro,0,.19,-.134,.048,.057,.022);
  ovalo(hips,jade,0,.19,-.154,.031,.039,.014);
  for(const s of [-1,1]){
    const side=s>0?'R':'L';
    const arm=joint(chest,'UpperArm'+side,s*.219,.025);
    const px=d=>300-s*d, bx=d=>300+s*d;
    perfil(arm,'Deltoides y bíceps '+side,[
      [-23,6,9,px(50),100,bx(50),609],[-18,15,17,px(51),105,bx(52),614,0,0,10],
      [-8,22,23,px(52),113,bx(53),623,0,0,14],[6,23,23,px(55),123,bx(55),633,0,0,14],
      [22,19,19,px(61),136,bx(61),642],[37,19,20,px(69),147,bx(69),652],
      [48,18,18,px(75),156,bx(76),665,0,0,12],[60,14,15,px(81),165,bx(81),671,0,0,10],[72,13,14,px(85),173,bx(85),678],
    ]);
    tatuajes(arm,s,t);
    const fore=joint(arm,'Forearm'+side,0,-.279);
    perfil(fore,'Brazal '+side,[
      [-12,12,13,px(81),164,bx(81),671],[0,16,16,px(86),172,bx(86),678],
      [9,19,19,px(90),181,bx(90),686],[21,18,18,px(96),191,bx(96),695],
      [32,15,15,px(103),201,bx(103),706],[47,11,11,px(113),214,bx(113),719],
      [57,12,12,px(117),221,bx(117),726],[64,10,10,px(119),226,bx(119),732],
    ]);
    ovalo(fore,oro,0,-.123,-.066,.032,.045,.012);
    ovalo(fore,jade,0,-.123,-.074,.024,.036,.012);
    const hand=joint(fore,'Hand'+side,0,-.31);
    ovalo(hand,0xb1a255,0,0,0,.058,.077,.055);
    for(let i=0;i<4;i++) ovalo(hand,0xc6b669,0,-.048+i*.031,-.034,.057,.014,.031);
    ovalo(hand,0xb7a35d,-s*.044,.006,-.033,.022,.046,.03);
    const thigh=joint(hips,'Thigh'+side,s*.135,0);
    perfil(thigh,'Bombacho '+side,[
      [-24,25,31,px(26),235,bx(26),741],[2,32,35,px(31),260,bx(31),767],
      [32,34,36,px(37),290,bx(37),795],[61,34,34,px(41),326,bx(41),832],
      [78,32,33,px(44),349,bx(44),855],[94,34,35,px(47),362,bx(47),869],
      [114,29,31,px(47),378,bx(47),884],[123,21,21,px(48),385,bx(48),891],
    ]);
    const shin=joint(thigh,'Shin'+side,0,-.404);
    perfil(shin,'Greba '+side,[
      [-5,22,22,px(47),367,bx(47),872],[16,25,24,px(49),381,bx(49),888,0,0,18],
      [28,22,21,px(51),391,bx(51),905,0,0,13],[40,20,20,px(52),399,bx(52),912,0,0,13],
      [48,17,18,px(53),407,bx(53),912],[82,11,13,px(54),435,bx(54),941],
      [91,13,14,px(54),441,bx(54),947],[109,11,12,px(55),454,bx(55),960],
    ]);
    const foot=joint(shin,'Foot'+side,0,-.424);
    perfil(foot,'Sandalia '+side,[
      [-6,10,11,px(54),444,bx(54),950],[7,14,17,px(55),456,bx(55),962,0,-3],
      [16,16,26,px(57),464,bx(55),969,0,-10,11],[24,19,33,px(59),472,bx(56),978,0,-16,13],
      [30,20,35,px(60),478,bx(56),984,0,-17,14],[36,21,36,px(60),482,bx(56),990,0,-17,15],
      [39,20,34,px(60),485,bx(56),993,0,-17,15],
    ]);
    const skirt=joint(hips,'Skirt'+side,s*.126,.154);
    const faldon=[
      [-.066,.014],[.071,-.028],[.199,-.448],[.152,-.401],[-.004,-.59],[-.037,-.29],
    ].map(([x,y])=>[x*s,y]);
    for(const face of [-1,1]){
      const panel=face===-1?'Frente':'Dorso';
      const geo=new THREE.Shape(faldon.map(([x,y])=>new THREE.Vector2(x,y)));
      const tela=new THREE.ExtrudeGeometry(geo,{depth:.012,bevelEnabled:false});
      const pos=tela.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),d=x*s;
        const z=face*(.161-.29*d+.015*Math.sin(-y*6));
        pos.setZ(i,z+pos.getZ(i));
        tela.attributes.uv.setXY(i,(300+face*s*(30+d*221))/1536,1-((face<0?211:717)-y*233)/1024);
      }
      tela.computeVertexNormals();
      const mesh=new THREE.Mesh(tela,hips.getObjectByName('Faja y pantalón').material);
      mesh.name=panel+' de seda '+side;skirt.add(mesh);
      hilo(skirt,oro,.006,faldon.map(([x,y])=>[x,y,face*(.162-.29*x*s+.015*Math.sin(-y*6))+.006]));
    }
    if(s<0) for(let i=0;i<3;i++){
      const x=-.071-.026*i;
      ovalo(skirt,jade,x,-.03-i*.015,-.104,.021,.026,.026);
      hoja(skirt,marfil,[[x,-.048],[x+.022,-.10],[x-.06,-.239-i*.021],[x-.022,-.125]],-.123,.012);
    }
  }
  return rig;
}
