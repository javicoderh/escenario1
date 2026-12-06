import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {articulacion, uvDeHoja, volumen} from '../../lib/construccion.mjs';
import {disposeMeshes} from '../../../src/world-guides.js';

const TAU=2*Math.PI;
const caraUV=uvDeHoja(1536,1024,[247,140,-218,216],[1252,140,215,206]);
const tinta=0x21172f, sombra=0x30213f, pelo=0x463052, amatista=0x67477c, marfil=0xf4e1ec;
const craneo=[
  [-.235,.13,.12,0,-.18],[-.185,.24,.24,0,-.12],[-.10,.36,.31,0,-.06],
  [.015,.44,.355,0,-.015],[.14,.445,.35],[.26,.385,.30,0,.02],
  [.34,.29,.23,0,.04],[.395,.14,.135,0,.04],[.409,.045,.06,0,.045],
];

function frenteCraneo(x,y){
  const i=craneo.findIndex(row=>row[0]>=y);
  const a=craneo[Math.max(0,i-1)],b=craneo[i];
  const t=a===b?0:(y-a[0])/(b[0]-a[0]);
  const rx=THREE.MathUtils.lerp(a[1],b[1],t),rz=THREE.MathUtils.lerp(a[2],b[2],t);
  return THREE.MathUtils.lerp(a[4]??0,b[4]??0,t)-rz*Math.sqrt(Math.max(0,1-(x/rx)**2));
}

