import {articulacion as pivote,volumen} from './construccion.mjs';

const dedos=['Índice','Medio','Anular','Meñique'];
export const nombresDedos=[...dedos,'Pulgar'];
export function crearMano(t,rig,p,s,id,{piel,medio,luz,articulacionMedia=medio,dedo=piel,una=luz,independientes=false}){
  const articulacion=t.eje??pivote;
  function perfil(nodo,color,filas,segmentos){
    t.pieza(nodo,volumen(filas.map(f=>f.map(x=>x/1000)),{segmentos}),color);
  }
  // -Y apunta a los dedos, -Z al índice. Las palmas se enfrentan en reposo.
  perfil(p,piel,[[-95,19,46,0,1],[-85,26,55],[-61,31,54],[-33,29,46],[-6,32,37],[14,28,32]],8);
  t.ovalo(p,medio,-s*.021,-.048,-.017,.019,.041,.027);
  function cadena(sufijo,x,z,alto){
    const base=rig['Nudillos'+sufijo]=articulacion(p,'Nudillos'+sufijo,x,-.083,z);
    const media=rig['Falanges'+sufijo]=articulacion(base,'Falanges'+sufijo,0,-alto,0);
    const final=rig['Yemas'+sufijo]=articulacion(media,'Yemas'+sufijo,0,-.029,0);
    return {base,media,final};
  }
  const comun=independientes?null:cadena(id,0,0,.041);
  dedos.forEach((nombre,i)=>{
    const dx=s*[0,.003,.001,-.003][i],dz=(i-1.5)*.026;
    const r=[.013,.014,.013,.0115][i],l=[.027,.033,.028,.019][i];
    const alto=i===3?.032:.041;
    const {base,media,final}=comun??cadena(nombre+id,dx,dz,alto);
    const x=comun?dx:0,z=comun?dz:0;
    for(const [nodo,len,radio,dy] of [[base,alto,r,comun?alto-.041:0],[media,.029,r*.93,0],[final,l,r*.86,0]]){
      const g=volumen([[-len-.003,radio*.58,radio*.61],[-len+.005,radio*.9,radio*.91],
        [-.005,radio,radio],[.003,radio*.86,radio*.87]],{segmentos:4});
      t.pieza(nodo,g.translate(x,dy,z),nodo===media?articulacionMedia:dedo);
    }
    t.ovalo(base,luz,x+s*r*.53,.001,z,.008,.011,.009);
    t.hoja(final,una,[[x+s*r*.88,-l+.003],[x+s*r*1.07,-l+.008],[x+s*r,-l+.017],
      [x+s*r*.83,-l+.018]],z,.012);
    articulacion(final,nombre+' '+id,x,-l,z);
  });
  const pulgar=rig['Pulgar'+id]=articulacion(p,'Pulgar'+id,-s*.015,-.029,-.032);
  perfil(pulgar,piel,[[-49,14,15,-s*25,-24],[-36,19,18,-s*21,-23],[-17,21,20,-s*11,-12],[6,13,14]],6);
  const punta=rig['YemaPulgar'+id]=articulacion(pulgar,'YemaPulgar'+id,-s*.025,-.042,-.024);
  perfil(punta,piel,[[-44,9,10,-s*8,5],[-38,13,14,-s*8,4],[-14,15,16,-s*5],[6,14,13]],6);
  t.ovalo(punta,una,-s*.007,-.032,-.009,.009,.011,.004);
}

export function flexionarDedo(rig,id,nombre,valor){
  if(!nombresDedos.includes(nombre)||!['L','R'].includes(id)||!Number.isFinite(valor))
    throw Error('Dedo, lado o flexión inválidos');
  const s=id==='L'?-1:1,cierre=Math.min(1,Math.max(0,valor));
  if(nombre==='Pulgar')oponerPulgar(rig,id,s,cierre);
  else flexionar(rig,nombre+id,s,cierre);
}

function flexionar(rig,sufijo,s,cierre){
  rig['Nudillos'+sufijo].rotation.z=-s*(.10+.98*cierre);
  rig['Falanges'+sufijo].rotation.z=-s*(.22+1.06*cierre);
  rig['Yemas'+sufijo].rotation.z=-s*(.14+1.03*cierre);
}
function oponerPulgar(rig,id,s,cierre){
  rig['Pulgar'+id].rotation.set(.22-.4*cierre,.07*s,-s*(.12+.55*cierre));
  rig['YemaPulgar'+id].rotation.set(-.23-1.36*cierre,0,s*.24*cierre);
}

export function cerrarMano(rig,id,s,cierre){
  if(rig['Nudillos'+id])flexionar(rig,id,s,cierre);
  else for(const nombre of dedos)flexionar(rig,nombre+id,s,cierre);
  oponerPulgar(rig,id,s,cierre);
}


