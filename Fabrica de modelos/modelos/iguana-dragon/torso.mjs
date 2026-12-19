import {BufferGeometry,Color,Float32BufferAttribute,MathUtils} from 'three';
import {jade,sombra,verde,menta,negro,cobre,oro,sol,mar} from './formas.mjs';

const {lerp,smoothstep}=MathUtils;
const campana=x=>Math.exp(-x*x);
const vientre=[[-157,186,139],[-62,175,142],[12,166,139],[106,177,145],[201,206,156],[267,225,160],[310,202,146]];
const pecho=[[-164,199,149],[-132,226,162],[-84,258,177],[-17,270,176],[26,258,165],[76,212,146],[113,132,109]];

// La línea alba y las intersecciones tendinosas se tallan en la piel. La
// sección posterior comparte los anillos y queda libre de surcos ventrales.
function superficie(t,nodo,filas,torax){
  const n=64,p=[],indices=[],color=[],uv=[];
  const claro=new Color(menta),escama=new Color(jade),costado=new Color(verde);
  const sombraPiel=new Color(sombra),c=new Color();
  let fila=0;
  for(let j=1;j<filas.length;j++){
    const a=filas[j-1],b=filas[j],pasos=Math.ceil((b[0]-a[0])/10);
    for(let k=j===1?0:1;k<=pasos;k++,fila++){
      const [y,w,d]=a.map((v,i)=>lerp(v,b[i],k/pasos));
      for(let i=0;i<n;i++){
        const ang=i*2*Math.PI/n,frente=Math.cos(ang),x=w*Math.sin(ang),u=Math.abs(x);
        const zona=torax?y+44-.0016*x*x:y+34-.001*x*x;
        const borde=torax?w*.81:92+Math.max(0,y)*.145;
        const ancho=1-smoothstep(u,borde-14,borde+5);
        const alto=torax?smoothstep(zona,-102,-69)*(1-smoothstep(zona,77,140)):
          1-smoothstep(y,268,310);
        const panel=frente>0?ancho*alto:0;
        const fase=(zona+2)*Math.PI/82;
        const valle=torax?campana((zona+69)/9):Math.pow(Math.cos(fase),16);
        const centro=campana(x/(torax?13:10));
        const relieve=torax?34*campana(zona/82)*campana((u-99)/104):
          (8+10*Math.sin(fase)**2)*campana((u-56)/67);
        const surco=centro*(torax?12:7)+valle*5;
        const dorsal=frente<0?9*campana((u-76)/56)*campana((y-(torax?0:193))/149):0;
        const z=-d*frente-panel*(relieve+7-surco)+dorsal;
        p.push(x*.001,y*.001,z*.001);
        uv.push(i/n,(y-filas[0][0])/(filas.at(-1)[0]-filas[0][0]));
        c.copy(escama).lerp(sombraPiel,.26*(1-frente)).lerp(costado,Math.max(0,frente)*.59);
        c.lerp(claro,panel).multiplyScalar(1-panel*(.26*centro+.17*valle));
        color.push(c.r,c.g,c.b);
        if(fila){
          const v=fila*n+i,q=fila*n+(i+1)%n;
          indices.push(v-n,v,q-n,q-n,v,q);
        }
      }
    }
  }
  const end=(fila-1)*n;
  for(let i=1;i<n-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i);
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('uv',new Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  const piel=g.toNonIndexed();
  t.pieza(nodo,piel,jade);
  const tono=piel.attributes.color;
  indices.forEach((v,i)=>tono.setXYZ(i,color[v*3],color[v*3+1],color[v*3+2]));
  g.dispose();
}

export function torso(h,spine,chest){
  const {t,oval,asta,masa,linea}=h;
  superficie(t,spine,vientre,false);
  superficie(t,chest,pecho,true);
  masa(chest,verde,[[60,139,118],[138,110,99,0,-12],[233,108,109,0,-24],[285,102,102,0,-33]],16);
  for(const s of [-1,1]){
    // Escamas imbricadas sobre los oblicuos, con el borde claro hacia el centro.
    for(let j=0;j<7;j++)for(let i=0;i<3;i++){
      const y=244-41*j-13*(i%2),w=166+Math.max(0,y-25)*.24;
      const a=.65+i*.27;
      const x=s*w*Math.sin(a),z=-(142+y*.073)*Math.cos(a);
      oval(spine,i===0?0x529d85:(i+j)%2?jade:0x237268,x,y,z,21,29,8,-.49*s,-s*a,false,8);
    }
    for(let j=0;j<4;j++)oval(chest,j%2?jade:verde,s*(213-j*8),-38-j*26,-103,25,22,9,-s*.36,-s*.84,false,8);
  }
  // Bandolera plana, dos cantos cosidos y hebilla de latón sobre el pectoral.
  for(const lado of [-1,1]){
    const tramo=[[-194,83,81],[-172,49,137],[-120,9,183],[-64,-32,207],
      [0,-80,201],[61,-123,185],[126,-167,151],[179,-206,101],[202,-220,38]];
    const ruta=tramo.map(([x,y,z])=>[x,y,lado*(z+(lado<0?9:-4)),11,31]);
    asta(chest,negro,ruta,12);
    for(const k of [-1,1])linea(chest,cobre,3,ruta.map(([x,y,z])=>[x+16*k,y+22*k,z+lado*5]));
  }
  const marco=[[-140,56,-165],[-84,14,-206],[-130,-48,-207],[-186,-6,-157],[-140,56,-165]];
  linea(chest,oro,8,marco);
  linea(chest,sol,5,[[-166,24,-166],[-141,8,-204],[-108,-15,-213]]);
  oval(chest,mar,-140,2,-205,11,11,7);
}
