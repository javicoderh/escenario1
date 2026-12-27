// El acento de la fase 0,5 puede separar una carga larga de un retorno corto.
// Usar el mismo reloj al arrastrar el cursor y al reanudar la reproducción.
export function tiempoDeFase({duracion=1,tiempoFaseMedia},fase){
  if(tiempoFaseMedia==null)return fase*duracion;
  return fase<=.5?2*fase*tiempoFaseMedia:tiempoFaseMedia+(2*fase-1)*(duracion-tiempoFaseMedia);
}

// La posición del cursor y el reloj de los efectos se separan al mantener una pose.
export function muestraEnTiempo({duracion=1,mantener=false,ciclo=false,tiempoFaseMedia},segundos) {
  if(mantener && segundos>=duracion)return {fase:1,extra:segundos-duracion};
  const resto=segundos%duracion;
  let fase=resto/duracion;
  if(tiempoFaseMedia!=null)fase=resto<=tiempoFaseMedia
    ? .5*resto/tiempoFaseMedia
    : .5+.5*(resto-tiempoFaseMedia)/(duracion-tiempoFaseMedia);
  return {fase,extra:ciclo?segundos-resto:0};
}

export function aplicarFase(modelo,ficha,accion,fase,extra=0,combinacion='',controles) {
  const pose=ficha.poses[accion];
  const opciones=pose.duracion || pose.mantener || controles ? {...controles,tiempo:tiempoDeFase(pose,fase)+extra} : undefined;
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
