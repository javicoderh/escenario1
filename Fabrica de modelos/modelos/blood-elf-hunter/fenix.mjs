import * as T from 'three';
import {figura,cargarSuperficies} from '../../lib/figura.mjs';
import {materialesGLSL} from '../../lib/glsl.mjs';

const fuentes=import.meta.env?import.meta.glob('./shaders/*.glsl',{eager:true,query:'?raw',import:'default'}):null;
const shader=materialesGLSL(import.meta.url,fuentes);
const miel=0xe5a846,luz=0xffdf91,cobre=0x87502c,vino=0x57102d,rojo=0xbf123c,marfil=0xffecd7;
const lados=[-1,1];
export const largoFlecha=.775;
export const reposoCuerda=.218;

// Cada pluma se afila en ambos extremos. Las dos caras tienen raquis alto
// y barbas biseladas para conservar el dibujo al girar el arco.
function pluma(t,p,guia,ancho,color,z=0,profundidad=.42){
  const curva=new T.CatmullRomCurve3(guia.map(([x,y])=>new T.Vector3(x,y,z)));
  const v=[],idx=[],c=[],uv=[],normal=new T.Vector3();
  const tono=new T.Color(color),n=10;
  for(let i=0;i<=n;i++){
    const u=i/n,b=curva.getPointAt(u),d=curva.getTangentAt(u);
    const w=ancho*(.002+Math.sin(Math.PI*u)**.72*(1.25-.52*u));
    normal.set(-d.y,d.x,0);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,h=Math.cos(a)*w;
      v.push(b.x+h*normal.x,b.y+h*normal.y,b.z+Math.sin(a)*w*profundidad);
      const brillo=[.4,.92,1.42,.97,.44,.82,1.25,.9][j]*(.78+.36*u);
      c.push(tono.r*brillo,tono.g*brillo,tono.b*brillo);uv.push(j/8,u);
      if(i){const k=(i-1)*8+j,r=(i-1)*8+(j+1)%8;idx.push(k,r,r+8,k,r+8,k+8);}
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const geo=g.toNonIndexed(),rgb=[];
  for(const k of idx)rgb.push(c[k*3],c[k*3+1],c[k*3+2]);
  t.pieza(p,geo,color);
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.dispose();
}

// Un cristal tiene una corona y un pabellón largos, con destellos asimétricos.
function cristal(t,p,x,y,z,w,h,d,verde=false){
  const paleta=verde?[0x035737,0x00af58,0x097349,0x72ec7a,0x145638,0x31c760]:
    [0x7a0025,0xd8003d,0x9d0137,0xff5974,0x9f0833,0xf22444];
  const anillo=(k,dy,a)=>Array.from({length:6},(_,i)=>{
    const u=i*Math.PI/3+a;
    return [x+w*k*Math.cos(u),y+h*dy,z+d*k*Math.sin(u)];
  });
  const f=anillo(1,0,0),b=anillo(.62,.39,.21),a=anillo(.48,-.45,-.19);
  for(let j=0;j<6;j++){
    const k=(j+1)%6;
    for(const [u,v,r,i] of [[f[j],b[j],f[k],j+2],[f[k],b[j],b[k],j],[b[j],[x,y+h,z],b[k],j+1],
      [f[k],a[j],f[j],j+4],[f[k],a[k],a[j],j+2],[a[j],a[k],[x,y-h,z],j+1]]){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute([...u,...v,...r],3));
      geo.computeVertexNormals();t.pieza(p,geo,paleta[i%6],true);
    }
  }
  for(const s of lados){
    const q=z+s*d*.9;
    t.curva(p,verde?0xc2ffba:0xffc5b8,[[x-w*.82,y-.03*h,z],[x-.2*w,y+.03*h,q],[x+w*.84,y+.08*h,z]],
      [.00015,.055*w,.00015],true,4);
    t.curva(p,0xffefcb,[[x,y-h*.85,z+s*d*.18],[x-w*.2,y,q],[x-w*.1,y+h*.68,z+s*d*.46]],
      [.0002,.046*w,.0001],true,4);
  }
}

