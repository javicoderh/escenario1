import * as THREE from 'three';

// Tiras sobre la superficie real del rostro. La subdivisión evita que las
// pinceladas largas queden enterradas en la esfera al observarlas de perfil.
export function dibujarCara(z){
  const pos=[],col=[],ids=[];
  function franja(color,altura,n,perfil){
    const c=new THREE.Color(color);
    for(let i=0;i<=n;i++){
      const [x,y,u,w]=perfil(i/n);
      const k=pos.length/3;
      pos.push(x,y,z(x,y)-altura,u,w,z(u,w)-altura);
      col.push(c.r,c.g,c.b,c.r,c.g,c.b);
      if(i)ids.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  function disco(color,h,x,y,a,b){
    franja(color,h,16,t=>{
      const f=t*Math.PI;
      return [x+a*Math.cos(f),y-b*Math.sin(f),x+a*Math.cos(f),y+b*Math.sin(f)];
    });
  }
  function trazo(color,h,ancho,a,b){
    const [x,y]=a, dx=b[0]-x,dy=b[1]-y,l=Math.hypot(dx,dy);
    franja(color,h,16,t=>{
      const r=ancho*Math.pow(Math.sin(Math.PI*t),.62)/l;
      return [x+dx*t-dy*r,y+dy*t+dx*r,x+dx*t+dy*r,y+dy*t-dx*r];
    });
  }
  function malla(padre,nombre){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    // Unificar el frente local -Z también para el lado reflejado de la cara.
    for(let i=0;i<ids.length;i+=3){
      const a=3*ids[i], b=3*ids[i+1], c=3*ids[i+2];
      if((pos[b]-pos[a])*(pos[c+1]-pos[a+1])>(pos[c]-pos[a])*(pos[b+1]-pos[a+1]))
        [ids[i+1],ids[i+2]]=[ids[i+2],ids[i+1]];
    }
    g.setIndex(ids);g.computeVertexNormals();
    const obj=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
    obj.name=nombre;padre.add(obj);
  }
  return {franja,disco,trazo,malla};
}

// Dos cortes desiguales sobre la izquierda anatómica (derecha del observador).
// El párpado y el globo ocular se dibujan encima de la cicatriz.
export function cicatrizX(pincel,x,y,ancho,alto,h,paso){
  for(const [a,b] of [[[-.78,.99],[.71,-.59]],[[.83,.68],[-.52,-.53]]]){
    const desde=[x-ancho*a[0],y+alto*a[1]],hasta=[x-ancho*b[0],y+alto*b[1]];
    pincel.trazo(0x632939,h,.119*ancho,desde,hasta);
    pincel.trazo(0xc45751,h+paso,.074*ancho,desde,hasta);
    pincel.trazo(0xf49b7e,h+2*paso,.022*ancho,[desde[0]+ancho*.035,desde[1]],hasta);
  }
}

export function miradaEspiritu(padre){
  const p=dibujarCara((x,y)=>-Math.sqrt(Math.max(.001,1-x*x-y*y)));
  const negro=0x181322;
  cicatrizX(p,-.451,-.229,.338,.536,.009,.004);
  for(const s of [-1,1]){
    for(const [r,h,c] of [[.235,.024,negro],[.207,.031,0xffc83c]]){
      p.franja(c,h,22,t=>{
        const x=.432+r*(2*t-1),u=x-.14;
        const y=-.234+.31*u+.39*u*u;
        return [s*x,y+.015,s*x,y-.224*Math.sin(Math.PI*t)**.65];
      });
    }
    p.disco(0xffe977,.038,s*.422,-.25,.113,.053);
    p.disco(negro,.053,s*.403,-.202,.043,.095);
    p.disco(0xfff9d6,.061,s*.39,-.196,.022,.022);
    p.franja(negro,.063,24,t=>{
      const x=.14+.652*t,u=x-.14,y=-.234+.31*u+.39*u*u;
      return [s*x,y-.024,s*x,y+.128*Math.sin(Math.PI*t)**.68+.023];
    });
    p.trazo(negro,.013,.016,[s*.27,-.602],[s*.475,-.541]);
  }
  p.franja(negro,.017,28,t=>{
    const x=t-.5,y=-.61+.063*Math.pow(x*2,4);
    return [x,y-.012,x,y+.012];
  });
  p.malla(padre,'Mirada del guardián · cicatriz X');
}
