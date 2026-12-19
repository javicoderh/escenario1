import {Euler,MathUtils,Quaternion,Vector3} from 'three';

const axis=new Vector3(),pole=new Vector3(),joint=new Vector3(),tip=new Vector3();
const upper=new Quaternion(),lower=new Quaternion(),rest=new Vector3();
const end=new Quaternion(),rotation=new Euler(),inverse=new Quaternion();
const {lerp,clamp,smoothstep}=MathUtils;

// La mano o el pie permanecen en la misma presa durante casi tres cuartos
// del ciclo. En el recobro se despegan de la madera antes de subir.
function reach(a,b,c,side,arm,journey,w){
  const offset=(side<0?.5:0)+(arm?0:.25);
  const phase=journey.phase+offset;
  const current=Math.floor(phase)-offset+.36;
  const t=clamp((phase%1-.72)/.28,0,1),swing=Math.sin(Math.PI*t)**2;
  tip.copy(journey.hold(current,side,arm));
  if(t>0)tip.lerp(journey.hold(current+1,side,arm),smoothstep(t,0,1));

  // Resolver las dos articulaciones en el marco del pecho o de la pelvis.
  // La rotación de los hombros no arrastra la mano que sostiene el peso.
  a.parent.worldToLocal(tip).sub(a.position);
  tip.z+=swing*(arm?.125:.15);
  tip.x+=side*swing*(arm?.066:.095);
  const l=b.position.length(),r=c.position.length();
  const d=clamp(tip.length(),Math.abs(l-r)+.001,l+r-.003);
  axis.copy(tip).normalize();
  const projection=(l*l+d*d-r*r)/(2*d);
  pole.set(side*(arm?.85:1.04),arm?-1:.12,arm?.38:-.61);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  joint.copy(axis).multiplyScalar(projection).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-projection**2)));
  tip.copy(axis).multiplyScalar(d).sub(joint);
  upper.setFromUnitVectors(rest.copy(b.position).normalize(),joint.normalize());
  lower.setFromUnitVectors(rest.copy(c.position).normalize(),tip.normalize());
  a.quaternion.slerp(upper,w);
  b.quaternion.slerp(inverse.copy(upper).invert().multiply(lower),w);

  // Dedos hacia arriba, puntas de los pies sobre la corteza. Compensar
  // la flexión del codo y de la rodilla para no doblar la muñeca al tirar.
  if(arm)rotation.set(2.76-.35*swing,-side*1.24,side*.15,'ZXY');
  else rotation.set(.22-.38*swing,-side*.13,side*.06,'ZXY');
  end.setFromEuler(rotation).premultiply(inverse.copy(lower).invert());
  c.quaternion.slerp(end,w);
}

// La fase sigue la distancia, también al bajar o detenerse entre dos presas.
export function climbSakura(rig,journey){
  if(!journey?.climbWeight)return;
  const {phase,climbWeight:w}=journey;
  const angle=phase*Math.PI*2;
  const shift=Math.sin(angle-.34),push=Math.cos(2*angle-.42);
  const {Hips,Spine,Chest,Head}=rig;
  Hips.position.x=lerp(Hips.position.x,.071*shift,w);
  Hips.position.y+=w*(.024*push-.032);
  Hips.position.z+=w*(.028-.024*push);
  Hips.rotation.set(lerp(Hips.rotation.x,-.045,w),lerp(Hips.rotation.y,.115*shift,w),
    lerp(Hips.rotation.z,-.065*shift,w));
  Spine.rotation.set(lerp(Spine.rotation.x,-.17+.045*push,w),
    lerp(Spine.rotation.y,-.135*shift,w),lerp(Spine.rotation.z,.032*shift,w));
  Chest.rotation.y=lerp(Chest.rotation.y,-.10*Math.sin(angle+.31),w);
  Head.rotation.x=lerp(Head.rotation.x,.12+.21*journey.direction+.045*push,w);
  Head.rotation.y=lerp(Head.rotation.y,.10*Math.sin(angle+.63),w);
  for(const side of ['L','R']){
    const s=side==='L'?-1:1;
    reach(rig['UpperArm'+side],rig['Forearm'+side],rig['Hand'+side],s,true,journey,w);
    reach(rig['Thigh'+side],rig['Shin'+side],rig['Foot'+side],s,false,journey,w);
    const skirt=rig['Skirt'+side];
    if(skirt)skirt.rotation.x=lerp(skirt.rotation.x,.35*rig['Thigh'+side].rotation.x,w);
  }
}
