import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,Raycaster,Vector3} from 'three';
import {isContactMesh} from '../src/melee-contact.js';
import {crearModelo} from '../Fabrica de modelos/modelos/dragon-de-arenisca/modelo.mjs';
import {createAutoAttack} from '../src/auto-attack.js';
import {createBoatState} from '../src/boat-motion.js';
import {createCharacterTravel} from '../src/character-motion.js';
import {createCombat,combatStats} from '../src/combat.js';
import {createDragonCharacter} from '../src/dragon-character.js';
import {createDragonCombat} from '../src/dragon-combat.js';
import {clawSurface,createClawSweep} from '../src/dragon-contact.js';

const lunar={hp:4300,mass:460,radius:1.65,centerY:1.55};

test('la iguana frena ante el pecho del dragón lunar y puede retroceder',()=>{
  const model=crearModelo({lunar:true}),target=model.grupo;
  const state=createBoatState({x:0,z:0}),travel=createCharacterTravel(state,'dragon');
  travel.restoreLocation({player:{position:[0,0,-8],heading:Math.PI},
    vessel:{position:[0,0,-10],heading:0},grounded:true});
  const auto=createAutoAttack(),stats=combatStats(createCombat({},'dragon'));
  auto.order(target,true);
  try{
    model.posar('reposo',0);
    function step(input){
      const surface=clawSurface(target,lunar,state.position);
      const chase=auto.approach(target,lunar,state.position,stats,!!input,surface);
      travel.step(input??chase,.05,Math.min(6.2,chase?.speed??6.2),[],0,()=>0,Math.PI,
        {contactObstacle:surface?.obstacle});
    }
    for(let i=0;i<50;i++)step();
    const front=clawSurface(target,lunar,state.position);
    assert.ok(front.depth>2.25&&front.depth<2.4);
    assert.ok(Math.abs(-state.position.z-front.stopDistance)<.11);
    for(let i=0;i<20;i++)step({x:0,z:1});
    assert.ok(-state.position.z>=front.depth+.65);
    const stopped=state.position.z;
    for(let i=0;i<8;i++)step({x:0,z:-1});
    assert.ok(state.position.z<stopped-1);
    target.rotation.y=Math.PI/2;
    assert.ok(clawSurface(target,lunar,state.position).depth<front.depth-1);
  }finally{model.liberar();}
});

test('el combo acelerado toca una vez por golpe al dragón lunar, incluso en diagonal a 20 FPS',async()=>{
  const model=crearModelo({lunar:true}),target=model.grupo;
  const actor=createDragonCharacter();
  await actor.ready;
  const arms=['L','R'].map(id=>actor.group.getObjectByName('UpperArm'+id));
  const shoulders=arms.map(arm=>arm.position.clone());
  const probe=new Raycaster(new Vector3(),new Vector3(0,0,1),0,.6);
  const state=createCombat({},'dragon'),stats={...combatStats(state),interval:.45};
  const pose={grounded:true,heading:Math.PI,attacking:true};
  const dt=.05;
  let time=0;
  try{
    for(const yaw of [0,Math.PI/2,2.6,Math.PI]){
      target.rotation.y=yaw;
      model.posar('reposo',0);
      const surface=clawSurface(target,lunar,new Vector3(0,0,-6));
      actor.group.position.set(0,0,-surface.stopDistance-.02);
      actor.group.rotation.y=pose.heading;
      const enemy={...lunar},hits=[];
      const combat=createDragonCombat(state,new Map([[target,enemy]]),{
        practice(){},
        hit(obj,amount,type,critical,point,impact){
          if(type==='physical'){
            assert.equal(obj,target);
            assert.ok(point.distanceTo(surface.point)<1.2);
            hits.push(impact.gesture[0]);
          }
          return amount;
        },
      });
      let swings=0;
      for(let frame=0;frame<75&&(swings<5||combat.swing);frame++){
        model.posar('disparo',frame*dt%1);
        combat.advance(dt);
        const result=combat.update(dt,time+=dt,actor,pose,target,enemy,stats,true);
        if(result?.started)swings++;
        const swing=combat.swing;
        if(swing?.phase===.5){
          for(const side of swing.claw.mano==='ambas'?['L','R']:[swing.claw.mano]){
            for(let i=0;i<4;i++){
              actor.getClawPosition(side,probe.ray.origin,i).z-=probe.far;
              const hit=probe.intersectObject(target).find(h=>isContactMesh(h.object)&&h.object.visible);
              assert.ok(!hit||probe.far-hit.distance<.01,swing.id+' · uña '+i+side);
            }
          }
        }
      }
      assert.deepEqual(hits,['1','2','3','4','5'],String(yaw));
      assert.deepEqual(arms.map(arm=>arm.position),shoulders);
    }
  }finally{model.liberar();actor.dispose();}
});

test('la tijera detecta una uña exterior izquierda sin contar adornos ni golpes al aire',()=>{
  const target=new Group(),body=new Mesh(new BoxGeometry(1,1,1));
  const decoration=body.clone();
  decoration.position.z=-2;
  decoration.userData.noContact=true;
  target.add(body,decoration);
  let z=-3;
  const actor={getClawPosition(side,out,index){out.set(side==='L'&&index===3?0:2,0,z);}};
  const sweep=createClawSweep(target,'ambas');
  assert.equal(sweep(actor,.05,false),undefined);
  z=-1;
  assert.equal(sweep(actor,.05,true),undefined);
  z=1;
  assert.ok(Math.abs(sweep(actor,.05,true).z+.5)<.001);
});
