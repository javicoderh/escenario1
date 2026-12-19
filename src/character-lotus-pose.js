import * as THREE from 'three';

const {clamp,lerp,smoothstep}=THREE.MathUtils;

export function createLotusPose(rig,{claws=false}={}) {
  const down=new THREE.Vector3(0,-1,0);
  const legs=['L','R'].map((side,i)=>{
    const thigh=rig['Thigh'+side], shin=rig['Shin'+side], foot=rig['Foot'+side];
    const sign=i===0?-1:1;
    return {thigh,shin,foot,sign,skirt:rig['Skirt'+side],
      upperLength:shin.position.length(),lowerLength:foot.position.length(),
      alignThigh:new THREE.Quaternion().setFromUnitVectors(shin.position.clone().normalize(),down),
      restShin:foot.position.clone().normalize(),
      foldedBoot:new THREE.Quaternion().setFromEuler(claws
        ? new THREE.Euler(-.16,sign*1.71,-sign*2.39,'YXZ')
        : new THREE.Euler(1.25,sign*1.25,0,'YXZ'))};
  });
  const ankle=new THREE.Vector3(), target=new THREE.Vector3(), axis=new THREE.Vector3();
  const hinge=new THREE.Vector3(), bend=new THREE.Vector3(), up=new THREE.Vector3(), back=new THREE.Vector3();
  const basis=new THREE.Matrix4(), upper=new THREE.Quaternion(), lower=new THREE.Quaternion();
  const boot=new THREE.Quaternion(), inverse=new THREE.Quaternion();

  return function poseLotus(progress,breath) {
    const crouch=smoothstep(progress,0,.61), settle=smoothstep(progress,.58,.96);
    const leftFold=smoothstep(progress,.25,rig.Tabard ? .70 : .72), rightFold=smoothstep(progress,.48,.92);
    const weight=smoothstep(progress,0,.22);
    const standingY=rig.Hips.position.y, standingX=rig.Hips.position.x;
    rig.Hips.position.y=lerp(lerp(standingY,.55,crouch),claws?.166:.31+.003*breath,settle);
    rig.Hips.position.x=standingX*(1-crouch)+.045*(leftFold-rightFold);
    rig.Hips.rotation.x*=1-crouch;
    rig.Hips.rotation.y*=1-crouch;
    rig.Hips.rotation.z*=1-crouch;
    rig.Spine.rotation.x=lerp(rig.Spine.rotation.x,-.27,crouch);
    rig.Spine.rotation.x=lerp(rig.Spine.rotation.x,.06,settle);
    rig.Spine.rotation.z*=1-crouch;

    for(const {thigh,shin,foot,sign,skirt,upperLength,lowerLength,alignThigh,restShin,foldedBoot} of legs) {
      const fold=sign<0?leftFold:rightFold;
      // Start at the current planted ankle. Keep it there while the pelvis lowers,
      // then lift each boot over the other leg on its way across the body.
      ankle.copy(foot.position).applyQuaternion(shin.quaternion).add(shin.position).applyQuaternion(thigh.quaternion);
      ankle.y+=standingY-rig.Hips.position.y;
      ankle.x+=standingX-rig.Hips.position.x;
      if(claws){
        // Cada empeine reposa en el muslo opuesto. Desfasar las dos
        // espinillas en profundidad para dejar espacio a las grebas.
        target.set(-sign*.18,(sign<0?.248:.312)-rig.Hips.position.y-thigh.position.y,sign<0?-.208:-.364);
      }else target.set(-sign*.145,(sign<0?.15:.235)-rig.Hips.position.y-thigh.position.y,sign<0?-.22:-.30);
      ankle.lerp(target,fold);
      ankle.y+=.075*Math.sin(Math.PI*fold);
      boot.copy(thigh.quaternion).multiply(shin.quaternion).multiply(foot.quaternion).slerp(foldedBoot,fold);

      // Aim the knee forward in the squat and outward as the foot folds.
      // The hinge is shared by thigh and shin so the knee bends in one plane.
      const distance=clamp(ankle.length(),Math.abs(upperLength-lowerLength)+.001,upperLength+lowerLength-.001);
      axis.copy(ankle).normalize();
      bend.set(sign*(.08+.95*fold),claws?-.32*fold:0,-1+.79*fold);
      hinge.crossVectors(axis,bend);
      // While the boot travels inward, keep the bend plane close to vertical.
      // This also supports the wider, staggered stance of the necromancer.
      target.set(-bend.z,0,bend.x);
      target.addScaledVector(axis,-target.dot(axis));
      hinge.addScaledVector(target,1-fold).normalize();
      bend.crossVectors(hinge,axis);
      const along=(upperLength**2+distance**2-lowerLength**2)/(2*distance);
      const height=Math.sqrt(Math.max(0,upperLength**2-along**2));
      up.copy(axis).multiplyScalar(-along).addScaledVector(bend,-height).normalize();
      upper.setFromRotationMatrix(basis.makeBasis(hinge,up,back.crossVectors(hinge,up))).multiply(alignThigh);
      target.copy(axis).multiplyScalar(distance).addScaledVector(up,upperLength).normalize();
      lower.setFromUnitVectors(restShin,target.applyQuaternion(inverse.copy(upper).invert()));
      boot.premultiply(inverse.copy(upper).multiply(lower).invert());
      thigh.quaternion.slerp(upper,weight);
      shin.quaternion.slerp(lower,weight);
      foot.quaternion.slerp(boot,weight);
      if(!claws){
        skirt.rotation.x=lerp(skirt.rotation.x,-1.13,crouch);
        skirt.rotation.z=lerp(skirt.rotation.z,sign*.63,crouch);
      }
    }
    if(rig.Tabard) rig.Tabard.rotation.x=lerp(rig.Tabard.rotation.x,1.24,crouch);
  };
}
