import { MathUtils, Quaternion, Vector3 } from 'three';
import { onPier, terrainHeight, ISLAND, ISLAND_GRID } from '../island.js';
import { recobroSprint } from '../../Fabrica de modelos/lib/locomocion.mjs';
import { giroRemate } from '../../Fabrica de modelos/modelos/orco-chaman/coreografia.mjs';

const { clamp, lerp, smoothstep } = MathUtils;
const UP = new Vector3(0,1,0), DOWN = new Vector3(0,-1,0), X = new Vector3(1,0,0);
const sandal = {heel:.071,toe:.212,ankle:.163,halfWidth:.078,width:.184,yaw:.075};
export const dragonFoot = {heel:.079,toe:.24,ankle:.163,halfWidth:.115,width:.254,yaw:.17};

// El suelo visible interpola los triángulos de la cuadrícula de island-visual.
// Conservar la plataforma continua del muelle, incluidos los huecos entre tablas.
const half = ISLAND_GRID.segments / 2;
const step = ISLAND_GRID.size / ISLAND_GRID.segments;
const vertices = new Map();
function vertex(i,j) {
  const id = j * (ISLAND_GRID.segments+1) + i;
  if (!vertices.has(id)) vertices.set(id, terrainHeight(ISLAND.x + (i-half)*step, ISLAND.z + (j-half)*step));
  return vertices.get(id);
}

export function supportHeight(x,z) {
  const dx=x-ISLAND.x, dz=z-ISLAND.z, pier=onPier(x,z);
  if(dx*dx+dz*dz > ISLAND.radius**2)return pier?1.25:null;
  const u = dx/step+half, v = dz/step+half;
  const i = Math.floor(u), j = Math.floor(v);
  const b = vertex(i+1,j), c = vertex(i,j+1);
  const upper = u-i+v-j > 1;
  const a = upper ? vertex(i+1,j+1) : vertex(i,j);
  const h = a === null || b === null || c === null ? terrainHeight(x,z) :
    upper ? a + (b-a)*(j+1-v) + (c-a)*(i+1-u) : a + (b-a)*(u-i) + (c-a)*(v-j);
  return pier ? Math.max(1.25,h) : h;
}

function makeLeg(rig, side, sign) {
  const thigh = rig['Thigh'+side], shin = rig['Shin'+side], foot = rig['Foot'+side];
  return { thigh, shin, foot, sign, upper:shin.position.length(), lower:foot.position.length(),
    planted:false, pin:new Vector3(), normal:new Vector3(), goal:new Vector3(),
    orientation:new Quaternion(), yaw:0, swingStart:new Vector3(), lifting:false, pivotAge:0 };
}

// Orientación y centro del plano bajo cada suela, independientemente de la
// inclinación del cuerpo. Limitar la pendiente si una sonda sale del muelle.
function surface(leg, x, z, yaw, fallback, sole) {
  const {heel:HEEL,toe:TOE,halfWidth:HALF_WIDTH}=sole;
  const cx = Math.cos(yaw), sz = Math.sin(yaw);
  const h = supportHeight(x,z) ?? fallback;
  const sample = (dx,dz) => {
    const y = supportHeight(x+cx*dx+sz*dz,z-sz*dx+cx*dz);
    return y === null || Math.abs(y-h) > .14 ? h : y;
  };
  const front=sample(0,-TOE), back=sample(0,HEEL);
  const dx=(sample(HALF_WIDTH,0)-sample(-HALF_WIDTH,0))/(2*HALF_WIDTH);
  const dz=(back-front)/(HEEL+TOE);
  leg.normal.set(-cx*dx-sz*dz,1,sz*dx-cx*dz).normalize();
  const middle=Math.max(h,front+TOE*dz);
  if(sole!==dragonFoot)return middle;
  // Los dedos exteriores se abren más que el talón, sobre todo en pendientes diagonales.
  return Math.max(middle,sample(.105,-.144)-.105*dx+.144*dz,sample(-.105,-.144)+.105*dx+.144*dz);
}

