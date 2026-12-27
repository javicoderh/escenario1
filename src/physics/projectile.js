// Primer cruce de dos recorridos en el mismo intervalo. El blanco puede
// atravesar la línea de tiro y salir por el otro lado entre dos cuadros.
export function firstCrossing(relative,travel,hitRadius){
  const gap=relative.lengthSq()-hitRadius**2;
  if(gap<=0)return 0;
  const lengthSq=travel.lengthSq(),along=relative.dot(travel);
  if(lengthSq<1e-12 || along>=0)return Infinity;
  const disc=along*along-lengthSq*gap;
  return disc<0?Infinity:gap/(-along+Math.sqrt(disc));
}
