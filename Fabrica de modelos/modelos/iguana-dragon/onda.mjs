import {BufferAttribute,BufferGeometry,Mesh,DoubleSide,AdditiveBlending} from 'three';
import {supportHeight} from '../../../src/physics/shaman-feet.js';
import {groundPath} from '../../../src/physics/ground-wave.js';

// El frente del anillo sigue la misma distancia barrida que recibe el daño.
// Dos crestas y una cola transparente se adaptan al suelo del muelle o isla.
export function crearOnda(grupo,materiales){
  const tramos=96,perfiles=[[-1.24,.028],[-.61,.07],[-.29,.26],[-.13,.095],[0,.026]];
  const n=perfiles.length,vertices=(tramos+1)*n,indices=[],angulos=[];
  const geo=new BufferGeometry(),pos=new BufferAttribute(new Float32Array(3*vertices),3);
  const uv=new BufferAttribute(new Float32Array(2*vertices),2);
  const visible=new BufferAttribute(new Float32Array(vertices),1);
  geo.setAttribute('apoyo',visible);
  for(let j=0;j<=tramos;j++){
    const a=j*2*Math.PI/tramos;
    angulos.push([Math.cos(a),Math.sin(a)]);
    for(let k=0;k<n;k++){
      const i=j*n+k;
      uv.setXY(i,j/tramos,k/(n-1));
      if(j&&k)indices.push(i-n-1,i-n,i,i-n-1,i,i-1);
    }
  }
  geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('uv',uv);
  const mat=materiales('onda',{side:DoubleSide,transparent:true,depthWrite:false,
    blending:AdditiveBlending,uniforms:{fase:{value:0}}});
  mat.forceSinglePass=true;
  const m=new Mesh(geo,mat);
  m.name='Stomp · frente de choque';m.visible=false;m.frustumCulled=false;
  m.userData.noContact=true;m.renderOrder=4;m.raycast=()=>{};
  grupo.add(m);
  return (onda,inversa)=>{
    m.visible=!!onda;
    if(!onda)return;
    const {origin,radius,max}=onda;
    mat.uniforms.fase.value=radius/max;
    // Los vértices se calculan en coordenadas de escena y permanecen allí
    // aunque el guerrero vuelva a caminar después de golpear.
    m.matrixAutoUpdate=false;m.matrix.copy(inversa);m.matrixWorldNeedsUpdate=true;
    for(let j=0;j<=tramos;j++){
      const [dx,dz]=angulos[j];
      const connected=!onda.terrain || groundPath(origin,dx,dz,radius)!=null;
      for(let k=0;k<n;k++){
        const [atraso,altura]=perfiles[k],r=Math.max(.001,radius+atraso);
        const x=origin.x+dx*r,z=origin.z+dz*r,y=supportHeight(x,z);
        visible.setX(j*n+k,connected?1:0);
        const cresta=k===2?.095*Math.sin(2*Math.PI*j*17/tramos-radius*3):0;
        pos.setXYZ(j*n+k,x,(y??origin.y)+altura+cresta,z);
      }
    }
    pos.needsUpdate=visible.needsUpdate=true;
  };
}