export function createShamanFeet(rig,sole=sandal) {
  const {heel:HEEL,toe:TOE,ankle:ANKLE}=sole;
  const legs = [makeLeg(rig,'R',1), makeLeg(rig,'L',-1)];
  const hips = rig.Hips;
  const yawQ = new Quaternion(), rootInv = new Quaternion(), hipInv = new Quaternion();
  const q = new Quaternion(), plane = new Quaternion(), pitchQ = new Quaternion();
  const offset = new Vector3(), pivot = new Vector3(), hip = new Vector3();
  const line = new Vector3(), pole = new Vector3(), knee = new Vector3();
  const ankle = new Vector3();
  let generation = -1, stepping = null;

  function clear() {
    stepping=null;
    for (const leg of legs) leg.planted = leg.lifting = false;
  }

  function solve(leg,turn) {
    const { goal, thigh, shin, foot, sign, upper:a, lower:b } = leg;
    line.subVectors(goal,hips.position).applyQuaternion(hipInv).sub(thigh.position);
    const length = clamp(line.length(), Math.abs(a-b)+.001, a+b-.001);
    line.normalize();
    // Mantener la rodilla hacia delante incluso al caminar hacia atrás.
    pole.set(sign*.29,0,-1).applyAxisAngle(UP,turn).applyQuaternion(hipInv);
    pole.addScaledVector(line,-pole.dot(line)).normalize();
    const along = (a*a+length*length-b*b)/(2*length);
    knee.copy(line).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
    line.multiplyScalar(length).sub(knee).normalize();
    thigh.quaternion.setFromUnitVectors(DOWN,knee.normalize());
    q.copy(thigh.quaternion).invert();
    shin.quaternion.setFromUnitVectors(DOWN,line.applyQuaternion(q));
    foot.quaternion.copy(shin.quaternion).invert().multiply(q).multiply(hipInv).multiply(leg.orientation);
  }

  function plant(group, motion, speed, forward, lateral, stance, sprint, swing, dt, footwork=null) {
    if (motion.generation!==generation) { clear(); generation=motion.generation; }
    const root=group.position;
    // El muestreo del bastón interpola cuaterniones y puede cambiar la
    // representación Euler del mismo rumbo al pasar de 90 grados.
    const heading=swing || sole===dragonFoot ? 2*Math.atan2(group.quaternion.y,group.quaternion.w) : motion.heading;
    yawQ.setFromAxisAngle(UP,heading);
    rootInv.copy(yawQ).invert();
    const gait=smoothstep(speed,.04,1.1);
    const stride=Math.min(.395,speed*motion.support/(2*motion.cadence));
    const guard=stance*(1-gait);
    const stationary=gait<.04 && !swing && !motion.push && !footwork;
    if (!stationary) stepping=null;
    let maxHeight=Infinity;
    // Los gestos del bastón ya calculan el paso de ataque. Conservar la
    // trayectoria local del pie móvil y corregir solo su plano de apoyo.
    const attack=swing ? swing.bodyPhase ?? swing.phase : 0;
    const turn=giroRemate(swing);
    const action=smoothstep(attack,0,turn ? .09 : .15)*(1-smoothstep(attack,.79,1));
    const run=sprint*gait*smoothstep(forward,.55,.98)*(1-action)*(1-motion.push);
    // Amortiguar el rebote del ciclo de la fábrica sin quitar la suspensión.
    hips.position.y+=.022*run*Math.sin(4*Math.PI*motion.phase);
    for (const leg of legs) {
      const {sign:s,goal,thigh,shin,foot,pin,orientation}=leg;
      const phase=(motion.phase+(s<0?.5:0))%1;
      const support=motion.support;
      const contact=phase<support || gait<.04;
      const f=contact ? Math.min(1,phase/support) : (phase-support)/(1-support);
      const width=lerp(sole.width,sole===dragonFoot ? .167 : .146,sprint*gait)+.037*guard;
      const swingPhase=contact?0:Math.sin(Math.PI*f);
      const reach=contact?1-2*f:-Math.cos(Math.PI*f);
      const across=Math.min(stride,.29);
      const toeAngle=contact ? .14*(1-smoothstep(f,0,.28))-.48*smoothstep(f,.56,1) :
        lerp(-.48,.14,smoothstep(f,.16,.91))-.52*sprint*swingPhase;
      let pitch=gait*toeAngle*forward-.40*motion.push;
      let lift=gait*swingPhase*(.098+sprint*.29)*(1+.25*Math.cos(Math.PI*f));
      let yaw=heading-s*sole.yaw;
      goal.set(s*width+across*lateral*reach,0,s*(.024+.14*guard)-stride*forward*reach);
      if(run>0) {
        // El apoyo empieza cerca de la cadera y termina detrás. En el aire
        // el talón sigue hacia atrás antes de pasar bajo la rodilla.
        let z=stride*(.40-reach);
        let angle=-.064*(1-smoothstep(f,0,.22))-.54*smoothstep(f,.55,1);
        if(!contact) {
          recobroSprint(ankle,f);
          angle=.75*ankle.z;
          // El taller da la posición del tobillo. Descontar el giro de la
          // sandalia que se vuelve a aplicar al alinear la suela con el suelo.
          const pivotZ=angle>0?HEEL:-TOE;
          const roll=pivotZ*(1-Math.cos(angle))+ANKLE*Math.sin(angle);
          const extension=ankle.x*(1+.12*smoothstep(f,.56,.84));
          const free=smoothstep(f,0,.12)*(1-smoothstep(f,.85,1));
          z=lerp(z,extension-roll,free);
          // Recobro bajo en el centro, extensión frontal antes de aterrizar.
          const height=ankle.y*(1-.38*smoothstep(f,.14,.42)*(1-smoothstep(f,.60,.84)));
          lift=lerp(lift,height,run);
        }
        goal.z=lerp(goal.z,z*forward,run);
        pitch=lerp(pitch,angle*forward,run);
      }
      if(action>0) {
        offset.copy(foot.position).applyQuaternion(shin.quaternion).add(shin.position)
          .applyQuaternion(thigh.quaternion).add(thigh.position)
          .applyQuaternion(hips.quaternion).add(hips.position);
        lift=lerp(lift,Math.max(0,offset.y-ANKLE),action);
        goal.lerp(offset,action);
        goal.y=0;
        pitch*=1-action;
        // La segunda resolución sobre terreno no debe deshacer la vuelta
        // de la rodilla y la sandalia que sostienen al chamán.
        yaw+=turn-s*.10*action;
      }
      if(footwork){
        const step=footwork[s>0?'R':'L'];
        goal.set(step.x,0,step.z);
        yaw=heading+step.yaw;
        lift=step.height;
        pitch=step.pitch;
      }
      goal.applyQuaternion(yawQ).add(root);
      const allowPin=contact && !swing && !footwork;
      if(allowPin) {
        const angle=yaw-leg.yaw;
        const drift=Math.hypot(pin.x-goal.x,pin.z-goal.z);
        const adjust=leg.planted && drift<=.38 && (Math.abs(angle)>.24 || drift>.065);
        if(!leg.planted || drift>.38 || (!stationary && (Math.abs(angle)>.61 || drift>.26))) {
          pin.copy(goal);
          leg.yaw=yaw;
        }
        leg.planted=true;
        leg.lifting=false;
        // Girar en el sitio cambiando de apoyo. Mientras se mueve una
        // sandalia, la otra conserva su posición y rumbo en el mundo.
        if(stationary && !stepping && adjust) {
          stepping=leg;
          leg.pivotAge=0;
        }
        if(stepping===leg) {
          leg.pivotAge=Math.min(1,leg.pivotAge+dt/.155);
          const f=smoothstep(leg.pivotAge,0,1);
          lift+=.069*Math.sin(Math.PI*f);
          goal.lerp(pin,1-f);
          yaw=lerp(leg.yaw,yaw,f);
          if(leg.pivotAge===1) {
            pin.copy(goal);
            leg.yaw=yaw;
            stepping=null;
          }
        } else {
          goal.copy(pin);
          yaw=leg.yaw;
        }
      } else {
        if(leg.planted && !contact) {
          leg.swingStart.subVectors(pin,goal);
          leg.lifting=true;
        }
        // En sprint soltar la punta al terminar el apoyo. Retener el anclaje
        // durante el recobro acorta la extensión posterior del talón.
        if(leg.lifting && !contact) goal.addScaledVector(leg.swingStart,(1-run)*(1-smoothstep(f,0,.42)));
        else leg.lifting=false;
        leg.planted=false;
      }
      const ground=surface(leg,goal.x,goal.z,yaw,root.y,sole);
      goal.y=clamp(ground,root.y-.22,root.y+.22)+lift;
      plane.setFromUnitVectors(UP,leg.normal).multiply(q.setFromAxisAngle(UP,yaw));
      orientation.copy(plane).multiply(pitchQ.setFromAxisAngle(X,pitch));
      // Rodar sobre el talón al recibir y sobre la punta durante el rechazo.
      const edge=pitch>0?HEEL:-TOE;
      pivot.set(0,0,edge).applyQuaternion(plane);
      goal.add(pivot).sub(offset.set(0,-ANKLE,edge).applyQuaternion(orientation));
      goal.sub(root).applyQuaternion(rootInv);
      orientation.premultiply(rootInv);
      hip.copy(thigh.position).applyQuaternion(hips.quaternion);
      const distXZ=(hip.x+hips.position.x-goal.x)**2+(hip.z+hips.position.z-goal.z)**2;
      const limit=goal.y-hip.y+Math.sqrt(Math.max(0,(leg.upper+leg.lower-.002)**2-distXZ));
      // La pierna libre puede alcanzar su extensión sin arrastrar la pelvis.
      maxHeight=Math.min(maxHeight,contact?limit:lerp(limit,Math.max(limit,hips.position.y),run));
    }
    hips.position.y=Math.max(hips.position.y-.15,Math.min(hips.position.y,maxHeight));
    hipInv.copy(hips.quaternion).invert();
    for(const leg of legs)solve(leg,turn);
  }
  return {plant,clear};
}