// Each lock has a convex ridge, taper and a swept tip. Its wide axis stays
// on the surface of the animal instead of twisting around the direction of travel.
function mechon(points,width,depth,normal,color){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const positions=[],colors=[],indices=[],sides=10,rows=10;
  const base=new THREE.Color(color), point=new THREE.Vector3();
  for(let i=0;i<=rows;i++){
    const t=i/rows, center=curve.getPoint(t),axis=curve.getTangent(t);
    const outward=new THREE.Vector3(...normal);
    if(Math.abs(outward.dot(axis))>.98)outward.set(1,0,0);
    const wide=outward.cross(axis).normalize(), ridge=axis.clone().cross(wide);
    const taper=.014+.52*(1-t)**2+.84*Math.sin(Math.PI*t**.75)*(1-.45*t);
    for(let j=0;j<sides;j++){
      const a=TAU*j/sides;
      point.copy(center).addScaledVector(wide,width*taper*Math.cos(a))
        .addScaledVector(ridge,depth*taper*Math.sin(a));
      positions.push(point.x,point.y,point.z);
      const shade=.65+.22*t+.36*Math.max(0,Math.sin(a))**3;
      colors.push(base.r*shade,base.g*shade,base.b*shade);
      if(i){
        const prev=(i-1)*sides+j,next=(i-1)*sides+(j+1)%sides;
        indices.push(prev,next,prev+sides,next,next+sides,prev+sides);
      }
    }
  }
  for(let j=1;j<sides-1;j++)indices.push(0,j+1,j,rows*sides,rows*sides+j,rows*sides+j+1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

export function crearModelo({textura=null}={}){
  const grupo=new THREE.Group();grupo.name='Lobo juvenil feroz';
  const cuerpo=articulacion(grupo,'cuerpo',0,0,0);
  const cabeza=articulacion(cuerpo,'cabeza',0,1.18,-.66);
  const quijada=articulacion(cabeza,'mandíbula',0,-.105,-.16);
  const cola=articulacion(cuerpo,'cola',0,.78,.60);
  const pigmento=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.79});
  const lamina=new THREE.MeshStandardMaterial({map:textura,emissiveMap:textura,
    emissive:textura?0xffffff:0x000000,emissiveIntensity:.32,roughness:.84});
  const ojos=new THREE.MeshStandardMaterial({map:textura,color:textura?0xffffff:0xc393ff,
    emissive:textura?0xffffff:0x783ab7,emissiveMap:textura,emissiveIntensity:.65,roughness:.30});
  const grupos=new Map();
  // Bake each rigid part once. The jaw, legs and tail retain separate pivots.
  function pieza(pivote,g,color,material=pigmento){
    if(material===pigmento){
      g.deleteAttribute('uv');
      if(!g.hasAttribute('color')){
        const rgb=new THREE.Color(color),tintes=new Float32Array(g.attributes.position.count*3);
        for(let i=0;i<tintes.length;i+=3)rgb.toArray(tintes,i);
        g.setAttribute('color',new THREE.BufferAttribute(tintes,3));
      }
    }
    if(!grupos.has(pivote))grupos.set(pivote,new Map());
    const lote=grupos.get(pivote);
    if(!lote.has(material))lote.set(material,[]);
    lote.get(material).push(g);
  }
  function oval(pivot,color,x,y,z,rx,ry,rz,tilt=0){
    const g=new THREE.SphereGeometry(1,16,10);
    g.scale(rx,ry,rz).rotateZ(tilt).translate(x,y,z);pieza(pivot,g,color);
  }
  function locks(pivot,points,w,d,n,color){pieza(pivot,mechon(points,w,d,n,color),color);}
  function pintado(pivot,geometry,fallback){
    pieza(pivot,geometry,fallback,textura?lamina:pigmento);
  }

  // Longitudinal sections: thick withers and brisket, tucked flank and a
  // second mass over the haunches. Sample the profile view along both flanks.
  const lomo=volumen([[-.77,.18,.22,0,-.84],[-.62,.37,.40,0,-.81],
    [-.41,.43,.46,0,-.78],[-.12,.416,.392,0,-.76],[.17,.33,.30,0,-.77],
    [.38,.36,.345,0,-.75],[.58,.39,.35,0,-.71],[.73,.29,.275,0,-.73],[.81,.12,.17,0,-.76]],
    {uv:(x,z,minusY)=>[(752+z*126)/1536,1-(342+minusY*118)/1024]});
  pintado(cuerpo,lomo.rotateX(Math.PI/2),sombra);
  pintado(cabeza,volumen(craneo,{segmentos:24,uv:caraUV}),pelo);
  const hocico=articulacion(cabeza,'hocico',0,-.117,-.561);
  // The nose bridge narrows towards the leather nose. A dark mouth cavity
  // behind the teeth keeps the open jaws readable from either side.
  const puente=volumen([[-.56,.10,.060,0,.105],[-.49,.154,.085,0,.102],
    [-.38,.207,.102,0,.105],[-.25,.225,.128,0,.081],[-.15,.18,.13,0,.05]],
    {uv:(x,z,minusY)=>[(247+x*200)/1536,1-(173+minusY*94)/1024]});
  pintado(cabeza,puente.rotateX(Math.PI/2),sombra);
  oval(cabeza,tinta,0,-.096,-.55,.126,.069,.065);
  oval(quijada,sombra,0,-.119,-.223,.169,.075,.226);
  oval(quijada,0x321a32,0,-.075,-.228,.149,.042,.210);
  oval(quijada,0x75405e,0,-.043,-.234,.072,.018,.139);
  articulacion(quijada,'punta-mandíbula',0,-.102,-.416);
  const patas=[];
  for(const s of [-1,1]){
    // Ear centres follow the two painted ear silhouettes, including dark
    // rims and the violet inner folds from the front and rear elevations.
    const oreja=volumen([[.20,.134,.08,s*.274,.065],[.29,.179,.105,s*.288,.057],
      [.39,.149,.088,s*.325,.063],[.50,.099,.066,s*.353,.082],
      [.59,.051,.035,s*.37,.10],[.615,.012,.014,s*.373,.11]],{uv:caraUV});
    pintado(cabeza,oreja,pelo);
    // Raised almond-shaped eye laid over the same pixels as the painted
    // skull. Its upper lid runs down towards the bridge of the nose.
    const vertices=[],uvs=[],triangles=[];
    for(let i=0;i<=12;i++){
      const t=i/12,x=s*(.097+.147*t),mid=-.043+.093*t;
      for(const h of [-1,0,1]){
        const y=mid+h*.037*Math.sin(Math.PI*t);
        const z=frenteCraneo(x,y)-.004-(1-Math.abs(h))*.010*Math.sin(Math.PI*t);
        vertices.push(x,y,z);uvs.push(...caraUV(x,y,z,'frente'));
      }
      if(i)for(let j=0;j<2;j++){
        const k=i*3+j;
        if(s===1)triangles.push(k-3,k-2,k,k-2,k+1,k);
        else triangles.push(k-3,k,k-2,k-2,k,k+1);
      }
    }
    const eye=new THREE.BufferGeometry();
    eye.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    eye.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));eye.setIndex(triangles);eye.computeVertexNormals();
    pieza(cabeza,eye,null,ojos);
    const brow=[[.07,.015],[.154,.058],[.242,.131],[.32,.16]].map(([x,y])=>[s*x,y,frenteCraneo(s*x,y)-.002]);
    locks(cabeza,brow,.031,.021,[0,0,-1],sombra);
    for(const [x,y,z,l,r] of [[.127,-.165,-.43,.119,.031],[.164,-.159,-.34,.060,.023]]){
      const fang=new THREE.ConeGeometry(r,l,9).rotateZ(Math.PI-s*.11).translate(s*x,y-l/2,z);
      pieza(cabeza,fang,marfil);
    }
    for(let i=0;i<4;i++){
      const y=.235-.104*i;
      locks(cabeza,[[s*.302,y,-.08],[s*.424,y-.02,.014],[s*(.515+.016*i),y-.01,.12],
        [s*(.565+.018*i),y+.062,.22+.028*i]],.085,.071,[s,0,-.45],[pelo,amatista,sombra,pelo][i]);
    }
    // Ruff built in overlapping tiers, swept back over the shoulder and
    // down along the throat, with the ivory shoulder chevron on the outer tier.
    for(let i=0;i<4;i++){
      const z=-.60+i*.16,y=1.16-i*.055;
      locks(cuerpo,[[s*.235,y,z],[s*.38,y+.09,z+.08],[s*.43,y+.08,z+.21],
        [s*(.42-.012*i),y+.13,z+.37]],.14,.081,[s,.4,0],i%2?pelo:amatista);
      locks(cuerpo,[[s*.24,y-.09,z],[s*.405,y-.18,z+.02],[s*.468,y-.29,z+.09],
        [s*.461,y-.31,z+.24]],.123,.067,[s,.1,-.1],i%2?sombra:pelo);
    }
    locks(cuerpo,[[s*.23,.92,-.63],[s*.27,.72,-.72],[s*.22,.52,-.71],[s*.14,.34,-.64]],
      .14,.08,[s*.4,0,-1],pelo);
    locks(cuerpo,[[s*.406,.80,-.52],[s*.453,.89,-.47],[s*.46,.956,-.41],[s*.445,.995,-.33]],
      .025,.013,[s,0,0],marfil);
    locks(cuerpo,[[s*.431,.85,-.49],[s*.453,.89,-.42],[s*.46,.91,-.36]],
      .018,.014,[s,0,0],marfil);
    for(const front of [true,false]){
      const hip=articulacion(grupo,(front?'antebrazo-':'muslo-')+s,s*(front?.31:.284),front?.82:.76,front?-.44:.45);
      const hock=articulacion(hip,'corvejón-'+(front?'delantero-':'trasero-')+s,0,-.425,front?.04:.12);
      const paw=articulacion(hock,'zarpa-'+(front?'delantera-':'trasera-')+s,0,front?-.289:-.23,front?-.058:-.09);
      const muscle=volumen([[-.48,.095,.116,0,front?.05:.125],[-.38,.129,.142,0,front?.055:.09],
        [-.22,front?.145:.18,front?.15:.21,0,front?.017:-.024],[-.04,front?.158:.194,front?.169:.215],
        [.085,.125,.16],[.16,.049,.078]],{segmentos:10});
      pieza(hip,muscle,pelo);
      const pastern=volumen([[-.30,.084,.092,0,-.048],[-.23,.105,.115,0,-.027],[-.12,.101,.104,0,.016],
        [-.022,.113,.108,0,.03],[.052,.071,.084]],{segmentos:10});
      pieza(hock,pastern,sombra);
      oval(paw,pelo,0,0,-.038,.146,.106,.164);
      for(let toe=-1;toe<=1;toe++){
        const x=toe*.085, z=-.156+.023*Math.abs(toe);
        oval(paw,0x382641,x,-.028,z,.062,.077,.091);
        locks(paw,[[x,-.044,z-.066],[x,-.047,z-.098],[x,-.069,z-.125]],.014,.016,[0,1,0],0x94798e);
      }
      patas.push({hip,hock,paw,front,sign:front?s:-s,base:hip.position.y});
    }
  }
  locks(cuerpo,[[0,1.01,-.64],[0,.83,-.79],[0,.62,-.76],[0,.43,-.66]],.16,.09,[0,0,-1],amatista);
  // A broad fox-like brush turns up behind the hocks. Pale bands follow its
  // surface on both sides so the rear silhouette carries the reference markings.
  locks(cola,[[0,.03,-.09],[0,-.04,.28],[0,-.12,.62],[0,-.015,.90],[0,.20,1.085]],
    .235,.245,[0,1,0],pelo);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const z=.05+i*.17;
      locks(cola,[[s*.06,.055,z],[s*.159,.06,z+.20],[s*.175,.035,z+.37],
        [s*.115,.154+.04*i,z+.54]],.125,.091,[s,.22,0],i%2?pelo:amatista);
    }
    locks(cola,[[s*.172,-.104,.35],[s*.198,-.153,.51],[s*.185,-.133,.69],[s*.113,-.020,.86]],
      .029,.020,[s,0,0],marfil);
  }
  for(const [pivot,batches] of grupos)for(const [material,parts] of batches){
    const geometry=mergeGeometries(parts);
    pivot.add(new THREE.Mesh(geometry,material));
    for(const part of parts)part.dispose();
  }
  if(!textura)lamina.dispose();
  function posar(accion,fase){
    const faseRad=fase*TAU, trote=accion==='trote'?1:0;
    const mordida=accion==='mordida'||accion==='disparo';
    const cargar=mordida?Math.sin(Math.PI*Math.min(1,fase/.53)):0;
    const lanzar=mordida?Math.sin(Math.PI*THREE.MathUtils.clamp((fase-.33)/.67,0,1))**2:0;
    const pulso=mordida?Math.sin(Math.PI*fase):0;
    cuerpo.position.set(0,.019*Math.sin(faseRad)+.018*trote*Math.sin(faseRad)**2-.07*pulso,.042*cargar-.135*lanzar);
    cabeza.position.z=-.66+.046*cargar-.12*lanzar;
    cabeza.rotation.set(.075+.026*Math.sin(faseRad-.3)+.145*cargar-.13*lanzar,.026*Math.sin(faseRad),.013*Math.cos(faseRad));
    quijada.rotation.x=-.10-.49*cargar-.17*lanzar-.018*Math.sin(faseRad);
    cola.rotation.set(-.09+.065*Math.sin(faseRad-.7)-.20*pulso,.20*Math.sin(faseRad-.48),.06*Math.cos(faseRad));
    for(const {hip,hock,paw,front,sign,base} of patas){
      const paso=sign*Math.sin(faseRad)*trote, levantar=trote*Math.max(0,sign*Math.cos(faseRad));
      hip.rotation.x=.36*paso+(front?.13:-.23)*cargar-(front?.26:-.09)*lanzar;
      hock.rotation.x=-.28*levantar+(front?-.12:.22)*cargar;
      paw.rotation.x=-.85*(hip.rotation.x+hock.rotation.x);
      hip.position.y=base+.077*levantar-.026*pulso;
    }
  }
  posar('reposo',0);
  return {grupo,posar,hocico,liberar(){disposeMeshes(grupo);}};
}
