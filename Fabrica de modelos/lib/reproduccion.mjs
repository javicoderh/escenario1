// La posición del cursor y el reloj de los efectos se separan al mantener una pose.
export function muestraEnTiempo({duracion=1,mantener=false,ciclo=false},segundos) {
  if(mantener && segundos>=duracion)return {fase:1,extra:segundos-duracion};
  const resto=segundos%duracion;
  return {fase:resto/duracion,extra:ciclo?segundos-resto:0};
}

export function aplicarFase(modelo,ficha,accion,fase,extra=0,combinacion='',controles) {
  const {duracion,mantener}=ficha.poses[accion];
  const opciones=duracion || mantener || controles ? {...controles,tiempo:fase*(duracion??1)+extra} : undefined;
  if(!combinacion)return modelo.posar(accion,fase,opciones);
  const estado=modelo.combinaciones?.[accion]?.[combinacion];
  if(!estado)throw Error('Combinación desconocida · '+accion+' · '+combinacion);
  modelo.posar(accion,fase,{...opciones,estado});
}

// Los hitos se conservan exactamente aunque no caigan sobre una división uniforme.
export function fasesDePose(ficha,accion,divisiones=0){
  const pose=ficha.poses[accion];
  const hitos=ficha.estandar?.estudios?.[accion]?.hitos??[];
  const fases=new Set([...pose.fases,...hitos.map(h=>h[0]),...(pose.ciclo?[0,1]:[])]);
  for(const lista of [pose.controles,pose.estados,pose.anclajes])
    for(const c of lista??[])if(Number.isFinite(c.fase)&&c.fase>=0&&c.fase<=1)fases.add(c.fase);
  if(divisiones)for(let i=0;i<=divisiones;i++)fases.add(i/divisiones);
  return [...fases].sort((a,b)=>a-b);
}
