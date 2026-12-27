// Las curvas de Blender se expresan en segundos a velocidad de autoría.
export const ritmoAtaque=2;
export const gestos={
  pinza:{nombre:'Pinza de amarre',tipo:'physical',dano:84,aviso:.65,activo:.3,recobro:.85,
    alcance:2.9,arco:95*Math.PI/180,empuje:1.12},
  carrera:{nombre:'Carrera de costado',tipo:'physical',dano:136,aviso:1.1,activo:1.5,recobro:1.35,
    recarga:8,alcance:9,velocidad:6,ancho:2.4,fijar:.67,empuje:1.82},
  campanada:{nombre:'Octava campanada',tipo:'magic',dano:152,aviso:1.35,activo:0,recobro:1.8,
    recarga:10,alcance:10,velocidad:6,ancho:.7,abertura:Math.PI/4,empuje:1.46},
  chorro:{nombre:'Chorro de sal',tipo:'magic',dano:80,aviso:.9,activo:0,recobro:.9,
    recarga:5,alcance:16,velocidad:11,empuje:.83},
  choque:{nombre:'Aturdido',aviso:0,activo:0,recobro:2.5},
};
// En partida y en el visor los avisos, impactos y recargas usan segundos
// reales. Acelerar el recorrido en la misma proporción conserva el alcance.
function acelerar(gesto){
  const a={...gesto};
  for(const clave of ['aviso','activo','recobro','recarga','fijar']){
    if(clave in a)a[clave]/=ritmoAtaque;
  }
  if(a.velocidad)a.velocidad*=ritmoAtaque;
  return a;
}
export const ataques={
  pinza:acelerar(gestos.pinza),
  carrera:acelerar(gestos.carrera),
  campanada:acelerar(gestos.campanada),
  chorro:acelerar(gestos.chorro),
  choque:gestos.choque,
};
export const duracion=a=>a.aviso+a.activo+a.recobro;
export const liberacion=2.4;
export const faseCorte=(t,pinza=ataques.pinza)=>{
  const u=Math.max(0,Math.min(1,(t-pinza.aviso)/pinza.activo));
  return u*u*(3-2*u);
};
