import {MathUtils,Vector3} from 'three';

export const extensionAla=1.15;
export const elevacionAla=MathUtils.degToRad(7);
export function cadenaAla(rig,crear,id,s){
  const k=extensionAla;
  const base=rig['WingArm'+id]=crear(rig.Chest,'WingArm'+id,.135*s,.008,.118);
  const codo=rig['WingWrist'+id]=crear(base,'WingWrist'+id,s*.25*k,.17*k,.056*k);
  const punta=rig['WingFingers'+id]=crear(codo,'WingFingers'+id,s*.26*k,.084*k,.024*k);
  return {base,codo,punta};
}

export function lineaAla(i,s){
  const a=.58-i*.236,l=.68-i*.025,w=.077-i*.002,k=extensionAla;
  const x=i<5?.03:i<8?.18:.15,y=i<5?.01:i<8?.056:.093;
  const z=(.026*(i%5)-.042)*k;
  const trazo=(u,b)=>[k*(x+u*l*Math.cos(a))-b*w*Math.sin(a),
    k*(y+u*l*Math.sin(a)-.09*Math.sin(Math.PI*u))+b*w*Math.cos(a)];
  const curva=x=>.08*x*x/k;
  const centro=u=>{
    const [px,py]=trazo(u,0);
    return new Vector3(s*px,py,z+curva(px));
  };
  return {z,trazo,curva,centro};
}
