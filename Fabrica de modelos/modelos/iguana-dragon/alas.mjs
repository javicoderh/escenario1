import {jade,verde,mar,turquesa,sombra,sol,oro,cobre,indigo,lila} from './formas.mjs';

// El carpo es el vértice alto. Cada lóbulo se recorta entre dos radios
// de longitudes distintas, con el espolón más largo hacia el interior.
export function ala({eje,asta,malla,oval,linea},p,id,s){
  const raiz=eje(p,'Ala'+id,s*124,24,117);
  const borde=[[0,0,0,67],[s*83,51,56,56],[s*157,104,86,46],
    [s*203,192,99,42],[s*237,305,103,40],[s*263,360,103,47]];
  asta(raiz,sombra,borde,12);
  asta(raiz,jade,borde.map(([x,y,z,r])=>[x-s*7,y+10,z+8,r*.93]),12);
  for(let j=1;j<borde.length;j++){
    const [x,y,z,r]=borde[j];
    for(let k=-1;k<=1;k++)oval(raiz,k===0?verde:jade,x+k*s*21,y+4,z+r*.83-Math.abs(k)*8,19,29,12,-s*.45,0,false,8);
  }
  const mano=eje(raiz,'Abanico'+id,263*s,360,103);
  // Extremo, control de curvatura y profundidad de cada varilla.
  const radios=[[-236,-620,-30,-189,-380],[124,-970,85,8,-540],
    [431,-1195,117,456,-654],[665,-871,80,624,-376],[720,-514,42,528,-191],
    [565,-202,11,322,-45]];
  function dedo(j,t){
    const [x,y,z,a,b]=radios[j],v=2*t*(1-t);
    return [s*(x*t*t+a*v),y*t*t+b*v,z*t+v*58];
  }
  function tela(j,u,v,offset=0){
    const a=dedo(j,v),b=dedo(j+1,v);
    const curva=Math.sin(Math.PI*u);
    // El festón entra hacia la muñeca, también en los bordes casi verticales.
    const recorte=curva**.8*v**4*[149,234,188,127,86][j];
    const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
    const k=1-recorte/Math.max(1,Math.hypot(x,y));
    return [x*k,y*k,a[2]+(b[2]-a[2])*u+curva*46*Math.sin(v*2.7)+offset];
  }
  for(let j=0;j<5;j++){
    for(const lado of [-1,1]){
      const pts=[],idx=[];
      for(let row=0;row<=15;row++)for(let col=0;col<=10;col++){
        const k=pts.length;
        pts.push(tela(j,col/10,.018+.982*row/15,lado*3));
        if(row&&col){
          const par=[k-12,k-11,k,k-12,k,k-1];
          idx.push(...(lado*s<0?par.reverse():par));
        }
      }
      malla(mano,[indigo,0x353461,0x302e59,indigo,0x383565][j],pts,idx);
      const trazo=(uv,r,c,brilla=false)=>{
        const puntos=[];
        for(let i=1;i<uv.length;i++){
          const [x,y]=uv[i-1],[u,v]=uv[i];
          for(let k=i===1?0:1;k<=3;k++){
            const t=k/3;
            puntos.push(tela(j,x+(u-x)*t,y+(v-y)*t,lado*(brilla?11:7)));
          }
        }
        linea(mano,c,r,puntos,brilla);
      };
      if(lado>0)linea(mano,0x1e2042,6,Array.from({length:16},(_,i)=>tela(j,i/15,1)));
      const desde=[.42,.39,.52,.55,.59,.68],a=desde[j],b=desde[j+1],d=(a+b)*.5;
      // Una sola descarga ramificada pasa de celda en celda en ambas caras.
      const rayo=[[0,a],[.28,d-.029],[.45,d+.061],[.52,d+.03],[.79,b+.062],[1,b]];
      for(const [rama,r] of [[rayo,5],[[rayo[2],[.32,d+.17],[.39,d+.21],[.21,.82],[.24,.91]],2.8],
        [[rayo[1],[.23,a-.085],[.48,.22]],2],[[rayo[4],[.87,b+.13],[.78,b+.17],[.92,.86]],2.4]]){
        trazo(rama,r+2.8,cobre);trazo(rama,r,sol,true);
      }
    }
  }
  for(let j=0;j<6;j++){
    const puntos=Array.from({length:14},(_,i)=>[...dedo(j,i/13),j===0?20-i*.97:30-i*1.51]);
    asta(mano,sombra,puntos);
    if(!j)continue;
    for(const lado of [-1,1]){
      asta(mano,j%2?mar:jade,puntos.map(([x,y,z,r])=>[x+s*r*.18,y,z+lado*r*.58,r*.63]),7);
      linea(mano,turquesa,3,puntos.map(([x,y,z,r])=>[x+s*r*.23,y,z+lado*r*1.2]));
    }
    if(j===1)continue;
    const [x,y,z]=dedo(j,1),k=j===2?-1:1;
    const largo=j===2?136:104;
    const gancho=[[...dedo(j,.972),16],[x,y,z,24],[x+s*k*12,y-.32*largo,z-3,20],
      [x+s*k*32,y-.7*largo,z-11,11],[x+s*k*56,y-largo,z-15,1]];
    asta(mano,oro,gancho,10);
    linea(mano,sol,4,gancho.slice(1,4).map(([a,b,c,r])=>[a,b,c-r]));
    if(j===2)eje(mano,'PuntaAla'+id,...gancho.at(-1).slice(0,3));
  }
  oval(mano,jade,0,0,0,55,60,51);
  for(let j=0;j<7;j++)oval(mano,verde,s*(j*16-30),-j*11,41,18,13,10,0,0,false,7);
  asta(mano,oro,[[0,18,0,34],[s*19,51,0,25],[s*57,71,-3,16],[s*93,71,-8,9],[s*120,56,-12,1]]);
  linea(mano,sol,5,[[0,37,-22],[s*28,68,-14],[s*74,76,-14]]);
}
export function cola({eje,asta},p){
  const largo=186;
  let base=p;
  for(let i=0;i<12;i++){
    const a=eje(base,'Cola'+i,0,i?0:-20,i?largo:94);
    const r=113-i*8.9;
    // El solape queda bajo la siguiente anilla al flexionarse la cadena.
    const punta=i===11;
    asta(a,i%2?0x78bda0:sombra,[[0,0,-17,r],[0,0,14,r+2],
      [0,0,punta?largo*.64:largo+2,r-7],[0,0,punta?largo:largo+16,punta?1:r-10]],12);
    for(let j=0;j<2;j++){
      const z=j*largo*.48,h=(1-i/13)*(j?86:136),ancho=Math.min(35,r*.71);
      asta(a,j?mar:turquesa,[[0,r*.68,z,ancho],[0,r+h*.45,z+30,ancho*.66],[0,r+h,z+largo*.51,1]],6);
    }
    base=a;
  }
}
