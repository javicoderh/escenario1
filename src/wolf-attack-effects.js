import * as THREE from 'three';
import {crearOla} from '../Fabrica de modelos/lib/ola.mjs';

export function createWolfAttackEffects(){
  const group=new THREE.Group();
  group.name='Zarpazos y mordida del wargo';
  const principal=crearOla('wargo',.55,.205),segunda=crearOla('wargo',-.46,.18);
  principal.malla.name='Estela de zarpazo';segunda.malla.name='Estela de la segunda garra';
  group.add(principal.malla,segunda.malla);
  const slash=new THREE.Color('#0b18f9');
  const stampMaterial=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{age:{value:1},side:{value:1},ink:{value:slash.clone()}},
    vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 vUv; uniform float age,side; uniform vec3 ink;
      void main(){
        vec2 p=(vUv-.5)*2.; float mark=0.;
        p.x*=side==0.?1.:side;
        float y=p.y;
        for(int i=-1;i<=1;i++){
          float s=float(i), u=y+s*.09;
          float w=.07*max(0.,1.-u*u*1.5);
          float d=abs(p.x-.22*y-.17*y*y-s*.29);
          mark=max(mark,(1.-smoothstep(w,w+.024,d))*(1.-smoothstep(.68,.86,abs(u))));
        }
        if(side==0.){
          float radius=length(p);
          float teeth=abs(abs(p.x)-.29)+abs(abs(p.y)-.18)*.43;
          mark=1.-smoothstep(.047,.087,teeth);
          mark=max(mark,.86*(1.-smoothstep(.012,.047,abs(radius-.44-.046*cos(atan(p.y,p.x+.00001)*8.)))));
        }
        float flash=(1.-smoothstep(0.,.40,length(p)))*(1.-smoothstep(0.,.30,age));
        float ring=(1.-smoothstep(.018,.06,abs(length(p)-(.12+age*.9))))*(1.-smoothstep(0.,.45,age));
        float alpha=max(mark,max(flash,ring*.6))*(1.-smoothstep(.30,1.,age));
        vec3 tone=side==0.?vec3(.85,.98,1.):vec3(.0,.93,1.);
        gl_FragColor=vec4(mix(mix(ink,tone,mark),vec3(1.,.9,.55),flash),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const stamp=new THREE.Mesh(new THREE.PlaneGeometry(1,1),stampMaterial);
  stamp.name='Contacto sobre el enemigo';stamp.visible=false;group.add(stamp);
  const localHit=new THREE.Vector3(),localNormal=new THREE.Vector3(),worldNormal=new THREE.Vector3();
  const localSweep=new THREE.Vector3(),worldSweep=new THREE.Vector3(),right=new THREE.Vector3();
  const previous=new THREE.Vector3(),direction=new THREE.Vector3();
  const basis=new THREE.Matrix4(),normalMatrix=new THREE.Matrix3();
  let target=null,impactTime=-Infinity,lastTime=-Infinity;
  return {group,
    begin(){
      principal.reset();segunda.reset();
      lastTime=-Infinity;direction.set(0,-1,0);
    },
    trace(time,point,other){
      if(time<lastTime)return;
      if(time>lastTime&&Number.isFinite(lastTime))direction.subVectors(point,previous);
      previous.copy(point);lastTime=time;
      principal.push(point,time);
      if(other)segunda.push(other,time);
    },
    impact(time,enemy,point,normal,side){
      target=enemy;impactTime=time;
      target.worldToLocal(localHit.copy(point));
      localNormal.copy(normal).applyMatrix3(normalMatrix.setFromMatrix4(target.matrixWorld).transpose()).normalize();
      localSweep.copy(direction).transformDirection(basis.copy(target.matrixWorld).invert());
      stampMaterial.uniforms.side.value=side;
    },
    update(time){
      principal.actualizar(time);segunda.actualizar(time);
      const age=(time-impactTime)/.42;
      stamp.visible=target!==null && age<1;
      if(stamp.visible){
        target.localToWorld(stamp.position.copy(localHit));
        worldNormal.copy(localNormal).applyMatrix3(normalMatrix.getNormalMatrix(target.matrixWorld)).normalize();
        stamp.position.addScaledVector(worldNormal,.012);
        worldSweep.copy(localSweep).transformDirection(target.matrixWorld);
        worldSweep.addScaledVector(worldNormal,-worldSweep.dot(worldNormal));
        if(worldSweep.lengthSq()<.0001){
          worldSweep.set(0,1,0);
          if(Math.abs(worldNormal.y)>.95)worldSweep.set(1,0,0);
        }
        right.crossVectors(worldSweep,worldNormal).normalize();
        worldSweep.crossVectors(worldNormal,right).normalize();
        stamp.quaternion.setFromRotationMatrix(basis.makeBasis(right,worldSweep,worldNormal));
        stamp.scale.setScalar(stampMaterial.uniforms.side.value===0?.36:1.08+.34*Math.min(1,age*7));
        stampMaterial.uniforms.age.value=age;
      }else target=null;
    },
    clear(){principal.reset();segunda.reset();target=null;stamp.visible=false;},
    dispose(){
      group.removeFromParent();
      for(const m of [principal.malla,segunda.malla,stamp]){m.geometry.dispose();m.material.dispose();}
    },
  };
}
