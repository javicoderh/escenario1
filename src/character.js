import * as THREE from 'three';
import { createNecromancerRegalia } from './necromancer-regalia.js';
import { createElfMesh } from './elf-mesh.js';
import { createLotusPose } from './character-lotus-pose.js';
import { JUMP_SPEED, RUN_SPEED, SPRINT_SPEED } from './character-motion.js';
import { crearModelo as createShaman } from '../Fabrica de modelos/modelos/orco-chaman/modelo.mjs';
import { fotogramas } from '../Fabrica de modelos/modelos/orco-chaman/locomocion.mjs';

export const CHARACTER_HOVER_CLEARANCE = 1.1;
const { clamp, damp, lerp, smoothstep } = THREE.MathUtils;
const TAU = Math.PI*2;
const elbowInterior = THREE.MathUtils.degToRad(50);
const elbowCos = Math.cos(elbowInterior), elbowSin = Math.sin(elbowInterior);

function animateLeg(rig, side, phase, {stride, gait, flight, jump, pelvisDrop, shift, roll, beat,
  support, forward, lateral, width, stagger, stanceDepth, tuck, pace}) {
  const contact=phase<support;
  const u=contact?phase/support:(phase-support)/(1-support);
  const sign=side==='R'?1:-1;
  // During stance the ankle travels backwards at ground speed. Ease it
  // forwards on the return stroke and solve the bent knee in the sagittal plane.
  // Match ground speed at both ends of the swing so the boot rolls through
  // toe-off and heel strike without a sudden reversal.
  const swingZ=1-2*u*u*(3-2*u)+2*(1-support)/support*u*(1-u)*(1-2*u);
  const stroke=contact?2*u-1:swingZ;
  const z=stanceDepth+sign*stagger+stride*stroke*forward;
  const x=sign*width-shift-Math.min(stride,.21)*stroke*lateral;
  const lift=contact?0:Math.sin(Math.PI*u)*(.075+stride*(.23+.165*pace))*(1+.28*Math.cos(Math.PI*u))*gait;
  const thighLength=.404, shinLength=.424;
  const hip=rig['Thigh'+side];
  const height=thighLength+shinLength-.004-pelvisDrop-lift+hip.position.x*Math.sin(roll);
  const planeHeight=Math.hypot(height,x);
  const reach=clamp(Math.hypot(planeHeight,z),.4,thighLength+shinLength-.001);
  const hipAngle=-Math.atan2(z,planeHeight)+Math.acos(clamp((thighLength**2+reach**2-shinLength**2)/(2*thighLength*reach),-1,1));
  const kneeAngle=Math.acos(clamp((reach**2-thighLength**2-shinLength**2)/(2*thighLength*shinLength),-1,1));
  const shin=rig['Shin'+side], foot=rig['Foot'+side];
  // A planted foot compensates for the hips shifting over the supporting leg.
  // In the air, the boot follows the hip and knee slightly later in the stroke.
  const trailingPhase=beat-.50+sign*.53;
  const trail=.06*Math.sin(beat*.43+sign);
  // Lotus rotates all three axes. Each locomotion pose must own the full joint rotation.
  hip.rotation.set(
    lerp(hipAngle,.04+sign*.10+.097*Math.sin(trailingPhase)+trail,flight)+jump*(.10+tuck*(.47+sign*.15)),0,
    lerp(Math.atan2(x,height)-roll,sign*(.046+.027*Math.sin(trailingPhase-.3)),flight));
  shin.rotation.set(lerp(-kneeAngle,-.45-sign*.12-.13*Math.sin(trailingPhase-.60)-trail,flight)-jump*(.12+.72*tuck),0,0);
  const toeRoll=contact ? .12*Math.max(0,1-u*4)-.22*smoothstep(u,.65,1) :
    lerp(-.22,.12,smoothstep(u,.1,.92));
  foot.rotation.set(
    lerp(-hipAngle+kneeAngle+toeRoll*gait*forward,-.24-.085*Math.sin(trailingPhase-1.05),flight)-jump*(.13+.15*tuck),0,
    lerp(-roll-hip.rotation.z,.035*Math.sin(trailingPhase-.8),flight));
}