function empenaje(t,p,x,y,z,k){
  const m=(u,v)=>[x+k*u,y+k*v];
  for(const s of lados){
    for(let i=0;i<5;i++){
      const h=.045+.03*i;
      pluma(t,p,[m(s*.003,h+.062),m(s*.018,h+.031),m(s*(i===0?.026:.039),h-.005),
        m(s*(i===0?.026:.04),h-.015)],k*.011,i===0?marfil:i%2?rojo:0x981035,z,.57);
      if(i%2===0)t.curva(p,miel,[[x,y+k*(h+.06),z+.006*k],[x+s*.019*k,y+k*(h+.025),z+.006*k],
        [x+s*.036*k,y+k*(h-.004),z+.002*k]],[.0016*k,.00095*k,.0001*k],false,4);
    }
    t.barra(p,miel,[x+s*k*.006,y,z],[x+s*k*.005,y+k*.022,z],.0028*k,.004*k,6);
  }
  t.barra(p,miel,[x,y+.016*k,z],[x,y+.266*k,z],.005*k,.0037*k,8);
  for(const dy of [.024,.25])t.gema(p,luz,x,y+dy*k,z,.009*k,.018*k,.009*k);
}

export function arcoFenix(t,arco,carcaj){
  for(let i=-2;i<=2;i++){
    const x=i*.024,z=i%2?.026:-.021,y=.163+.026*Math.cos(i*1.65);
    t.barra(carcaj,vino,[x,.019,z],[x,y,z],.005);
    // En el carcaj las plumas asoman hacia arriba.
    const flecha=t.eje(carcaj,'Plumas del carcaj '+i,x,y+.087,z);
    flecha.rotation.set(0,i*.55,Math.PI+i*.092,'YXZ');
    empenaje(t,flecha,0,0,0,.79);
  }
  t.barra(arco,vino,[0,-.088,0],[0,.088,0],.023,.022,12);
  for(const s of lados){
    const trenza=Array.from({length:24},(_,i)=>[.022*Math.cos(i*.74),-.077+.0067*i,s*.022*Math.sin(i*.74)]);
    t.hilo(arco,0x942447,.0026,trenza);
    const P=(x,y,z=0)=>[x,s*y,z];
    const tallo=[[0,.073],[.012,.146],[.031,.262],[-.009,.423],[-.087,.552],[-.203,.711],[-reposoCuerda,.786]];
    const nervio=(tono,r,z,dx=0)=>t.curva(arco,tono,tallo.map(([x,y])=>P(x+dx,y,z)),r,false,9);
    nervio(cobre,[.027,.049,.045,.036,.029,.015,.009],0);
    nervio(rojo,[.019,.034,.031,.027,.023,.011,.005],0,.009);
    t.barra(arco,miel,P(0,.067),P(0,.094),.031,.034,10);
    t.barra(arco,luz,P(0,.078),P(0,.085),.034,.035,10);
    const ala=(pts,w,color,z=0,esp=.52)=>pluma(t,arco,pts.map(([x,y])=>[x,s*y]),w,color,z,esp);
    // Abanico trasero, cresta de plumas, dos puntas marfil y gancho terminal.
    ala([[.024,.32],[-.056,.39],[-.12,.428],[-.189,.474]],.035,0xab0b37);
    ala([[.012,.381],[-.062,.49],[-.138,.514],[-.217,.567]],.041,rojo);
    ala([[.004,.433],[-.097,.572],[-.171,.593],[-.224,.65]],.035,0x991233);
    ala([[.028,.315],[.037,.421],[.017,.518],[-.015,.591]],.031,0xd3173f);
    ala([[.019,.405],[-.023,.509],[-.061,.563],[-.083,.653]],.034,0xa90d34);
    ala([[-.036,.497],[-.079,.578],[-.103,.629],[-.113,.696]],.026,marfil);
    ala([[-.073,.544],[-.132,.614],[-.145,.664],[-.151,.706]],.024,marfil);
    ala([[-.211,.747],[-.207,.811],[-.161,.85],[-.11,.861]],.027,marfil,0,.8);
    ala([[-.209,.751],[-.231,.79],[-.224,.824]],.022,miel);
    for(const cara of lados){
      const z=cara*.036;
      nervio(miel,[.016,.027,.019,.012,.008,.004,.001],z*.78,.006);
      t.curva(arco,luz,[P(.04,.274,z),P(.002,.441,z),P(-.071,.537,z),P(-.174,.64,z*.7),P(-.207,.748,z*.45)],
        [.006,.006,.004,.003,.0003]);
      ala([[.036,.249],[.007,.354],[-.074,.404],[-.138,.386]],.023,miel,z);
      ala([[.02,.13],[-.024,.173],[-.041,.233],[-.034,.298]],.022,miel,z);
      ala([[.037,.118],[.006,.164],[-.042,.172],[-.084,.165]],.02,luz,z);
      ala([[.006,.08],[.058,.152],[.071,.238]],.024,miel,z);
      ala([[-.217,.714],[-.201,.769],[-.215,.81],[-.184,.841]],.011,miel,z*.5);
      t.gema(arco,miel,.048,.276*s,z,.046,.137,.019);
      cristal(t,arco,.048,.281*s,z*1.33,.038,.12,.027);
    }
  }
  // Sol de dos caras desplazado por encima del cuero para dejar libre el puño.
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,dx=Math.cos(a),dy=Math.sin(a),l=i%2?.094:.119;
    pluma(t,arco,[[.045,.099],[.045+dx*.044,.099+dy*.045],[.052+l*dx,.099+l*dy]],.019,i%2?miel:luz,0,1.12);
  }
  t.gema(arco,cobre,.05,.099,0,.064,.102,.061);
  for(const s of lados){
    t.gema(arco,luz,.05,.099,s*.039,.052,.091,.038);
    cristal(t,arco,.05,.099,s*.063,.036,.061,.02,true);
  }
}

