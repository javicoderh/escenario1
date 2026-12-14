import * as THREE from 'three';
import {articulacion} from '../../lib/construccion.mjs';
import {profundidad} from './torso.mjs';
import {v,oro} from './piezas.mjs';

// Los dos broches y el bastón comparten eje, en el espacio local del pecho.
export const anclaje=v(.012,-.226,.227);
export const guia=v(.535,.845,.043).normalize();
const noche=0x131127, azul=0x162473, cuero=0x6b3025;
const colores=[[0x2739b7,0x596ae9],[0x1866c7,0x65bcff],[0x142882,0x3555d2],[0x338ed7,0x96edff]];

export function crearBandolera(rig,t){
  const cinto=articulacion(rig.Chest,'Bandolera de plumas',0,0,0);
  // Bandas con dos orillas, winding opuesto para las vistas anterior y dorsal.
  function cinta(color,n,dorso,borde){
    const vertices=[],caras=[];
    for(let i=0;i<=n;i++){
      const [a,b]=borde(i/n);
      vertices.push(...a.toArray(),...b.toArray());
      const k=i*2;
      if(i) caras.push(k-2,k,k-1,k-1,k,k+1);
    }
    if(dorso) caras.reverse();
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setIndex(caras);
    g.computeVertexNormals();
    t.pieza(cinto,g,color);
  }
  // De la joya de la cadera izquierda al hombro derecho. Cada pluma tiene
  // una quilla, dos caras de distinto valor y una punta desplazada.
  for(const dorso of [false,true]){
    const signo=dorso?1:-1;
    function punto(u,ancho,h){
      const x=-.139+.317*u+.846*ancho;
      const y=-.431+.541*u-.532*ancho;
      const piel=Math.abs(profundidad(x*1000,y*1000,!dorso))*.001;
      const hombro=THREE.MathUtils.smoothstep(u,.78,1);
      const z=Math.max(piel,.075*hombro,.149*(1-THREE.MathUtils.smoothstep(u,0,.24)));
      return v(x,y,signo*(z+h));
    }
    for(let fila=0;fila<2;fila++){
      for(let i=0;i<13;i++){
        const raiz=.145+i*.068+fila*.019;
        const l=(.132+.018*Math.cos(i*2.4))*(1-.32*fila);
        const ancho=(.027+.003*Math.sin(i*1.7))*(1-.25*fila);
        const [oscuro,claro]=colores[(i*3+fila*2)%4];
        const pluma=(f,s,h)=>{
          const r=Math.sin(Math.PI*f)**.75*ancho*(1.24-.48*f);
          const u=raiz-l*f+.022*s*Math.sin(f*Math.PI);
          const lado=.008+(.084-.041*fila)*f+.012*Math.sin(4*f+i)*f+s*r;
          return punto(u,lado,.012+.009*fila+.008*(1-f)+.009*f*f+h);
        };
        for(const s of [-1,1]){
          cinta(s<0?oscuro:claro,6,!dorso,f=>{
            const borde=pluma(f,s*.9,0),centro=pluma(f,0,.006);
            return s<0?[borde,centro]:[centro,borde];
          });
          cinta(noche,6,!dorso,f=>{
            const a=pluma(f,s*.9,0),b=pluma(f,s*1.04,-.001);
            return s<0?[b,a]:[a,b];
          });
        }
      }
    }
    for(const [l,r,h,c] of [[-.029,.03,.031,noche],[-.023,.023,.033,azul],
      [-.026,-.02,.035,oro],[.019,.025,.035,oro],[-.017,-.011,.036,0x465cc9]]){
      cinta(c,35,dorso,f=>[punto(f,l,h),punto(f,r,h)]);
    }
  }
  // El paso sobre el trapecio enlaza los dos paneles.
  for(const [x,r,color] of [[0,.031,noche],[0,.026,azul],[-.022,.004,oro],[.022,.004,oro]]){
    t.hilo(cinto,color,r,[-1,-.68,0,.68,1].map(k=>[.178+x,.108+.014*(1-k*k)-x*.52,.107*k]));
  }
  for(let i=0;i<5;i++){
    const x=.158+i*.029;
    const g=new THREE.OctahedronGeometry(1).scale(.032,.016,.081-i*.005)
      .rotateX(-.48).rotateZ(-.24).translate(x,.124-.015*i,.003);
    t.pieza(cinto,g,colores[i%4][0]);
  }
  const montura=articulacion(rig.Chest,'Anclaje dorsal',...anclaje.toArray());
  montura.quaternion.setFromUnitVectors(v(0,1,0),guia);
  for(const y of [-.098,.122]){
    // El soporte de cuero queda fijo incluso al sacar el bastón.
    const caja=(w,h,d,x,dy,z,c)=>t.pieza(montura,new THREE.BoxGeometry(w,h,d).translate(x,y+dy,z),c);
    caja(.062,.087,.051,0,0,-.051,noche);
    caja(.055,.080,.056,0,0,-.051,cuero);
    const aro=(radio,h,c)=>{
      const g=new THREE.CylinderGeometry(radio,radio,h,14,1,true).translate(0,y,0);
      t.pieza(montura,g,c);
    };
    aro(.031,.058,cuero);
    for(const k of [-1,1]){
      t.pieza(montura,new THREE.TorusGeometry(.031,.0034,5,14).rotateX(Math.PI/2).translate(0,y+k*.028,0),oro);
      caja(.006,.049,.006,k*.018,0,.033,oro);
      caja(.042,.006,.006,0,k*.023,.033,oro);
    }
    caja(.005,.029,.007,0,-.009,.035,0xffdc7c);
  }
}