export function createCharacter(renderer, classId = 'archer') {
  const necromancer=classId==='necromancer';
  const atlas=classId==='shaman' ? new URL('../Fabrica de modelos/modelos/orco-chaman/referencia.png',import.meta.url)
    : necromancer ? new URL('./assets/necromancer-atlas.jpg',import.meta.url) : new URL('./assets/elf-atlas.jpg',import.meta.url);
  const texture=renderer ? new THREE.TextureLoader().load(atlas.href) : null;
  if(texture) {
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  }
  const shaman=classId==='shaman' ? createShaman({textura:texture}) : null;
  shaman?.listo.catch(error=>console.warn('Se mantiene el chamán base.',error));
  const {mesh,rig,wingEdges}=shaman ?? createElfMesh(texture,necromancer);
  const regalia=necromancer ? createNecromancerRegalia(rig,texture) : null;
  rig.ThighL.rotation.order=rig.ThighR.rotation.order='ZXY';
  const group=shaman?.grupo ?? new THREE.Group();
  if(!shaman) group.name=necromancer?'Nigromante — elfa oscura':'Náyade — elfa alada';
  group.userData={entityId:'player',entityType:'character'};
  if(mesh) group.add(mesh);
  const restY=rig.Hips.position.y;
  const stowedBow=new THREE.Vector3(-.04,-.07,.23);
  const stowedRotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-.55));
  const gripTransform=new THREE.Matrix4(), chestInverse=new THREE.Matrix4();
  const gripPosition=new THREE.Vector3();
  const readyRotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2);
  const nockRest=rig.BowNock?.position.x;
  const aimDirection=new THREE.Vector3(), worldRotation=new THREE.Quaternion(), mountRotation=new THREE.Quaternion();
  const upright=new THREE.Vector3(0,1,0);
  const wandRest=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.42,0,.35));
  const shieldRest=new THREE.Quaternion().setFromEuler(new THREE.Euler(.12,-.22,.25));
  function orientInChestSpace(item, orientation) {
    item.parent.getWorldQuaternion(mountRotation).invert();
    rig.Chest.getWorldQuaternion(worldRotation);
    item.quaternion.copy(mountRotation).multiply(worldRotation).multiply(orientation);
  }
  const reach=new THREE.Vector3(), pole=new THREE.Vector3(), elbowDir=new THREE.Vector3(), handDir=new THREE.Vector3();
  const rotations=new THREE.Quaternion(), inverseArm=new THREE.Quaternion();
  const rollAxis=new THREE.Vector3(), rollRotation=new THREE.Quaternion();
  const arms={};
  for(const [side,sign] of [['L',-1],['R',1]]){
    const upper=rig['UpperArm'+side], forearm=rig['Forearm'+side], hand=rig['Hand'+side];
    arms[side]={upper,forearm,sign,upperRest:forearm.position.clone().normalize(),lowerRest:hand.position.clone().normalize(),
      upperLength:forearm.position.length(),lowerLength:hand.position.length()};
  }
  // Solve in chest space: each elbow bends on its own side even when the
  // torso banks, turns to aim or rotates through a directional roll.
  function reachWithOpenElbow(arm, target, weight) {
    const {upper,forearm,sign,upperRest,lowerRest,upperLength,lowerLength}=arm;
    reach.subVectors(target,upper.position);
    const distance=clamp(reach.length(),Math.abs(upperLength-lowerLength)+.001,upperLength+lowerLength-.001);
    reach.normalize();
    pole.set(sign,.24,.32).addScaledVector(reach,-reach.dot(pole)).normalize();
    const along=(distance**2+upperLength**2-lowerLength**2)/(2*distance);
    elbowDir.copy(reach).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,upperLength**2-along**2)));
    handDir.copy(reach).multiplyScalar(distance).sub(elbowDir).normalize();
    rotations.setFromUnitVectors(upperRest,elbowDir.normalize());
    upper.quaternion.slerp(rotations,weight);
    inverseArm.copy(upper.quaternion).invert();
    rotations.setFromUnitVectors(lowerRest,handDir.applyQuaternion(inverseArm));
    forearm.quaternion.slerp(rotations,weight);
  }
  function poseCastingArm(arm, forwardPitch, outwardSweep) {
    const {upper,forearm,sign,upperRest,lowerRest}=arm;
    // Chest space: -Y points down, -Z points forward. Tip the upper arm
    // toward the cast while keeping the elbow close to the ribs.
    elbowDir.set(sign*.17,-Math.cos(forwardPitch),-Math.sin(forwardPitch)).normalize();
    upper.quaternion.setFromUnitVectors(upperRest,elbowDir);
    // Measure the interior angle from elbow-to-shoulder to elbow-to-wrist.
    pole.set(sign*outwardSweep,0,-1);
    pole.addScaledVector(elbowDir,-pole.dot(elbowDir)).normalize();
    handDir.copy(elbowDir).multiplyScalar(-elbowCos).addScaledVector(pole,elbowSin);
    handDir.applyQuaternion(inverseArm.copy(upper.quaternion).invert());
    forearm.quaternion.setFromUnitVectors(lowerRest,handDir);
  }
  if(rig.Bow) {
    rig.Bow.position.copy(stowedBow);
    rig.Bow.quaternion.copy(stowedRotation);
  }
  const poseLotus=createLotusPose(rig);
  let draw=0, lotusProgress=0, staffStow=0, sprint=0;
  function restHandsOnKnees() {
    const weight=smoothstep(lotusProgress,.12,.93);
    const settle=smoothstep(lotusProgress,.48,.94);
    for(const arm of [arms.L,arms.R]) {
      gripPosition.set(arm.sign*lerp(.19,.23,settle),lerp(-.24,-.34,settle),lerp(-.25,-.16,settle));
      reachWithOpenElbow(arm,gripPosition,weight);
    }
  }
  let time=null, lastHeading=null, flight=0, jump=0, gait=0, phase=0, beat=0, bank=0;
  let athletic=0, wasJumping=false, landingTime=1, streamlining=0;
  return {group,
    ready:shaman?.listo,
    get staffContacts(){return shaman?.foco.userData.contactos;},
    get staffInHand(){return staffStow===0;},
    get inLotusPose() { return lotusProgress>0; },
    update(t,{mindfocus=false,seated=false,speed=0,velocity=null,heading=0,grounded=false,jumping=false,verticalSpeed=0,attacking=false,
      shooting=false,tension=0,recoil=0,aimPoint=null,fastFlight=false,parkourRoll=null,weapon='staff',staffStowed=false,possession=0,fusion=0,
      firePhase=0,groundSpeedMultiplier=1,swing=null}={}) {
      const first=time===null, dt=first?0:clamp(t-time,0,.1);
      if(!first && dt===0)return;
      time=t;
      lotusProgress=clamp(lotusProgress+dt*(mindfocus?1/1.55:-1/1.25),0,1);
      const drawTarget=Number((attacking&&!seated)||shooting);
      draw=first?drawTarget:clamp(draw+Math.sign(drawTarget-draw)*Math.min(Math.abs(drawTarget-draw),dt*3),0,1);
      const progress=parkourRoll?.progress ?? 0;
      const curl=smoothstep(progress,0,.15)*(1-smoothstep(progress,.84,1));
      const stance=smoothstep(draw,0,1)*(1-curl);
      const airborne=!(grounded||seated||jumping);
      const fast=Number(airborne && fastFlight && !parkourRoll);
      streamlining=first?fast:damp(streamlining,fast,7,dt);
      const rollPhase=smoothstep(progress,.12,.87);
      const gaitTarget=grounded&&!seated?smoothstep(speed,.02,1.0):0;
      flight=first?Number(airborne):damp(flight,Number(airborne),6,dt);
      jump=first?Number(jumping):damp(jump,Number(jumping),12,dt);
      const groundPose=Number(!seated && (grounded || jumping));
      athletic=first?groundPose:damp(athletic,groundPose,10,dt);
      landingTime=grounded&&wasJumping ? 0 : landingTime+dt;
      wasJumping=jumping;
      const landingPhase=Math.min(1,landingTime/.29);
      const compression=Math.sin(Math.PI*landingPhase)*(1-landingPhase)*.14;
      const tuck=jumping ? 1-smoothstep(Math.abs(verticalSpeed),0,JUMP_SPEED) : 0;
      gait=first?gaitTarget:damp(gait,gaitTarget,10,dt);
      const stepSpeed=grounded?speed/groundSpeedMultiplier:speed;
      const sprintTarget=smoothstep(stepSpeed,RUN_SPEED,SPRINT_SPEED);
      sprint=first?sprintTarget:damp(sprint,sprintTarget,13,dt);
      const pace=shaman?sprint:smoothstep(speed,2.7,SPRINT_SPEED);
      const cadence=shaman
        ? lerp(lerp(.93,30/fotogramas.caminata,smoothstep(stepSpeed,.12,RUN_SPEED)),30/fotogramas.sprint,sprint)*Math.sqrt(groundSpeedMultiplier)
        : 1.06+.77*smoothstep(speed,.12,2.7)+1.30*pace;
      phase=(phase+dt*cadence*gait)%1;
      const glide=clamp(speed/14,0,1);
      const wingTempo=lerp(2.15+.65*gait+.7*jump,4.4-glide*.8,flight);
      beat+=dt*(wingTempo+.29*Math.sin(.85*t)+.16*Math.sin(1.41*t));
      const wingStroke=lerp(.26+.085*gait+.16*jump,.64-.055*glide,flight)*(1-curl);
      const downstroke=Math.sin(beat)+.10*Math.sin(2*beat-.3);
      const wristBeat=Math.sin(beat-.68), tipBeat=Math.sin(beat-1.22);
      const turn=lastHeading===null?0:Math.atan2(Math.sin(heading-lastHeading),Math.cos(heading-lastHeading));
      bank=damp(bank,dt?clamp(turn/dt*.1,-.26,.26):0,5,dt);
      lastHeading=heading;
      const support=lerp(.55,.44,pace);
      const stride=Math.min(.408+.045*pace,speed*support/(2*cadence))*gait;
      // Express actual travel in the archer's frame, including sideways and reverse steps.
      const sin=Math.sin(heading), cos=Math.cos(heading);
      const moving=velocity && speed>.015;
      const forward=moving ? -(sin*velocity.x+cos*velocity.z)/speed : 1;
      const lateral=moving ? (cos*velocity.x-sin*velocity.z)/speed : 0;
      const hipYaw=-.52*lateral*stance*gait;
      const idle=(1-gait)*(1-flight)*(1-jump);
      const breath=Math.sin(1.62*t+.21*Math.sin(.50*t));
      const weightShift=Math.sin(.84*t+.38*Math.sin(.31*t));
      const stepSway=Math.sin(TAU*phase)*gait;
      const shift=.015*weightShift*idle+.029*stepSway;
      const roll=.019*weightShift*idle+.037*stepSway;
      // Lower the hips slightly at full extension so the longer step reaches the ground.
      const stepExtension=.018*smoothstep(stride,.28,.36)*Math.cos(TAU*phase)**2;
      const guard=necromancer ? athletic*(1-jump)*(.72+.28*stance) : 0;
      const staffGuard=shaman ? stance*athletic*(1-jump)*(1-lotusProgress)*(1-.74*gait) : 0;
      const drive=swing ? Math.sin(Math.PI*swing.phase)**2*(1-(swing.release??0)) : 0;
      const pelvisDrop=.13*guard+staffGuard*(.066+.024*drive)+(.016+.026*gait)*(1-flight)+athletic*(.060+.023*stance)*(1-.88*jump)
        +compression+.018*Math.cos(TAU*phase*2)*gait+.0055*breath*idle+stepExtension;
      // A downstroke lifts the body with a short delay. A slower drift changes
      // the altitude between strokes, independently of the controller and camera.
      const lift=-Math.sin(beat-.55)*(.058+.013*Math.sin(.97*t));
      const drift=.052*Math.sin(1.19*t+.57*Math.sin(.39*t))+.019*Math.sin(.71*t+1.2);
      rig.Hips.position.x=shift;
      rig.Hips.position.z=0;
      rig.Hips.position.y=restY-pelvisDrop+flight*(lift+drift)*(1-.30*glide);
      const pelvisTurn=Math.cos(TAU*phase-.22)*gait;
      rig.Hips.rotation.set(-flight*(.19+.11*glide+.55*streamlining)-.024*gait,hipYaw+pelvisTurn*.082-.24*staffGuard,roll+bank*flight);
      rig.Spine.rotation.set(-.018*breath-athletic*.06-.083*staffGuard-gait*(.045+.085*pace)*forward-compression*.65-.95*curl,
        0,-.68*roll-.065*lateral*gait);
      rig.Chest.rotation.y=-hipYaw-pelvisTurn*.12+idle*.024*weightShift-.17*tension+.07*recoil;
      if(necromancer) {
        rig.Chest.rotation.y+=.24+.11*tension;
        rig.Spine.rotation.x-=.08*guard;
      }
      rig.Chest.rotation.x=-.38*curl;
      rig.Head.rotation.set(-rig.Hips.rotation.x*.62-.74*curl,.032*Math.sin(t*.71),-rig.Hips.rotation.z*.5);
      if(shaman) {
        rig.Head.rotation.y+=.24*staffGuard;
        rig.Head.rotation.x+=.10*staffGuard;
      }
      if(necromancer) rig.Head.rotation.y-=.23;
      if(parkourRoll){
        // Convert the fixed world-space tumble axis into the target-facing body frame.
        const {x,z}=parkourRoll.direction;
        rollAxis.set(z*cos+x*sin,0,z*sin-x*cos);
        rig.Hips.quaternion.premultiply(rollRotation.setFromAxisAngle(rollAxis,TAU*rollPhase));
      }
      const legs={stride,gait,flight,jump,pelvisDrop,shift,roll,beat,support,tuck,pace,
        forward:Math.cos(hipYaw)*forward-Math.sin(hipYaw)*lateral,
        lateral:Math.cos(hipYaw)*lateral+Math.sin(hipYaw)*forward,
        width:necromancer ? athletic*.05+guard*.23*(1-.67*gait) : athletic*(.043+.040*stance)+.035*staffGuard,
        stagger:necromancer ? 0 : athletic*(.018+.055*stance)+.089*staffGuard,
        stanceDepth:necromancer ? -athletic*.025-guard*.31*(1-.55*gait) : -.038*staffGuard};
      for(const [side,sign] of [['R',1],['L',-1]]) {
        const legPhase=(phase+(side==='L'?.5:0))%1;
        animateLeg(rig,side,legPhase,legs);
        rig['Thigh'+side].rotation.x=lerp(rig['Thigh'+side].rotation.x-.15*streamlining,2.54+sign*.06,curl);
        rig['Thigh'+side].rotation.z=lerp(rig['Thigh'+side].rotation.z,sign*.25,curl);
        rig['Shin'+side].rotation.x=lerp(rig['Shin'+side].rotation.x,-2.69,curl);
        rig['Foot'+side].rotation.x=lerp(rig['Foot'+side].rotation.x,-.55,curl);
        const swing=Math.cos(TAU*legPhase)*gait*forward;
        const followingSwing=Math.cos(TAU*legPhase-.44)*gait;
        const bow=side==='L';
        const arm=rig['UpperArm'+side], elbow=rig['Forearm'+side], wrist=rig['Hand'+side];
        const follow=beat+sign*.29;
        const relax=idle*(.041*breath+sign*.028*weightShift);
        arm.rotation.set(-(.36+.33*pace)*swing+.04*Math.sin(TAU*legPhase)*gait+relax+flight*(-.14+.095*Math.sin(follow)),
          sign*(.042*followingSwing+.036*idle*weightShift+.060*flight*Math.sin(follow-.5)),
          sign*(.43-.14*gait+.026*breath*idle+.03*followingSwing+jump*(.10+.10*tuck)+flight*(.11+.068*Math.sin(follow-.34))));
        elbow.rotation.set(.62+(.24+.34*pace)*gait+Math.max(0,-followingSwing)*.16+jump*(.15+.16*tuck)
          +idle*(.04-.032*breath)+flight*(.14+.087*Math.sin(follow-.78))+.30*curl,0,
          -sign*((bow?1.55:1.18)-.22*gait+.10*curl));
        wrist.rotation.set(.06-.12*gait+.065*followingSwing
          +.024*idle*Math.sin(1.62*t-.5)+.054*flight*Math.sin(follow-1.15),
          sign*(.032*idle*weightShift+.047*flight*Math.sin(follow-.87)),
          sign*(.025*followingSwing+.029*flight*Math.sin(follow-1.2)));
        wrist.rotation.x=lerp(wrist.rotation.x,bow?-1.50:-.35,stance);
        // The open shoulder leads each stroke. The wrist and trailing tips
        // reverse in sequence, so the membrane flexes through the turn.
        rig['WingArm'+side].rotation.set(-.14-flight*(.16+.30*glide),
          -sign*(.16+.14*wingStroke*Math.cos(beat-.35)+.27*streamlining+1.12*curl),
          sign*(.11+wingStroke*downstroke+.025*gait*Math.sin(TAU*legPhase-.48)));
        rig['WingWrist'+side].rotation.set(.08*wingStroke*Math.cos(beat-.68),
          -sign*(.055+.20*wingStroke*wristBeat+.85*curl),sign*.32*wingStroke*wristBeat);
        rig['WingFingers'+side].rotation.set(.13*wingStroke*Math.cos(beat-1.22),
          -sign*(.22*wingStroke*tipBeat+.65*curl),sign*.24*wingStroke*tipBeat);
        // Compress the long spars as the membrane pleats against the back.
        rig['WingArm'+side].scale.setScalar(1-.48*curl);
        if(shaman) {
          rig['WingArm'+side].rotation.y-=sign*.42*staffGuard;
          rig['WingArm'+side].rotation.z-=sign*.19*staffGuard;
        }
        rig['Skirt'+side].rotation.x=-.07+.35*rig['Thigh'+side].rotation.x-.15*flight;
        rig['Skirt'+side].rotation.y=0;
        rig['Skirt'+side].rotation.z=.42*rig['Thigh'+side].rotation.z*athletic;
      }
      if(shaman){
        if(lotusProgress>0) poseLotus(lotusProgress,breath);
        const stowTarget=Number(weapon==='staff' && staffStowed && !swing);
        staffStow=first || weapon!=='staff' ? stowTarget : clamp(staffStow+(stowTarget?1:-1)*dt*2,0,1);
        const peso=gait*athletic*(1-flight)*(1-jump)*(1-curl)*(1-lotusProgress)*(1-.48*stance);
        const marcha=peso>.001 && !swing ? {fase:phase,sprint,peso,frente:forward,
          largo:clamp(speed*.55/(.84*cadence),.26,1)} : null;
        shaman.animar({time:t,flight,ground:groundPose*(1-gait*.91),step:stepSway,stance,lotus:lotusProgress,weapon,staffStow,possession,fusion,firePhase,swing,marcha});
        return;
      }
      for (const [i,joint] of [rig.BraidBase,rig.BraidMiddle,rig.BraidEnd].entries()) {
        if(necromancer) {
          joint.rotation.set(-.025-.018*flight+.012*gait*Math.sin(TAU*phase-i*.5),0,
            .009*Math.sin(t*1.6-i*.55));
          // Keep the braid hanging along the spine as the head turns to aim.
          if(i===0) joint.quaternion.premultiply(rotations.copy(rig.Head.quaternion).invert());
          continue;
        }
        joint.rotation.x=-.018-.085*flight+.033*Math.sin(beat-.55*i)*flight;
        joint.rotation.z=.023*Math.sin(t*2.1-i*.54)+gait*.045*Math.cos(TAU*phase-i*.47)-bank*.24;
      }
      if(regalia) rig.Tabard.rotation.x=-.14+.41*rig.ThighL.rotation.x-.25*flight;
      if(lotusProgress>0) poseLotus(lotusProgress,breath);
      function tuckArms() {
        for(const [side,sign] of [['R',1],['L',-1]]) {
          const shoulder=rig['UpperArm'+side].rotation, elbow=rig['Forearm'+side].rotation;
          shoulder.x=lerp(shoulder.x,.84,curl);
          shoulder.z=lerp(shoulder.z,sign*.19,curl);
          elbow.x=lerp(elbow.x,1.62,curl);
          elbow.z=lerp(elbow.z,-sign*.56,curl);
        }
      }
      if(regalia) {
        const swing=.075*stepSway+.018*breath;
        poseCastingArm(arms.L,.14+.31*tension-.08*recoil+swing,.70);
        poseCastingArm(arms.R,.035+.12*stance-swing,.84);
        if(curl) tuckArms();
        rig.HandL.rotation.set(-.14-.12*tension,0,.07);
        rig.HandR.rotation.set(.05,0,-.04);
        if(lotusProgress>0) restHandsOnKnees();
        orientInChestSpace(regalia.shield,shieldRest);
        if(aimPoint) {
          rig.HandL.getWorldPosition(gripPosition);
          aimDirection.subVectors(aimPoint,gripPosition).normalize();
          aimDirection.applyQuaternion(rig.Chest.getWorldQuaternion(worldRotation).invert());
        } else aimDirection.set(-.18,.14,-1).normalize();
        rotations.setFromUnitVectors(upright,aimDirection);
        rotations.slerp(wandRest,1-tension);
        orientInChestSpace(regalia.wand,rotations);
        regalia.tip.rotation.y=t*1.5;
        regalia.gem.material.emissiveIntensity=1.2+.2*breath+1.8*tension;
        return;
      }
      if(stance>0){
        gripPosition.set(-.038,.087+.035*tension,-.322+.025*recoil);
        reachWithOpenElbow(arms.L,gripPosition,stance);
      }
      if(curl) tuckArms();
      rig.HandL.updateWorldMatrix(true,false);
      chestInverse.copy(rig.Chest.matrixWorld).invert();
      gripTransform.multiplyMatrices(chestInverse,rig.HandL.matrixWorld);
      gripPosition.setFromMatrixPosition(gripTransform);
      rig.Bow.position.copy(stowedBow).lerp(gripPosition,stance);
      rig.Bow.quaternion.copy(stowedRotation).slerp(readyRotation,stance);
      rig.BowNock.position.x=nockRest-.25*tension;
      if(stance>.001){
        // Bring the drawing hand to the string, with the right elbow pointing out.
        rig.BowNock.getWorldPosition(gripPosition);
        rig.Chest.worldToLocal(gripPosition);
        gripPosition.z+=recoil*.09;
        reachWithOpenElbow(arms.R,gripPosition,stance);
      }
      if(lotusProgress>0) restHandsOnKnees();
    },
    getLinkPosition(target) { return rig.HandL.localToWorld(target.set(0,0,-.018)); },
    getStrikeFrame() {
      const joint=shaman.foco.parent.visible ? shaman.foco : rig.HandL;
      joint.updateWorldMatrix(true,false);
      return joint.matrixWorld;
    },
    getStrikePoint(target) {
      return (shaman.foco.parent.visible ? shaman.foco : rig.HandL).getWorldPosition(target);
    },
    getProjectileOrigin(target) { return (regalia?.tip ?? rig.BowNock).getWorldPosition(target); },
    getNockPosition(target) { return rig.BowNock?.getWorldPosition(target); },
    getHeadPosition(target) { return rig.Head.getWorldPosition(target); },
    sampleWingEdges(points) {
      wingEdges.forEach(({joint,outer,inner},i)=>{
        joint.updateWorldMatrix(true,false);
        points[i*2].copy(outer).applyMatrix4(joint.matrixWorld);
        points[i*2+1].copy(inner).applyMatrix4(joint.matrixWorld);
      });
    },
    dispose() { shaman?.cancelarCarga();mesh?.skeleton.dispose(); texture?.dispose(); },
  };
}