export function crearFlecha(original=false){
  const t=figura('Flecha'),p=new T.Bone();
  p.name='Destello solar de la Hunter';
  empenaje(t,p,0,0,0,1);
  t.barra(p,0x780327,[0,.248,0],[0,.604,0],.0065,.007,9);
  for(const s of lados){
    t.curva(p,0xff2759,[[.003,.25,s*.005],[.002,.396,s*.006],[.003,.599,s*.005]],[.0003,.002,.0003],true,5);
    pluma(t,p,[[0,.579],[s*.012,.608],[s*.034,.643],[s*.057,.657]],.012,miel);
    pluma(t,p,[[0,.603],[s*.02,.644],[s*.044,.682]],.009,luz);
    t.gema(p,miel,0,.617,.012*s,.014,.024,.012);
    cristal(t,p,0,.617,s*.023,.008,.014,.006,true);
  }
  t.gema(p,miel,0,.575,0,.013,.036,.013);
  cristal(t,p,0,largoFlecha-.074,0,.028,.074,.022);
  t.unir();
  const superficies=[...p.children];
  for(const m of superficies)m.geometry.rotateX(Math.PI/2);
  if(original)return p;
  const mate=superficies[0];
  mate.material.dispose();
  mate.material=shader('cristal',{vertexColors:true,uniforms:{ancho:{value:0}}});
  const tinta=new T.Mesh(mate.geometry,shader('cristal',{vertexColors:true,side:T.BackSide,uniforms:{ancho:{value:.0022}}}));
  tinta.name='Tinta · Flecha';p.add(tinta);
  p.traverse(o=>{o.userData.noContact=true;});
  cargarSuperficies('blood-elf-hunter').then(mallas=>{
    for(const m of superficies){
      const pieza=mallas?.get(m.name);
      if(pieza)m.geometry.copy(pieza.geometry).applyMatrix4(pieza.matrix);
    }
  }).catch(error=>console.warn('Se mantiene la flecha de origen.',error));
  return p;
}
