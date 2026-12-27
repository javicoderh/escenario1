// Las mismas huellas que se usan al colocar troncos, rocas y muros.
// Consultar únicamente las celdas tocadas por el paso o el retroceso.
const cell=24;
const blocks=new Map();
function visit(x,z,rx,rz,action){
  for(let i=Math.floor((x-rx)/cell);i<=Math.floor((x+rx)/cell);i++)
    for(let j=Math.floor((z-rz)/cell);j<=Math.floor((z+rz)/cell);j++)action(i*1000+j);
}
export function forestSolids(){
  blocks.clear();
  return (x,y,z,w,height,d)=>{
    const collider=d?{x,z,halfX:w/2,halfZ:d/2,diameter:0}:{x,z,diameter:w};
    const item={collider,low:y,high:y+height};
    visit(x,z,w/2,(d||w)/2,id=>{
      if(!blocks.has(id))blocks.set(id,[]);
      blocks.get(id).push(item);
    });
  };
}
export function nearbyForestSolids(pos,margin,boxes){
  if(pos.z> -1230||pos.z< -2190)return;
  const unique=new Set();
  visit(pos.x,pos.z,margin,margin,id=>{
    const bucket=blocks.get(id);
    if(bucket)for(const item of bucket)
      if(pos.y<item.high-.08&&pos.y+1.75>item.low)unique.add(item.collider);
  });
  for(const hit of unique)boxes.push(hit);
}
