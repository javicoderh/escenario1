import * as THREE from 'three';

// Origin on the sheet is the pixel corresponding to model (0,0). A signed
// horizontal scale lets a rear elevation face the opposite way on the atlas.
export function uvDeHoja(ancho, alto, frente, dorso = frente) {
  if (![ancho,alto].every(n=>Number.isFinite(n) && n>0)) throw Error('Dimensiones de atlas inválidas');
  for(const vista of [frente,dorso]){
    if(!Array.isArray(vista) || vista.length!==4 || !vista.every(Number.isFinite) || !vista[2] || !vista[3])
      throw Error('Cada vista requiere [origenX, origenY, escalaX, escalaY]');
  }
  return (x,y,z,cara)=>{
    const [ox,oy,sx,sy]=cara==='dorso'?dorso:frente;
    return [(ox+x*sx+.5)/ancho,1-(oy-y*sy+.5)/alto];
  };
}

// Closed elliptical cross-sections, independent front/rear UVs, outward
// winding and an actual cap at each end. Forward for this operation is -Z.
export function volumen(secciones, {segmentos=16, uv}={}) {
  if(!Array.isArray(secciones) || secciones.length<2 || !Number.isInteger(segmentos) || segmentos<3)
    throw Error('Volumen requiere al menos dos secciones y tres segmentos por cara');
  const filas=secciones.map(([y,rx,rz,x=0,z=0],i)=>{
    if(![y,rx,rz,x,z].every(Number.isFinite) || rx<=0 || rz<=0 || (i>0 && y<=secciones[i-1][0]))
      throw Error('Sección '+i+' inválida. Usa alturas crecientes y radios positivos');
    return {y,rx,rz,x,z};
  });
  const posiciones=[], coordenadas=[], indices=[];
  const altura=filas.at(-1).y-filas[0].y;
  function vertice(x,y,z,cara,u,v) {
    const id=posiciones.length/3;
    posiciones.push(x,y,z);
    coordenadas.push(...(uv ? uv(x,y,z,cara) : [u,v]));
    return id;
  }
  for(const cara of ['frente','dorso']){
    const signo=cara==='frente'?-1:1;
    const inicio=posiciones.length/3;
    for(const [j,f] of filas.entries()){
      for(let i=0;i<=segmentos;i++){
        const a=(i/segmentos-.5)*Math.PI;
        const k=vertice(f.x+f.rx*Math.sin(a),f.y,f.z+signo*f.rz*Math.cos(a),cara,i/segmentos,(f.y-filas[0].y)/altura);
        if(i && j){
          const b=k-segmentos-1;
          if(signo<0) indices.push(b-1,k,b,b-1,k-1,k);
          else indices.push(b-1,b,k,b-1,k,k-1);
        }
      }
    }
    // Duplicate rim vertices to keep the flat cap normal out of the flank.
    for(const j of [0,filas.length-1]){
      const f=filas[j], centro=vertice(f.x,f.y,f.z,cara,.5,.5);
      for(let i=0;i<=segmentos;i++){
        const origen=(inicio+j*(segmentos+1)+i)*3;
        const x=posiciones[origen],z=posiciones[origen+2];
        const k=vertice(x,f.y,z,cara,.5+(x-f.x)/(2*f.rx),.5+(z-f.z)/(2*f.rz));
        if(i){if((j===0)===(signo<0))indices.push(centro,k-1,k);else indices.push(centro,k,k-1);}
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(coordenadas,2));
  g.setIndex(indices);g.computeVertexNormals();
  // Join the lighting at the two UV seams without joining the UV charts.
  const normales=g.attributes.normal, suma=new THREE.Vector3(), otra=new THREE.Vector3();
  const inicioDorso=filas.length*(segmentos+1)+2*(segmentos+2);
  for(let j=0;j<filas.length;j++) for(const borde of [0,segmentos]){
    const a=j*(segmentos+1)+borde,b=inicioDorso+a;
    suma.fromBufferAttribute(normales,a).add(otra.fromBufferAttribute(normales,b)).normalize();
    normales.setXYZ(a,suma.x,suma.y,suma.z);normales.setXYZ(b,suma.x,suma.y,suma.z);
  }
  return g;
}

export function placa(contorno, {espesor=.025, curvar=()=>0, uv}={}) {
  if(!Array.isArray(contorno) || contorno.length<3 || !Number.isFinite(espesor) || espesor<=0 ||
     !contorno.every(p=>Array.isArray(p) && p.length===2 && p.every(Number.isFinite)))
    throw Error('Placa requiere un contorno XY y un espesor positivo');
  const forma=new THREE.Shape(contorno.map(([x,y])=>new THREE.Vector2(x,y)));
  const g=new THREE.ExtrudeGeometry(forma,{depth:espesor,bevelEnabled:false});
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),profundidad=p.getZ(i)-espesor/2,z=profundidad+curvar(x,y);
    p.setZ(i,z);
    if(uv)g.attributes.uv.setXY(i,...uv(x,y,z,profundidad<0?'frente':'dorso'));
  }
  g.computeVertexNormals();return g;
}

export function articulacion(padre,nombre,x,y,z) {
  const pivote=new THREE.Group();
  pivote.name=nombre;pivote.position.set(x,y,z);padre.add(pivote);
  return pivote;
}

// Mismo perfil [y, rx, rz, cx?, cz?] que volumen. El frente es el ángulo 0.
// Las marcas rodean el miembro siguiendo los cambios de ancho y de centro.
export function superficieEliptica(filas,relieve=0){
  if(!Array.isArray(filas)||filas.length<2||!Number.isFinite(relieve)||
    filas.some((f,i)=>!Array.isArray(f)||f.length<3||!f.every(Number.isFinite)||!(f[1]>0&&f[2]>0)||
      (i>0&&f[0]<=filas[i-1][0])))throw Error('Perfil elíptico inválido');
  return (angulo,y)=>{
    let i=1;
    while(i<filas.length-1&&filas[i][0]<y)i++;
    const [a,rx,rz,x=0,z=0]=filas[i-1],[b,sx,sz,u=0,w=0]=filas[i];
    const mezclar=(m,n)=>THREE.MathUtils.lerp(m,n,(y-a)/(b-a));
    return [mezclar(x,u)+(mezclar(rx,sx)+relieve)*Math.sin(angulo),y,
      mezclar(z,w)-(mezclar(rz,sz)+relieve)*Math.cos(angulo)];
  };
}
