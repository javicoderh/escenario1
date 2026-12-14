import * as T from 'three';
import {lados,v} from './figura.mjs';
import {cadenaAla,lineaAla} from './alas.mjs';

// Cada vano es una vela cóncava. La costilla de su borde comparte los
// extremos del raquis del chamán. Las dos caras tienen nervios propios.
export function alasElficas(t,oscura){
  const {eje,rig,curva,ovalo,gema}=t;
  const filo=oscura?0xf2debf:0xffbd56,raiz=oscura?0x21152f:0x58122c;
  const brillo=oscura?0x64fbd4:0xff8b35;
  const paleta=oscura?[0x39204f,0x542369,0x744499,0x351b43]:[0x811b37,0xa72739,0xc13940,0x741326];
  const bordes=[];
  for(const [id,s] of lados){
    const {base,codo,punta}=cadenaAla(rig,eje,id,s);
    const radios=Array.from({length:5},(_,i)=>lineaAla(i,s).centro(1));
    const terminal=radios[0];
    bordes.push({joint:punta,outer:terminal,inner:lineaAla(1,s).centro(.88)});
    const nervio=(p,x,y,z,r=.02)=>{
      curva(p,raiz,[[0,0,0],[x*.43,y*.59,z*.55],[x,y,z]],[r*1.4,r,r*.26]);
      curva(p,filo,[[0,.01,-.019],[x*.43,y*.59+.009,z*.55-r],[x,y,z]],[.008,.005,.001]);
    };
    function vela(p,a,b,i){
      const puntos=[],indices=[],uv=[],n=10,m=8;
      for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
        const u=k/n,f=.025+.975*j/m,onda=Math.sin(Math.PI*u);
        const pos=a.clone().lerp(b,u).multiplyScalar(f*(1-.15*onda*f*f));
        pos.z+=.026*onda*Math.sin(f*Math.PI);
        puntos.push(...pos.toArray());uv.push(u,f);
        if(j&&k){
          const h=j*(n+1)+k;
          indices.push(h-n-2,h-n-1,h,h-n-2,h,h-1);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(puntos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
      t.pieza(p,g,paleta[i%4]);
      const borde=a.clone().lerp(b,.5).multiplyScalar(.85);
      curva(p,raiz,[a.toArray(),borde.toArray(),b.toArray()],[.007,.009,.006]);
      for(const r of [.33,.59]){
        const v1=a.clone().lerp(b,r).multiplyScalar(.82);
        curva(p,i%2?raiz:filo,[[0,0,.009],[v1.x*.56,v1.y*.55,v1.z*.55+.027],v1.toArray()],[.005,.0025,.0006]);
      }
    }
    for(const [i,[p,fin]] of [[base,codo],[codo,punta]].entries()){
      const a=fin.position.clone(),b=v(a.x*1.02,-.27-.12*i,.048),c=v(-s*.029,-.22-.05*i,.011);
      vela(p,a,b,i);vela(p,b,c,i+2);
      nervio(p,...a.toArray(),.04);nervio(p,...b.toArray(),.018);
      ovalo(p,filo,0,0,0,.047,.048,.049);gema(p,brillo,0,0,.052,.015,.026,.012,true);
      for(let j=0;j<5;j++){
        const q=a.clone().multiplyScalar(j/5);
        curva(p,j%2?raiz:filo,[[q.x,q.y+.026,q.z],[q.x+s*.046,q.y+.014,q.z-.04],[q.x+s*.105,q.y-.058,q.z-.045]],[.018,.035,.002]);
      }
    }
    // Las crestas exteriores terminan en la misma envolvente que la pluma 0.
    const extremos=[...radios,v(.51*s,-.38,.063),v(.35*s,-.55,.044),v(.18*s,-.52,.03),v(-.035*s,-.45,.012)];
    for(let i=0;i<extremos.length;i++){
      if(i)vela(punta,extremos[i-1],extremos[i],i);
      nervio(punta,...extremos[i].toArray(),i===0?.036:.017);
    }
    curva(punta,filo,[[-s*.08,0,0],[0,.077,0],[s*.044,.116,0],[s*.099,.118,.008]],[.025,.031,.021,.001]);
    for(const z of [-.04,.055]){
      ovalo(punta,filo,0,0,z,.063,.072,.022);
      gema(punta,brillo,0,.001,z*1.38,.04,.051,.016,true);
    }
  }
  return bordes;
}
