import * as T from 'three';

// Mapa periódico en espacio lineal. RG contiene la pendiente de la normal,
// B la rugosidad y A el pigmento. La misma textura sirve a todas las instancias.
export function grainMap(){
  const n=128,field=new Float32Array(n*n),data=new Uint8Array(n*n*4);
  let seed=3749;
  const smooth=t=>t*t*(3-2*t);
  const wrap=(x,y)=>((x+n)%n)+n*((y+n)%n);
  for(let f=4,gain=.52;f<=64;f*=2,gain*=.49){
    const grid=Float32Array.from({length:f*f},()=>{
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    });
    const at=(x,y)=>grid[x%f+f*(y%f)];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const s=i*f/n,t=j*f/n,x=Math.floor(s),y=Math.floor(t),u=smooth(s-x),v=smooth(t-y);
      field[i+j*n]+=gain*((1-v)*((1-u)*at(x,y)+u*at(x+1,y))+v*((1-u)*at(x,y+1)+u*at(x+1,y+1)));
    }
  }
  const byte=x=>Math.round(255*T.MathUtils.clamp(x,0,1));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=i+n*j,h=field[k];
    const dx=field[wrap(i-1,j)]-field[wrap(i+1,j)];
    const dy=field[wrap(i,j-1)]-field[wrap(i,j+1)];
    data[4*k]=byte(.5+dx*2.9);
    data[4*k+1]=byte(.5+dy*2.9);
    data[4*k+2]=byte(.69-h*.51+.075*Math.sin(31*h));
    data[4*k+3]=byte(h);
  }
  const texture=new T.DataTexture(data,n,n,T.RGBAFormat);
  texture.name='Relieve y pigmento';
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}

// Frecuencia, relieve, rugosidad y contraste. Los mapas propios de un modelo
// se conservan. El grano compartido actúa como segunda escala de detalle.
export function surfaceProfile(m){
  const d=m.defines??{};
  if(d.EARTH)return new T.Vector4(.18,.41,.83,.6);
  if(d.TIMBER||d.FIBRA)return new T.Vector4(.87,.21,.68,.29);
  if(d.BRONZE||d.AMBAR||m.uniforms?.campana)return new T.Vector4(1.25,.11,.31,.13);
  if(/^Cabello/.test(m.name))return new T.Vector4(1.6,.04,.44,.07);
  if(d.VITRAL||d.OJO||d.SACO)return new T.Vector4(1,.03,.17,.025);
  if(m.uniforms?.flores?.value)return new T.Vector4(.74,.05,.68,.09);
  if(m.uniforms?.flores)return new T.Vector4(.3,.29,.86,.36);
  if(m.userData.glow||m.isMeshPhysicalMaterial)return new T.Vector4(.81,.07,m.roughness??.61,.11);
  return new T.Vector4(1.3,.13,m.roughness??.52,.15);
}
