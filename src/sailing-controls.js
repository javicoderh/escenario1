import * as THREE from 'three';
import { createBoatState, setBoatDestination, stepBoat, relocateBoat, BOAT_SPEED } from './boat-motion.js';
import { createOrbControls } from './orb-controls.js';
import { createCharacterTravel, RUN_SPEED, SPRINT_SPEED } from './character-motion.js';
import { ALBA_START, MOORING, groundHeight, islandObstacles } from './island.js';
import { supportHeight } from './physics/shaman-feet.js';

export const TELEPORT_CAMERA_SPEED = 130;
const CHARACTER_MIN_DISTANCE = .85, BOAT_MIN_DISTANCE = 7, MAX_DISTANCE = 32;

export function createSailingControls(camera, canvas, lotus, onStatus, onOrbChange, onAttackOrder, getAimPoint, focusScope=canvas, classId) {
  const state = createBoatState(lotus), keys = new Set();
  const characterState=state;
  const character = createCharacterTravel(state, classId);
  const surfaceAt = character.usesBodyPhysics ? supportHeight : groundHeight;
  let verticalInput = 0, currentLotuses = [];
  let islandEnabled=false,running=false,jumpHeight=1,boatUnlocked=true;
  const raycaster = new THREE.Raycaster(), sea = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3(), mouse = new THREE.Vector2(), cameraTarget = new THREE.Vector3(), desiredCamera = new THREE.Vector3();
  let enabled = false, dragging = false, lastX = 0, lastY = 0, idleLook = 10;
  let yaw = state.heading + .25, pitch = .32, distance = 12, desiredDistance = 12;
  let surfaceHeight = 0, cameraHeight = 0, cameraTransfer = null;
  let shoulder=0;
  let vista=null;
  let returnFromTree=false,frameSeat=false,climbOrbit=0,manualOrbit=false;
  const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const followTarget = new THREE.Vector3();
  const headOffset = new THREE.Vector3(0, 1.65, 0);
  const helm = new THREE.Vector2();
  let aimPoint = null;
  let combatFlight=false;
  let companion=null,waypoints=[];
  const forwardInput = () => Number(keys.has('KeyW')) - Number(keys.has('KeyS')) - helm.y;
  const sidewaysInput = () => Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + helm.x;
  const sprinting = () => running || keys.has('ShiftLeft') || keys.has('ShiftRight');
  const climbInput = () => verticalInput || Number(keys.has('KeyF')) - Number(keys.has('KeyC'));
  function targetHeading(point) {
    if (!point || !character.active) return null;
    const dx=state.position.x-point.x, dz=state.position.z-point.z;
    return Math.hypot(dx,dz)>.01 ? Math.atan2(dx,dz) : state.heading;
  }
  function movementDirection(bearing) {
    const forward=forwardInput(), sideways=sidewaysInput();
    return {x:-Math.sin(bearing)*forward+Math.cos(bearing)*sideways,
      z:-Math.cos(bearing)*forward-Math.sin(bearing)*sideways};
  }
  function jump() {
    if (!enabled || !sailingActive || state.transit) return false;
    if(companion){companion.jump();return true;}
    const bearing=targetHeading(getAimPoint ? getAimPoint() : aimPoint);
    // Con objetivo el eje es el enemigo. En sprint libre es la cámara, igual que al correr.
    let direction=null;
    if(bearing!==null) direction=movementDirection(bearing);
    else if((character.grounded || (character.usesBodyPhysics && character.flying)) && sprinting()){
      direction=movementDirection(yaw);
      if(!direction.x && !direction.z && state.destination) direction=state.velocity;
    }
    return character.jump(direction,jumpHeight);
  }
  let lookGesture = null, sailingActive = true, preservedMovement = false;
  function startCameraTransfer(displacement) {
    keys.clear(); helm.set(0, 0); dragging = false; lookGesture = null;
    const offset = displacement.clone().negate();
    if (cameraTransfer) offset.add(cameraTransfer.offset);
    const length = offset.length(), duration = Math.max(.45, length / TELEPORT_CAMERA_SPEED + .28);
    const ramp = Math.min(.28, duration / 2);
    cameraTransfer = { offset, initialOffset: offset.clone(), elapsed: 0,
      length, duration, ramp, speed: length / (duration - ramp) };
  }
  const orb = createOrbControls(camera, canvas, state, onStatus, displacement => {
    character.arrive(state.position.y);
    startCameraTransfer(displacement);
  }, onOrbChange);
  const clear = () => { vista=null;keys.clear(); verticalInput=0;running=false; helm.set(0, 0); dragging = false; lookGesture = null; orb.cancelAim(); };
  let gameHasKeyboard=false;
  const insideGame=element=>element===canvas || !!focusScope.contains?.(element);
  const trackGameClick=event=>{
    gameHasKeyboard=insideGame(event.target);
    if(!gameHasKeyboard) clear();
  };
  const keydown = event => {
    const focused=document.activeElement;
    // Clicking a label, an empty HUD area or a disabled control can focus the body.
    if (!enabled || (!insideGame(focused) && !(gameHasKeyboard && focused===document.body)) ||
      focused?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])') ||
      event.ctrlKey || event.metaKey || event.altKey) return;
    if(state.transit){if(event.code==='Escape')stop();event.preventDefault();return;}
    if(character.sakura){
      if(['KeyW','KeyS','KeyF','KeyC'].includes(event.code)){
        event.preventDefault();keys.add(event.code);
      }
      return;
    }
    if((character.active||companion)&&['ShiftLeft','ShiftRight'].includes(event.code)){event.preventDefault();keys.add(event.code);return;}
    if ((character.active||companion) && ['Space','KeyF','KeyC'].includes(event.code)) {
      event.preventDefault();
      if (sailingActive) { if(event.code==='Space') {if(!event.repeat)jump();} else keys.add(event.code); }
      return;
    }
    if (orb.keydown(event)) { dragging = false; lookGesture = null; return; }
    if (sailingActive && ['KeyW','KeyA','KeyS','KeyD'].includes(event.code)) {
      if (!keys.size || state.destination) onStatus(character.active
        ? 'En movimiento · clic derecho en un enemigo para apuntar'
        : 'Al timón · clic derecho para marcar otro destino');
      event.preventDefault(); keys.add(event.code);
    }
    if (event.code === 'Escape') { gameHasKeyboard=false; stop(); canvas.blur(); }
  };
  const keyup = event => keys.delete(event.code);
  function holdGround() {
    waypoints=[];
    character.cancelCharge();
    character.cancelReturn(); state.destination = null; state.velocity.set(0, 0, 0);
  }
  function stop() {
    holdGround();
    clear();
    companion?.clear();
    onStatus(character.active?'Usa WASD o el timón para moverte':'Velero detenido · marca un destino o usa el timón');
  }
  function navigateTo(point) {
    if (!enabled || !sailingActive || state.transit || character.sakura) return false;
    if(companion){clear();companion.clear();setBoatDestination(companion.state,point);return true;}
    waypoints=[];
    clear(); character.cancelReturn(); setBoatDestination(state, point);
    onStatus('Navegando al destino · usa el timón para cambiar el rumbo');
    return true;
  }
  function navigateAtPointer(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    camera.updateMatrixWorld(); raycaster.setFromCamera(mouse, camera);
    sea.constant=-((companion?.state??state).position.y || 0);
    if (raycaster.ray.intersectPlane(sea, hit)) navigateTo(hit);
    else onStatus('Marca un destino en tu nivel, debajo del horizonte.');
  }
  const down = event => {
    if (!enabled) return;
    if(state.transit){event.preventDefault();return;}
    canvas.focus();
    if (lookGesture) { lookGesture.moved = true; return; }
    if (event.button === 2 && !orb.state.aiming && onAttackOrder?.(event)) {
      event.preventDefault();
      return;
    }
    if (orb.pointerdown(event)) { dragging = false; return; }
    if (event.button === 2) {
      event.preventDefault();
      navigateAtPointer(event);
      return;
    }
    if (event.button === 0) {
      dragging = true; lastX = event.clientX; lastY = event.clientY;
      lookGesture = { id: event.pointerId, touch: event.pointerType === 'touch', x: lastX, y: lastY, moved: false };
      canvas.setPointerCapture(event.pointerId);
    }
  };
  const move = event => {
    if (enabled) orb.pointermove(event);
    if (!enabled || !dragging || event.pointerId !== lookGesture?.id) return;
    if (Math.hypot(event.clientX - lookGesture.x, event.clientY - lookGesture.y) > 8) lookGesture.moved = true;
    if (lookGesture.touch && !lookGesture.moved) return;
    if(lookGesture.moved)frameSeat=false;
    yaw -= (event.clientX - lastX) * .006;
    if(character.sakura?.mode==='climb'&&lookGesture.moved){
      climbOrbit=yaw-state.heading;manualOrbit=true;
    }
    pitch = THREE.MathUtils.clamp(pitch + (event.clientY - lastY) * .004, .2, 1.2);
    lastX = event.clientX; lastY = event.clientY; idleLook = 0;
  };
  const up = event => {
    if (orb.pointerup(event)) return;
    if (event.pointerId !== lookGesture?.id) return;
    const tap = !lookGesture.moved && Math.hypot(event.clientX - lookGesture.x, event.clientY - lookGesture.y) <= 8;
    const touch = lookGesture.touch;
    dragging = false; lookGesture = null;
    if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (tap && !onAttackOrder?.(event) && touch) navigateAtPointer(event);
  };
  const cancelPointer = event => {
    if (event.pointerId === lookGesture?.id) { dragging = false; lookGesture = null; }
    orb.pointercancel(event);
  };
  const context = event => { if (enabled) event.preventDefault(); };
  function zoom(factor) {
    vista=null;
    if(character.sakura?.mode==='climb')manualOrbit=true;
    const minimum = character.active && !companion ? CHARACTER_MIN_DISTANCE : BOAT_MIN_DISTANCE;
    desiredDistance = THREE.MathUtils.clamp(desiredDistance * factor, minimum, MAX_DISTANCE);
  }
  const wheel = event => {
    if (!enabled || event.ctrlKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? (canvas.clientHeight || 800) : 1;
    zoom(Math.exp(THREE.MathUtils.clamp(event.deltaY * unit, -150, 150) * .0015));
  };
  const visibility = () => { if (document.hidden) stop(); };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancelPointer);
  canvas.addEventListener('lostpointercapture', cancelPointer);
  canvas.addEventListener('contextmenu', context);
  canvas.addEventListener('wheel', wheel, { passive: false });
  const leaveFocus = event => {
    if (!insideGame(event.relatedTarget)) clear();
  };
  focusScope.addEventListener('blur', leaveFocus, true);
  document.addEventListener('pointerdown',trackGameClick,true);
  document.addEventListener('keydown', keydown); document.addEventListener('keyup', keyup);
  document.addEventListener('visibilitychange', visibility); window.addEventListener('blur', stop);
  function updateCamera(dt, snap = false, aimHeading = null, framing = 0) {
    const state=companion?.state??characterState;
    idleLook += dt;
    // Keep the camera-relative input basis stable while a key is held;
    // otherwise backward/sideways input and automatic yaw form a spiral.
    const autoFollow = !keys.size && !helm.lengthSq() && state.velocity.lengthSq() > .02;
    if(character.sakura?.mode==='climb'&&!dragging){
      // Conservar el ángulo elegido respecto al pecho al rodear la raíz.
      let turn=state.heading+climbOrbit-yaw;
      if(!manualOrbit){
        // Acercarse bajo el ramaje y recuperar la vista del asiento al coronar.
        const u=character.sakura.progress,seat=THREE.MathUtils.smoothstep(u,.79,.98);
        const canopy=THREE.MathUtils.smoothstep(u,.30,.52)*(1-seat);
        desiredDistance=4.6-1.95*canopy;
        pitch=THREE.MathUtils.damp(pitch,.23-.34*canopy,5,dt);
        turn+=Math.atan2(-Math.sin(yaw+turn),Math.cos(yaw+turn))*seat;
      }
      yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-3.6*dt));
    }else if(character.spot&&frameSeat&&!dragging){
      yaw+=Math.atan2(-Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-4*dt));
      pitch=THREE.MathUtils.damp(pitch,.23,5,dt);
      if(Math.abs(Math.sin(yaw*.5))<.005&&Math.abs(pitch-.23)<.01)frameSeat=false;
    }else if (!dragging && !orb.state.aiming && idleLook > 2.5 && (aimHeading!==null || autoFollow)) {
      const heading=aimHeading ?? state.heading;
      const difference = Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw));
      yaw += difference * (1 - Math.exp(-(aimHeading!==null ? 4 : 1.8) * dt));
    }
    const followingHero = character.active && !companion;
    if (!followingHero) desiredDistance = Math.max(BOAT_MIN_DISTANCE, desiredDistance);
    distance = THREE.MathUtils.damp(distance, desiredDistance, 10, dt);
    cameraHeight = snap ? surfaceHeight * .65 : THREE.MathUtils.damp(cameraHeight, surfaceHeight * .65, 3, dt);
    const eyeHeight=character.active ? .95 : 1.6;
    const closeUp = followingHero ? 1 - THREE.MathUtils.smoothstep(distance, CHARACTER_MIN_DISTANCE, 3.2) : 0;
    const pivot = followingHero ? character.motion?.position : null;
    followTarget.set(0, eyeHeight + cameraHeight, 0).lerp(headOffset, closeUp).add(pivot ?? state.position);
    // Al encadenar golpes en reposo, dejar el blanco a la vista junto al
    // hombro. La órbita manual, el zoom y el rumbo del timón siguen intactos.
    const automatic=followingHero && !dragging && idleLook>2.5 && !cameraTransfer &&
      !reducedMotion?.matches && !orb.state.aiming && !keys.size && !helm.lengthSq() && state.velocity.lengthSq()<.25;
    if(snap || !followingHero || cameraTransfer)shoulder=0;
    else if(sailingActive)shoulder=THREE.MathUtils.damp(shoulder,automatic?framing:0,7,dt);
    const frame=shoulder*THREE.MathUtils.smoothstep(distance,3.2,6);
    const angle = pitch - .2 * closeUp;
    const orbit=yaw+.32*frame;
    followTarget.x-=Math.sin(yaw)*.55*frame;
    followTarget.z-=Math.cos(yaw)*.55*frame;
    desiredCamera.set(Math.sin(orbit) * Math.cos(angle), Math.sin(angle), Math.cos(orbit) * Math.cos(angle))
      .multiplyScalar(distance*(1-.14*frame)).add(followTarget);
    // La ayuda mueve únicamente la cámara. Cualquier gesto devuelve el control.
    if(vista){
      vista.left-=dt;
      if(snap||cameraTransfer||!followingHero||!character.grounded||dragging||keys.size||
        helm.lengthSq()||state.destination||orb.state.aiming||vista.left<=0)vista=null;
      else{
        const w=reducedMotion?.matches?1:Math.min(THREE.MathUtils.smoothstep(6-vista.left,0,.62),
          THREE.MathUtils.smoothstep(vista.left,0,.65));
        desiredCamera.lerp(vista.eye,w);
        followTarget.lerp(vista.target,w);
      }
    }
    // At short range, world-space lag can put the camera inside a retreating character.
    const lag = followingHero ? THREE.MathUtils.smoothstep(distance, 2, BOAT_MIN_DISTANCE) : 1;
    const follow = 1 - lag * Math.exp(-7 * dt);
    if (snap) {
      cameraTransfer = null; camera.position.copy(desiredCamera); cameraTarget.copy(followTarget);
    } else if (cameraTransfer) {
      // Continue ordinary follow in the destination frame, then apply the same
      // decaying translation to the camera and its look target. Independent
      // interpolation can let the target cross the camera and flip the view.
      camera.position.sub(cameraTransfer.offset);
      camera.position.lerp(desiredCamera, follow);
      cameraTarget.copy(followTarget);
      cameraTransfer.elapsed = Math.min(cameraTransfer.duration, cameraTransfer.elapsed + dt);
      const { elapsed, duration, ramp, speed, length } = cameraTransfer;
      // Integrating smoothstep velocity gives short, continuous ramps and a
      // steady cruise. Position, velocity and acceleration match at each join.
      const rampDistance = u => speed * ramp * (u * u * u - .5 * u * u * u * u);
      const travelled = elapsed < ramp ? rampDistance(elapsed / ramp)
        : elapsed > duration - ramp ? length - rampDistance((duration - elapsed) / ramp)
        : speed * (elapsed - ramp / 2);
      const progress = length > 1e-8 ? THREE.MathUtils.clamp(travelled / length, 0, 1) : 1;
      cameraTransfer.offset.copy(cameraTransfer.initialOffset).multiplyScalar(1 - progress);
      camera.position.add(cameraTransfer.offset); cameraTarget.add(cameraTransfer.offset);
      if (elapsed >= duration) cameraTransfer = null;
    } else {
      camera.position.lerp(desiredCamera, follow); cameraTarget.copy(followTarget);
    }
    camera.lookAt(cameraTarget); camera.updateMatrixWorld();
  }
  return {
    state, stop, holdGround, orb, navigateTo, character,
    frameVista(eye,target){
      holdGround();clear();
      vista={eye,target,left:6};
    },
    get framingVista(){return !!vista;},
    followRoute(points){
      if(!points?.length||character.active||!navigateTo(points[0]))return false;
      state.velocity.set(0,0,0);
      waypoints=points.slice(1);return true;
    },
    visitSakura(hit){
      if(!enabled||!islandEnabled||companion||!character.visitSakura(hit,surfaceAt))return false;
      clear();orb.dismiss();returnFromTree=false;
      onStatus(character.flying?'Vuelo al lomo del sakura':'Hacia las raíces · El personaje subirá cinco pasos');
      return true;
    },
    leaveSakura(){
      if(!enabled||!character.sakura)return false;
      character.sakura.takeOff();
      canvas.focus();
      return true;
    },
    get manualMovement(){return !!(forwardInput() || sidewaysInput() || climbInput() || state.destination || character.returning || character.roll);},
    controlCompanion(value){
      if(companion===value)return;
      clear();character.cancelReturn();state.destination=null;state.velocity.set(0,0,0);
      companion?.clear();companion=value;
    },
    setIslandEnabled(value){islandEnabled=value;},
    setBoatUnlocked(value){
      boatUnlocked=value;
      if(!value){orb.dismiss();orb.setEnabled(false);returnFromTree=false;}
    },
    startInAlba(){
      this.startOnLand(ALBA_START,MOORING);
    },
    startOnLand({x,z},mooring){
      clear();orb.dismiss();cameraTransfer=null;companion=null;
      character.restoreLocation({
        player:{position:[x,surfaceAt(x,z),z],heading:0},
        vessel:{position:[mooring.x,0,mooring.z],heading:Math.PI},
        grounded:true,flying:false,
      });
      surfaceHeight=0;
      this.focus();
    },
    boardAtDock(landing){
      clear();orb.dismiss();cameraTransfer=null;companion=null;
      character.reset();
      relocateBoat(state,landing);
      state.heading=Math.PI;
      state.distance=0;surfaceHeight=0;
      this.setBoatUnlocked(true);
      this.focus();
    },
    setRunning(value){running=enabled&&sailingActive&&!!value;},
    get running(){return sprinting();},
    get fastFlight(){return character.flying && this.running && !!(forwardInput() || sidewaysInput() || climbInput());},
    toggleCharacter() {
      if(!boatUnlocked)return {allowed:false,reason:'Sigue el diario del Alba.'};
      if(enabled&&character.sakura){
        returnFromTree=true;
        this.leaveSakura();
        return {allowed:true,reason:'Despegando para volver al velero'};
      }
      if(!enabled || !sailingActive)return {allowed:false,reason:'Reanuda la navegación para desembarcar.'};
      const aboard=!character.active;
      const result=character.toggle(currentLotuses);
      if(result.allowed){clear();orb.dismiss();if(aboard){surfaceHeight=0;this.focus();}}
      onStatus(result.reason);return result;
    },
    jump,
    setVertical(value) { verticalInput=enabled && (sailingActive||character.sakura) && character.active ? Math.max(-1,Math.min(1,value)) : 0; },
    transitionTo(landing) {
      if(state.transit)return false;
      stop();orb.dismiss();cameraTransfer=null;
      state.transit={from:state.position.clone(),to:landing.clone(),elapsed:0,duration:2.4};
      return true;
    },
    transferTo(landing) {
      clear(); orb.dismiss();
      orb.state.jaunt = { from: state.position.clone(), to: landing.clone(), startedAt: orb.state.time };
      startCameraTransfer(relocateBoat(state, landing));
      character.arrive(landing.y);
    },
    setHelm(x, y) {
      if (!enabled || !sailingActive || state.transit || !Number.isFinite(x) || !Number.isFinite(y)) { helm.set(0, 0); return; }
      helm.set(x, y).clampLength(0, 1);
      if (helm.lengthSq()) {
        orb.cancelAim(); state.destination = null;
        for(const code of ['KeyW','KeyA','KeyS','KeyD'])keys.delete(code);
      }
    },
    zoom,
    setHeadPosition(position, dt) {
      // Filter the pose relative to the player, so travel and teleports don't move the pivot off the head.
      const motion=character.motion;
      hit.subVectors(position,motion?.position ?? state.position);
      hit.y-=motion?.heave ?? 0;
      headOffset.lerp(hit, 1 - Math.exp(-9 * dt));
    },
    getCameraState() { return { position: camera.position.toArray(), target: cameraTarget.toArray(),
      rotation: camera.quaternion.toArray(), transferring: !!cameraTransfer }; },
    selectOrb() { if(state.transit||character.sakura)return;canvas.focus(); dragging = false; lookGesture = null; orb.select(); },
    activateOrb() { if(state.transit||character.sakura)return;canvas.focus(); helm.set(0, 0); dragging = false; lookGesture = null; orb.activate(); },
    cancelOrb() { orb.cancelAim(); onStatus('Apuntado cancelado'); },
    teleportToOrb() { if(state.transit||character.sakura)return false;canvas.focus(); return orb.teleport(); },
    setSurfaceHeight(height) { surfaceHeight = height - (character.motion?.position.y ?? state.position.y); },
    focus() {
      yaw=character.spot?0:state.heading+(character.active?0:.25);pitch=character.spot?.23:.32;idleLook=0;
      if(character.spot)desiredDistance=4.6;
      updateCamera(1,true);
    },
    returnToLotus(point) {
      if(!boatUnlocked)return this.startInAlba();
      character.reset();
      orb.dismiss();
      const initial = createBoatState(point); Object.assign(state, initial); stop(); this.focus();
    },
    setEnabled(value, { preserveMovement = false } = {}) {
      if (value === enabled) return;
      enabled = value;
      if ((!value && preserveMovement) || (value && preservedMovement)) clear(); else stop();
      preservedMovement = !value && preserveMovement;
      orb.setEnabled(value && boatUnlocked);
    },
    update(dt, speed = BOAT_SPEED, playing = true, lotuses = [], activeSeconds = dt, target = getAimPoint?.(), meditating=false, approach=null, mobility={},framing=0) {
      jumpHeight=mobility.jumpHeightMultiplier??1;
      sailingActive = playing && !(meditating && character.active);
      if(!character.active || character.sakura || state.transit)combatFlight=false;
      orb.setEnabled(boatUnlocked && enabled && !meditating && !character.sakura);
      aimPoint = target;
      currentLotuses = lotuses;
      if (!playing) { keys.clear();running=false; verticalInput=0; helm.set(0, 0); dragging = false; lookGesture = null; }
      const navigationObstacles=character.active?lotuses:[...lotuses,...islandObstacles(islandEnabled)];
      orb.update(activeSeconds, playing, navigationObstacles);
      if (!enabled) return;
      const aimHeading=targetHeading(aimPoint);
      const input=movementDirection(aimHeading ?? yaw);
      const hadDestination = !!state.destination, wasReturning=character.returning;
      const inputScale = helm.lengthSq() ? Math.min(1,Math.hypot(input.x,input.z)) : 1;
      const manualSpeed = speed * inputScale;
      if(character.sakura){
        const was=character.sakura.mode,started=character.sakura.automatic;
        if(playing)character.stepSakura(dt,forwardInput()||verticalInput||-Number(keys.has('KeyC')),keys.has('KeyF'));
        const mode=character.sakura?.mode;
        if(started&&mode==='climb'&&!character.sakura.automatic){
          onStatus('Sujeto al sakura · W para trepar · S para bajar · F para despegar');
        }
        if(mode!==was){
          if(mode==='focus'){
            frameSeat=true;desiredDistance=4.6;
            onStatus('Mindfull Spot · Lomo del sakura · Shift para practicar Spirit');
          }else if(mode==='climb'){
            // Mantener la cámara del lado exterior de la corteza.
            manualOrbit=false;
            climbOrbit=Math.sin(yaw-state.heading)<0?-1.21:1.21;
            desiredDistance=4.75;
            onStatus(character.sakura.automatic?'Agarrándose al sakura · Cinco pasos automáticos':
              'Sakura · W para trepar · S para bajar · F para despegar');
          }else if(!mode){
            if(returnFromTree){
              returnFromTree=false;clear();
              onStatus(character.toggle(lotuses).reason);
            }else onStatus(character.flying?'Vuelo libre':'Al pie del sakura');
          }
        }
      }else if (sailingActive && state.transit) {
        const transit=state.transit;transit.elapsed=Math.min(transit.duration,transit.elapsed+dt);
        const u=transit.elapsed/transit.duration,s=u*u*(3-2*u);
        state.position.copy(transit.from).lerp(transit.to,s);
        if(u>=1){state.position.copy(transit.to);state.transit=null;character.arrive(state.position.y);}
      } else if (playing && character.active && (meditating || companion)) {
        if(sailingActive && companion)companion.move(movementDirection(yaw),dt,this.running,lotuses);
        // The hero can be hit while holding a stance or controlling the wargo.
        if(character.recoiling && !state.transit)
          character.step({x:0,z:0},dt,0,lotuses,0,islandEnabled?surfaceAt:()=>null,state.heading,mobility,islandEnabled);
      } else if (sailingActive && character.active) {
        const groundSpeed=(this.running ? SPRINT_SPEED : RUN_SPEED)*inputScale*(mobility.groundSpeedMultiplier??1);
        const flightMultiplier=character.flying ? (this.running ? 3 : 1)*(mobility.flightSpeedMultiplier??1) : 1;
        const chase=approach && !this.manualMovement && !orb.state.aiming;
        const pace=character.onLand ? groundSpeed : manualSpeed*flightMultiplier;
        const descend=chase && character.flying && islandEnabled &&
          (groundHeight(state.position.x,state.position.z)!==null || state.position.y>approach.groundY+.1);
        // Una entrada alta emplea la misma preparación, batido y frenada que F/C.
        // Devolver al suelo únicamente al combatiente que despegó al acercarse.
        if(this.manualMovement||character.returning)combatFlight=false;
        let vertical=descend ? -1 : climbInput()*flightMultiplier;
        if(chase && approach.flightY!=null){
          const dy=approach.flightY-state.position.y;
          if(character.grounded && dy>.18)combatFlight=true;
          vertical=Math.abs(dy)<.045?0:THREE.MathUtils.clamp(dy*.94,-1,1);
        }else if(combatFlight){
          if(character.grounded||groundHeight(state.position.x,state.position.z)===null)combatFlight=false;
          else vertical=-1;
        }
        character.step(chase ? approach : input,dt,chase ? Math.min(pace,approach.speed) : pace,lotuses,
          vertical,
          (x,z)=>islandEnabled?surfaceAt(x,z):null,aimHeading,mobility,islandEnabled);
      }
      else if (sailingActive) stepBoat(state, input, dt, manualSpeed, navigationObstacles);
      if(input.x||input.z||state.blocked||character.active||!hadDestination)waypoints=[];
      if(hadDestination&&!state.destination&&waypoints.length)setBoatDestination(state,waypoints.shift());
      if(wasReturning && !character.active) onStatus('A bordo · I para anclar y desembarcar');
      else if (!wasReturning && hadDestination && !state.destination && !input.x && !input.z) onStatus(state.blocked
        ? 'Un loto bloquea el rumbo · marca otro destino o usa el timón para rodearlo'
        : 'Destino alcanzado · el mar espera tu siguiente rumbo');
      updateCamera(dt,false,aimHeading,framing);
    },
    dispose() {
      stop();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', cancelPointer);
      canvas.removeEventListener('lostpointercapture', cancelPointer); canvas.removeEventListener('contextmenu', context);
      canvas.removeEventListener('wheel', wheel); focusScope.removeEventListener('blur', leaveFocus, true);
      document.removeEventListener('pointerdown',trackGameClick,true);
      document.removeEventListener('keydown', keydown); document.removeEventListener('keyup', keyup);
      document.removeEventListener('visibilitychange', visibility); window.removeEventListener('blur', stop);
    },
  };
}
