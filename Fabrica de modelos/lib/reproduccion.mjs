// La posición del cursor y el reloj de los efectos se separan al mantener una pose.
export function muestraEnTiempo({duracion=1,mantener=false,ciclo=false},segundos) {
  if(mantener && segundos>=duracion)return {fase:1,extra:segundos-duracion};
  const resto=segundos%duracion;
  return {fase:resto/duracion,extra:ciclo?segundos-resto:0};
}

export function aplicarFase(modelo,ficha,accion,fase,extra=0) {
  const {duracion,mantener}=ficha.poses[accion];
  modelo.posar(accion,fase,duracion || mantener ? {tiempo:fase*(duracion??1)+extra} : undefined);
}
