import { MathUtils, Vector3 } from 'three';

const { clamp, damp, lerp, smoothstep } = MathUtils;
const STEP = 1 / 60;
const LOAD = 8 * STEP;
const TAU = 2 * Math.PI;
export const GRAVITY = 18;
export const SHAMAN = {
  mass: 110,                         // kg
  drive: 2680, brake: 3560,          // N durante el apoyo
  thrust: 2950,                      // N de propulsión horizontal
  lift: 110 * GRAVITY,               // sustentación media a carga nominal
  hover: 1.1,
};

// La cota de navegación se conserva para los lotos y los accesos. La pequeña
// excursión vertical de cada batido tiene velocidad y fuerza propias.
export function createShamanBody(state, mass = SHAMAN.mass) {
  const nominalLift = SHAMAN.lift * mass / SHAMAN.mass;
  const delta = new Vector3(), before = new Vector3(), previous = new Vector3();
  const view = { position: new Vector3(), heading: 0, phase: 0, beat: 0,
    support: .55, cadence: 1, flightPower: 0, flare: 0, compression: 0,
    lean: 0, offset: 0, generation: 0, push: 0, landing: 0, landingAge: 1 };
  let accumulator, phase, beat, cadence, support, power, flare, load;
  let heave, heaveVelocity, clearance, landingAge, landingDepth, lean, takeoffAge, reach;
  let lastPhase, lastBeat, lastOffset, lastHeave, lastHeading, charge, lastCharge, flying, grounded;
  let strideMultiplier, flightMultiplier, readyAngle;

  function snapshot() {
    previous.copy(state.position);
    lastHeading = state.heading;
    lastPhase = phase;
    lastBeat = beat;
    lastCharge = charge;
    lastOffset = heave + clearance;
    lastHeave = heave;
  }

  function reset(overWater = false) {
    accumulator = phase = beat = heave = heaveVelocity = 0;
    landingDepth = power = flare = lean = charge = reach = 0;
    takeoffAge = 1;
    landingAge = cadence = load = strideMultiplier = flightMultiplier = 1;
    support = .55;
    clearance = overWater ? SHAMAN.hover : 0;
    view.generation++;
    snapshot();
    interpolate(1);
  }

  function interpolate(alpha) {
    view.position.lerpVectors(previous, state.position, alpha);
    view.heading = lerp(lastHeading, state.heading, alpha);
    view.phase = lerp(lastPhase, phase, alpha) % 1;
    view.beat = lerp(lastBeat, beat, alpha);
    view.offset = lerp(lastOffset, heave + clearance, alpha);
    view.heave = lerp(lastHeave, heave, alpha);
    view.cadence = cadence;
    view.support = support;
    view.flightPower = power;
    view.flare = flare;
    view.lean = lean;
    const f = Math.min(1, landingAge / .34);
    const windup = lerp(lastCharge, charge, alpha);
    const u = windup > 0 ? 1 - windup / LOAD : 0;
    view.push = Math.max(smoothstep(u, .52, 1), 1-smoothstep(takeoffAge,0,.095));
    view.reach = reach;
    view.landingAge = landingAge;
    view.landing = Math.sin(Math.PI * f) * (1-f) * 1.7;
    view.compression = landingDepth * Math.sin(Math.PI * f) * (1 - f)
      + .115 * Math.sin(Math.PI * u) - .067 * view.push;
  }

  function advance(seconds, tick) {
    accumulator += Math.min(seconds, 3 * STEP);
    while (accumulator + 1e-10 >= STEP) {
      accumulator = Math.max(0, accumulator - STEP);
      snapshot();
      landingAge += STEP;
      takeoffAge += STEP;
      // Embarcar limpia este estado dentro del paso.
      if (!tick(STEP)) return;
    }
    interpolate(accumulator / STEP);
  }

  function wings(inFlight, onFloor, vertical, height, boost, mobility) {
    flying = inFlight;
    grounded = onFloor;
    strideMultiplier = mobility.groundSpeedMultiplier ?? 1;
    flightMultiplier = mobility.flightSpeedMultiplier ?? 1;
    const speed = state.velocity.length();
    const braking = flying && vertical < 0 ? 1 - smoothstep(height, .08, 2.4) : 0;
    flare = damp(flare, braking, 16, STEP);
    const effort = flying ? clamp(.35 + .4 * Math.max(0, vertical) +
      .24 * Math.min(1, speed / 12) + .27 * (flightMultiplier - 1) +
      .55 * flare + (boost ? .52 : 0), .25, 1) : 0;
    power = damp(power, effort, 10, STEP);
    const frequency = flying ? 1.08 + .72 * power : .35 + .13 * Math.min(speed / 5, 1);
    if (charge>0) beat=lerp(beat,readyAngle,STEP/(charge+STEP));
    else beat += TAU * frequency * STEP;
    // Con la raíz en sin(fase), su velocidad hacia abajo es -cos(fase).
    load = 1 - .84 * Math.cos(beat);
    if (!flying || boost) {
      heave = heaveVelocity = 0;
      return;
    }
    const lift = nominalLift * load;
    const stabilizer = -mass * (12 * heaveVelocity + 42 * heave);
    heaveVelocity += ((lift + stabilizer) / mass - GRAVITY) * STEP;
    heave += heaveVelocity * STEP;
  }

  function climb(velocity, vertical, height) {
    const target = Math.max(5 * vertical, -Math.sqrt(2 * 25 * Math.max(0, height)) - 1);
    const force = (target - velocity) * mass * 11;
    const max = 3300 * Math.max(flightMultiplier, Math.abs(vertical));
    // La recuperación conserva inercia. El frenado cerca del suelo abre las alas.
    const response = force > 0 ? Math.max(load, flare) : 1;
    const dv = clamp(force, -max, max) * response * STEP / mass;
    return Math.abs(velocity - target) < .008 ? target : velocity + dv;
  }

  // stepBoat sigue resolviendo el destino, los límites y las colisiones.
  // Solo cambia la fuerza con la que el cuerpo busca la velocidad deseada.
  function drive(velocity, target) {
    before.copy(velocity);
    const speed = velocity.length();
    const running = smoothstep(speed / strideMultiplier, 2.65, 6.2);
    // Espaciar los apoyos al pasar de carrera normal a sprint, también con Paso ígneo.
    const sprint = grounded ? smoothstep(speed / strideMultiplier, 4.6, 6.2) : 0;
    cadence = (lerp(.92, 1.88, smoothstep(speed, .1, 4.6)) + .28 * running - .20 * sprint)
      * Math.sqrt(strideMultiplier);
    // La longitud del apoyo debe caber entre los dos extremos de la zancada.
    support = Math.min(lerp(.56, .25, running), .79 * cadence / Math.max(.1, speed));
    const foot = (phase * 2 % 1) / (2 * support);
    const push = foot >= 1 ? 0 : (.72 + .55 * Math.sin(Math.PI * foot)) / Math.min(1, support * 2);
    const braking = target.dot(velocity) < velocity.lengthSq();
    // Al frenar un vuelo rápido el arrastre crece con la velocidad. Sigue
    // actuando si se toca tierra con impulso de las Alas de fuego.
    const drag = braking ? 10 * speed * speed : 0;
    const force = flying ? SHAMAN.thrust * flightMultiplier * load + drag :
      grounded ? ((braking ? SHAMAN.brake : SHAMAN.drive) * strideMultiplier + drag) * push : 1040;
    delta.subVectors(target, velocity).clampLength(0, force * STEP / mass);
    velocity.add(delta);
    const forward = -Math.sin(state.heading) * delta.x - Math.cos(state.heading) * delta.z;
    lean = damp(lean, clamp(forward / STEP * .005, -.13, .15), 10, STEP);
  }

  function moved(ground, onFloor, inFlight, verticalSpeed=0) {
    const distance = Math.hypot(state.position.x - previous.x, state.position.z - previous.z);
    // El tiempo restante hasta la recepción incorpora la pendiente bajo
    // el personaje. Preparar las piernas incluso si se suelta C muy cerca.
    const drop = ground===null ? Infinity : Math.max(0,state.position.y-ground);
    const arrival = verticalSpeed < 0 && !onFloor ?
      1-smoothstep(drop/Math.max(2,-verticalSpeed),.025,.21) : 0;
    reach = onFloor ? 0 : damp(reach,arrival,28,STEP);
    if (onFloor) {
      const speed = (before.length() + state.velocity.length()) * .5;
      const stride = Math.max(.48, speed / cadence);
      const turning = Math.abs(state.heading - lastHeading) / Math.PI;
      // Continuar hasta el siguiente apoyo incluso si un obstáculo corta el paso.
      const suspension = phase * 2 % 1 >= support * 2;
      phase += Math.min(.09, Math.max(distance / stride, turning, suspension ? STEP * cadence : 0));
    }
    if (!inFlight) {
      heave = heaveVelocity = clearance = 0;
    } else {
      const target = ground === null ? SHAMAN.hover : 0;
      clearance = damp(clearance, target, 8, STEP);
      if (ground !== null) heave = Math.max(heave, ground - state.position.y - clearance);
    }
  }

  function land(velocity) {
    const impulse = mass * Math.max(0, -velocity - heaveVelocity);
    landingDepth = clamp(impulse / 4250, .045, .33);
    landingAge = 0;
    takeoffAge = 1;
    phase = Math.round(phase * 2) / 2;
    lastPhase = phase;
    previous.y = state.position.y;
    lastHeave = lastOffset = 0;
    view.generation++;
  }

  reset();
  return { view, reset, advance, wings, climb, drive, moved, land,
    get offset() { return clearance + heave; },
    skim(height) {
      // Pasar de altura balística a cota marina sin sumar dos veces el
      // margen sobre el agua. A partir de aquí las alas sostienen al orco.
      clearance = clamp(height,0,SHAMAN.hover);
      heave = heaveVelocity = 0;
    },
    prepare() {
      charge = lastCharge = LOAD;
      landingAge=1;
      readyAngle = Math.PI*.5 + TAU*Math.round((beat-Math.PI*.5)/TAU);
    },
    pushOff() {
      takeoffAge=0;
      // Arrancar el batido en el extremo alto antes de empujar hacia abajo.
      beat=readyAngle;
    },
    release() {
      charge = charge <= STEP + 1e-8 ? 0 : charge - STEP;
      return charge === 0;
    },
    cancel() { charge = lastCharge = 0; },
  };
}
