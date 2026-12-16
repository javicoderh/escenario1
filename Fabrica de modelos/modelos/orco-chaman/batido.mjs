import {MathUtils} from 'three';
import {elevacionAla} from '../../lib/alas.mjs';

// La cadena ya nace inclinada unos 34° en la raíz y 18° en la muñeca.
// Las rotaciones de cada tramo se suman. El último tramo invierte el giro
// después del hombro y cambia la curvatura sin deformar las plumas.
export function batirAlas(rig, {fase, peso, potencia, freno=0, avance=0, giro=0, inclinacion=0,
  mortal=null, lateral=0, rechazo=0, recepcion=0}) {
  if (peso <= 0 && mortal === null && !rechazo && !recepcion) return;
  const {lerp,clamp,smoothstep} = MathUtils;
  const recorrido = Math.sin(fase);
  const bajada = -Math.cos(fase);
  const recobro = (1 - bajada) * .5;
  const amplitud = .67 + .14 * potencia + .05 * freno;
  const retraso = .12 + .12 * potencia;
  for (const lado of ['L','R']) {
    const s = lado === 'R' ? 1 : -1;
    const hombro = rig['WingArm'+lado].rotation;
    const codo = rig['WingWrist'+lado].rotation;
    const punta = rig['WingFingers'+lado].rotation;
    const banco = clamp(giro * s, -.22, .22);
    // Compensar la inclinación del pecho al acelerar. En la bajada el ala
    // se abre y barre hacia el frente. Al subir se recoge hacia el dorso.
    const altura = -.33 - elevacionAla + amplitud * recorrido - .07 * potencia
      + banco * (.36 + .22 * recorrido);
    hombro.set(
      lerp(hombro.x, -.16 - .18 * avance + .68 * inclinacion + .12 * bajada, peso),
      lerp(hombro.y, -s * (.24 + .18 * avance + .17 * recobro - .14 * bajada + .07 * freno), peso),
      lerp(hombro.z, s * altura, peso));
    const flexion = .29 * Math.sin(fase - 1.06 - retraso) - .075;
    const extremo = .26 * Math.sin(fase - 1.54 - retraso) - .052;
    codo.set(
      lerp(codo.x, .15 * Math.cos(fase - .64), peso),
      lerp(codo.y, -s * (.04 + .38 * recobro - .09 * freno), peso),
      lerp(codo.z, s * flexion, peso));
    punta.set(
      lerp(punta.x, .22 * Math.cos(fase - 1.04), peso),
      lerp(punta.y, s * (.12 - .42 * recobro), peso),
      lerp(punta.z, s * extremo, peso));
    // Al despegar la pierna aporta el primer impulso. En la recepción se
    // recupera la apertura sin bajar de golpe todas las plumas a la vez.
    hombro.z += s * (.31 * rechazo - .23 * recepcion);
    codo.z += s * (.12 * rechazo + .14 * recepcion);
    punta.z += s * .13 * recepcion;
    if (mortal === null) continue;
    const f = mortal;
    const entrada = smoothstep(f, 0, .13);
    const pliegue = entrada * (1 - smoothstep(f, .69, .89));
    const interior = s * lateral;
    const abrir = Math.sin(Math.PI * smoothstep(f, .7, 1));
    const cierreCodo = smoothstep(f, .05, .24) * (1 - smoothstep(f, .74, .94));
    const cierrePunta = smoothstep(f, .11, .31) * (1 - smoothstep(f, .79, .99));
    hombro.y = lerp(hombro.y, -s * (1.12 + .11 * interior), pliegue);
    hombro.z = lerp(hombro.z, -s * (.65 + .12 * interior), pliegue) + s * .39 * abrir;
    codo.y = lerp(codo.y, -s * .64, cierreCodo);
    codo.z = lerp(codo.z, -s * .69, cierreCodo) + s * .21 * (pliegue - cierrePunta);
    punta.y = lerp(punta.y, -s * .46, cierrePunta);
    punta.z = lerp(punta.z, s * (.36 - .15 * interior), cierrePunta) - s * .26 * abrir;
    // Conservar la longitud de los segmentos y plegar las articulaciones.
    rig['WingArm'+lado].scale.setScalar(1);
  }
}
