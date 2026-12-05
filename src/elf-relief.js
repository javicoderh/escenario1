// Tessellate the traced outline in strips. Cutting at each outline vertex
// preserves hooked tips and concave edges; interior rows can bend with the rig.
export function tessellateRelief(contour, spacing, lanes, emit, quad) {
  const edges=contour.map(([x,y],i)=>{
    const [endX,endY]=contour[(i+1)%contour.length];
    return {x,y,dx:endX-x,dy:endY-y,endX};
  });
  const xs=[...new Set(contour.map(p=>p[0]))].sort((a,b)=>a-b);
  const cache=new Map();
  function index(x,y,back) {
    const key=[x,y.toFixed(4),Number(back)].join('/');
    if(cache.has(key))return cache.get(key);
    let squared=Infinity;
    for(const e of edges) {
      const px=x-e.x,py=y-e.y;
      const u=Math.min(1,Math.max(0,(e.dx*px+e.dy*py)/(e.dx**2+e.dy**2||1)));
      squared=Math.min(squared,(px-e.dx*u)**2+(py-e.dy*u)**2);
    }
    const id=emit(x,y,back,Math.sqrt(squared));
    cache.set(key,id);
    return id;
  }
  const at=(e,x)=>e.y+(x-e.x)*e.dy/e.dx;
  for(let i=1;i<xs.length;i++) {
    const left=xs[i-1],right=xs[i],middle=(left+right)/2;
    const active=edges.filter(e=>Math.min(e.x,e.endX)<middle&&Math.max(e.x,e.endX)>middle)
      .sort((a,b)=>at(a,middle)-at(b,middle));
    const slices=Math.ceil((right-left)/spacing);
    for(let pair=0;pair<active.length;pair+=2) {
      const top=active[pair],bottom=active[pair+1];
      for(const back of [false,true]) {
        let previous;
        for(let col=0;col<=slices;col++) {
          const x=left+(right-left)*col/slices;
          const row=Array.from({length:lanes+1},(_,j)=>
            index(x,at(top,x)+(at(bottom,x)-at(top,x))*j/lanes,back));
          if(previous)for(let j=1;j<=lanes;j++) {
            if(back)quad(previous[j-1],row[j-1],row[j],previous[j]);
            else quad(previous[j],row[j],row[j-1],previous[j-1]);
          }
          previous=row;
        }
      }
    }
  }
}
