import * as THREE from 'three';
import {articulacion} from '../../lib/construccion.mjs';
import {oro,jade,P} from './piezas.mjs';
import {linea,forma} from './brazos.mjs';

export function cintura(t,hips){
  const faja=t.perfil(hips,'Faja y pantalón',[
    [-31,39,30,232,218,245,718,0,0,28],[-23,47,33,239,228,238,730,0,0,45],
    [-12,54,37,239,239,238,743,0,0,49],[2,57,38,237,252,238,757,0,0,53],
    [15,57,38,219,268,258,776,0,0,24],[35,53,36,208,289,271,795,0,0,28],
    [58,41,29,206,308,275,819,0,0,30],[71,23,21,207,330,279,838,0,0,14],
  ]);
  for(const [i,c] of [0x531e35,0x9b3842,0x722234].entries()){
    const arco=[];
    for(let j=0;j<=32;j++){
      const a=2*Math.PI*j/32;
      arco.push([(.19+.012*i)*Math.sin(a),.101-.033*i-.038*Math.sin(a)-.013*Math.cos(2*a+i),
        -(.136+.009*i)*Math.cos(a)]);
    }
    t.hilo(hips,c,.022,arco);
  }
  const curva=u=>[-.202*Math.sin(u),-.04+.116*(u+.18)**2,-.171*Math.cos(u)-.008];
  t.hilo(hips,oro,.004,Array.from({length:19},(_,i)=>curva(-1.15+i*.104)));
  for(let i=0;i<9;i++){
    const [x,y,z]=curva(-.93+i*.19);
    t.pieza(hips,new THREE.OctahedronGeometry(.015).scale(.86,i%2?2.05:1.28,.66).translate(x,y-.021,z),i%2?oro:0xffdf75);
  }
  t.ovalo(hips,linea,-.139,.079,-.139,.058,.061,.032);
  t.ovalo(hips,oro,-.139,.079,-.15,.052,.056,.031);
  t.ovalo(hips,0x084c53,-.139,.079,-.165,.038,.043,.029);
  t.ovalo(hips,jade,-.139,.079,-.18,.03,.036,.018);
  return faja.material;
}

// Los pliegues varían también en profundidad. Comparten la rodilla, de modo
// que la parte recogida bajo ella acompaña a la tibia al dar un paso.
function pliegues(malla,s,origen){
  const {position:p}=malla.geometry.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i), y=p.getY(i)-origen;
    const u=THREE.MathUtils.clamp((-y+.012)/.61,0,1);
    const a=Math.atan2(x*s,z);
    const onda=Math.sin(a*7+u*3)+.55*Math.sin(a*12-u*5);
    const caida=Math.sin(Math.PI*u)**.65;
    const r=1+.071*caida*onda;
    p.setXYZ(i,x*r,p.getY(i)-.017*caida*(Math.cos(a*4+u*4)+.55*onda),z*r);
  }
  malla.geometry.computeVertexNormals();
}

function seda(t,skirt,material){
  // Bordado de la cadera izquierda, con el reverso pintado en la vista dorsal.
  for(const cara of [-1,1]){
    const borde=[[270,233],[293,241],[305,263],[319,302],[311,313],[320,349],
      [302,366],[292,339],[279,382],[268,351],[257,315],[263,270]];
    const puntos=borde.map(([x,y])=>new THREE.Vector2(-(x-270)/P,(233-y)/P));
    const g=new THREE.ExtrudeGeometry(new THREE.Shape(puntos),{depth:.008,bevelEnabled:false});
    const {position:p,uv}=g.attributes;
    const curva=(x,y)=>cara*(.152+.26*x+.022*Math.sin(-y*10)-.04*y);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i);
      p.setZ(i,curva(x,y)+p.getZ(i));
      uv.setXY(i,(cara<0?270-x*P:208+x*P)/1536,1-((cara<0?233:742)-y*P)/1024);
    }
    g.computeVertexNormals();
    const panel=new THREE.Mesh(g,material);
    panel.name=cara<0?'Frente de seda L':'Dorso de seda L';
    skirt.add(panel);
    t.hilo(skirt,oro,.004,puntos.map(({x,y})=>[x,y,curva(x,y)+.004]));
  }
}

export function piernas(rig,t,id,s,material){
  const joint=(p,n,x,y)=>rig[n+id]=articulacion(p,n+id,x,y,0);
  const thigh=joint(rig.Hips,'Thigh',s*.135,0);
  const shin=joint(thigh,'Shin',0,-.404);
  const foot=joint(shin,'Foot',0,-.424);
  const skirt=joint(rig.Hips,'Skirt',s*.126,.072);
  if(id==='L') seda(t,skirt,material);
  const bombacho=t.perfil(thigh,'Bombacho '+id,[
    [-4,23,29,209,257,267,764,0,0,20],[16,32,34,209,272,268,778,0,0,25],
    [37,37,39,204,290,271,797,s*3,0,31],[56,43,45,197,309,280,817,s*6,0,38],
    [68,45,46,195,320,281,827,s*7,0,39],[81,41,41,197,333,281,840,s*6,0,37],
    [96,40,42,194,346,285,851,s*5,0,37],[112,36,38,193,360,286,865,s*4,0,34],
    [120,26,29,192,370,287,875,s*2,0,23],
  ]);
  pliegues(bombacho,s,0);
  const bajo=t.perfil(shin,'Pliegues de pantorrilla '+id,[
    [-17,27,31,197,332,282,841,0,0,26],[-4,39,41,196,343,281,849,3*s,0,34],
    [12,44,45,192,359,286,866,5*s,0,40],[23,41,41,192,369,287,877,3*s,0,37],
    [33,36,37,190,380,288,887,0,0,32],[41,31,33,191,389,288,893,0,0,26],
    [51,23,24,190,395,288,900,0,0,19],
  ]);
  pliegues(bajo,s,.404);
  t.perfil(shin,'Greba '+id,[
    [43,23,22,189,393,290,901,0,0,15],[50,22,22,189,400,290,908,0,0,16],
    [57,20,20,189,406,290,913,0,0,15],[80,12,14,189,429,292,936,0,0,10],
    [90,14,16,189,438,292,945,0,0,11],[107,11,12,189,453,293,959,0,0,9],
  ]);
  forma(t,shin,0x422439,[[-259,48,49],[-239,54,55],[-220,54,55]],8);
  t.perfil(foot,'Sandalia '+id,[
    [-7,10,11,189,444,292,951], [6,14,18,188,455,292,962,0,-3],
    [16,16,26,184,465,293,972,0,-10,12],[24,19,33,181,473,292,979,0,-16,14],
    [30,21,35,180,479,292,985,0,-17,18],[36,21,36,179,484,292,990,0,-17,18],
    [39,20,34,179,486,292,992,0,-17,17],
  ]);
}
