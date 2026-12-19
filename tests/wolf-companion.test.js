import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,Raycaster,Vector3} from 'three';
import {combatStats,createCombat,upgradeCombatSkill} from '../src/combat.js';
import {createWolfCompanion} from '../src/wolf-companion.js';
import {createCharacter} from '../src/character.js';
import {disposeMeshes} from '../src/world-guides.js';
import {crearModelo} from '../Fabrica de modelos/modelos/lobo-espiritu-negro/modelo.mjs';
import {crearModelo as crearGolem} from '../Fabrica de modelos/modelos/golem-de-madera/modelo.mjs';
import {crearModelo as crearLoboEnemigo} from '../Fabrica de modelos/modelos/lobo-de-sombras/modelo.mjs';
import {createRubyModels} from '../src/ruby-slime-model.js';
import {groundHeight} from '../src/island.js';

test('the spirit wolf stays smaller than the standing archer even at full extension',()=>{
  const hero=createCharacter(), wolf=crearModelo();
  const box=new Box3(), size=new Vector3();
  try{
    hero.update(0,{grounded:true});
    hero.group.updateMatrixWorld(true);
    const height=box.setFromObject(hero.group,true).getSize(size).y;
    for(const action of ['reposo','acecho','caminata','trote','galope','arañazo','dash','mordida','echado']){
      for(let i=0;i<=20;i++){
        wolf.posar(action,i/20);
        wolf.grupo.updateMatrixWorld(true);
        box.setFromObject(wolf.grupo,true).getSize(size);
        assert.ok(Math.max(size.x,size.y,size.z)<height,action+' @ '+i/20);
      }
    }
  }finally{wolf.liberar();hero.dispose();disposeMeshes(hero.group);}
});

test('the passive costs one point at level six and restores the wolf progression',()=>{
  assert.equal(upgradeCombatSkill(createCombat({xp:2499}),'companion'),false);
  const hero=createCombat({xp:2500});
  assert.equal(upgradeCombatSkill(hero,'companion'),true);
  assert.equal(hero.points,7);
  assert.equal(upgradeCombatSkill(hero,'companion'),true);
  assert.equal(hero.points,6);
  const restored=createCombat({xp:hero.xp,ranks:hero.ranks,petXp:100,petAuto:true});
  assert.equal(restored.ranks.companion,2);
  assert.equal(restored.points,6);
  assert.equal(restored.petXp,100);
  assert.equal(restored.petAuto,true);
});

test('stalking keeps three feet supported and planted feet stationary as the body advances',()=>{
  const model=crearModelo(),point=new Vector3();
  const paws=['delantera D','delantera I','trasera D','trasera I'].map(name=>model.grupo.getObjectByName('Huella '+name));
  try{
    for(let i=0;i<100;i++){
      model.posar('acecho',i/100);
      const heights=paws.map(paw=>paw.getWorldPosition(point).y);
      assert.ok(heights.every(y=>y>-.003 && y<.065));
      assert.ok(heights.filter(y=>y<.003).length>=3);
    }
    model.posar('acecho',.3);model.grupo.position.z=-.9*.3;
    const planted=paws[0].getWorldPosition(new Vector3());
    model.posar('acecho',.4);model.grupo.position.z=-.9*.4;
    assert.ok(paws[0].getWorldPosition(point).distanceTo(planted)<.002);
  }finally{model.liberar();}
});

test('the wolf scales from the hero, attacks the assigned target, and takes damage independently',()=>{
  const hero=createCombat({xp:2500,ranks:{companion:1},petXp:100,petAuto:true});
  const stats=combatStats(hero), enemy=new Group(), hits=[];
  const pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>.5);
  try{
    const origin=new Vector3();
    enemy.position.set(3,0,1.3);
    const tick=()=>pet.update(.05,true,origin,stats,enemy,target=>target===enemy?{radius:.8}:null,[],false);
    tick();
    assert.equal(pet.snapshot.maxHp,stats.maxHp*.85);
    assert.ok(pet.snapshot.regen>stats.hpRegen);
    assert.equal(pet.snapshot.level,2);
    assert.equal(pet.snapshot.agi,5);
    assert.equal(pet.snapshot.str,2);
    assert.equal(hits.length,0);
    for(let i=0;i<7;i++)tick();
    assert.equal(hits.length,1);
    assert.deepEqual(hits[0].slice(0,4),[enemy,stats.baseDamage*.55*1.03,'physical',null]);
    assert.ok(hits[0][4].isVector3);
    assert.equal(pet.receive(10),10);
    assert.equal(hero.hp,stats.maxHp);
    pet.selected=true;
    pet.receive(pet.snapshot.maxHp);
    assert.equal(pet.alive,false);
    assert.equal(pet.selected,false);
  }finally{pet.dispose();}
});

test('manual and automatic orders chain two claws, a leaping bite and a double claw',()=>{
  for(const auto of [false,true]){
    const hero=createCombat({xp:2500,ranks:{companion:1},petAuto:auto});
    const stats=combatStats(hero), hits=[], rolls=[0,.5,1,.5];
    const enemy=new Group(), origin=new Vector3(), startX=2, radius=.8;
    enemy.position.set(startX+1.6,0,1.3);
    const tips=['Garra I 0','Garra 0','Colmillo superior','Garra I 0'];
    const pet=createWolfCompanion(hero,(_target,damage,_type,_crit,contact)=>{
      const tip=pet.group.getObjectByName(tips[hits.length]);
      assert.ok(tip.getWorldPosition(new Vector3()).distanceTo(contact)<.12);
      hits.push(damage);
    },null,()=>rolls.shift());
    const tick=dt=>pet.update(dt,true,origin,stats,auto?enemy:null,t=>t===enemy?{radius}:null,[],false);
    try{
      pet.update(0,true,origin,stats,null,()=>null,[],false);
      if(!auto){pet.selected=true;pet.order(enemy);}
      const localPosition=name=>{
        pet.group.updateMatrixWorld(true);
        return pet.group.worldToLocal(pet.group.getObjectByName(name).getWorldPosition(new Vector3()));
      };
      // AGI 2 del wargo de rango 1. La segunda carga ocurre 71 cuadros después.
      for(let frame=1;frame<=238;frame++){
        tick(.02);
        if(frame===8 || frame===79){
          assert.ok(localPosition('Huella delantera I').y>.70);
          assert.ok(localPosition('Huella delantera D').y>.70);
          assert.ok(Math.abs(localPosition('Huella trasera I').y)<.02);
        }
        if(frame===110)assert.equal(hits.length,2);
      }
      const base=stats.baseDamage*.55*1.03;
      assert.deepEqual(hits,[base*.8,base,base*1.2,base]);
      assert.equal(rolls.length,0);
      assert.ok(pet.state.position.x<enemy.position.x-radius);
    }finally{pet.dispose();}
  }
});

test('wolf attacks reach the animated enemy mesh and leave their mark on the moving target',()=>{
  const ruby=createRubyModels(null),golem=crearGolem(),wolf=crearLoboEnemigo();
  const slime=ruby.create({x:0,y:0,z:0,heading:0,phase:.3,flash:0,biteWindup:0,biteRecovery:0});
  const hero=createCombat({xp:2500,ranks:{companion:1},petAuto:true});
  const origin=new Vector3(),stats=combatStats(hero);
  try{
    for(const [enemy,radius,centerY] of [[golem.grupo,1.35,1.65],[wolf.grupo,.91,.87],[slime.group,.93,.72]]){
      for(const angle of [.8,Math.PI]){
        let contact=null,sawTrail=false;
        const pet=createWolfCompanion(hero,(_target,_damage,_type,_critical,point)=>{contact=point;},null,()=>.5);
        try{
          enemy.position.set(2+4*Math.cos(angle),0,1.3+4*Math.sin(angle));enemy.rotation.y=angle*.4;
          const tick=()=>pet.update(.04,true,origin,stats,enemy,()=>({radius,centerY}),[],false);
          const trail=pet.effects.getObjectByName('Estela de zarpazo');
          for(let i=0;i<150 && !contact;i++){tick();sawTrail ||= trail.visible;}
          assert.ok(contact,`${enemy.name} at angle ${angle}`);
          assert.equal(sawTrail,true);
          const stamp=pet.effects.getObjectByName('Contacto sobre el enemigo');
          assert.ok(stamp.visible);
          assert.equal(Math.abs(stamp.material.uniforms.side.value),1);
          const normal=stamp.position.clone().sub(contact).normalize();
          const ray=new Raycaster(contact.clone().addScaledVector(normal,.012),normal.negate(),0,.025);
          assert.ok(ray.intersectObject(enemy).some(hit=>hit.point.distanceTo(contact)<.001),'mark lies on the surface');
          const before=stamp.position.clone();
          enemy.position.z+=.35;tick();
          assert.ok(stamp.position.distanceTo(before.add(new Vector3(0,0,.35)))<1e-6);
          assert.equal(stamp.material.uniforms.side.value,-1);
          for(const nextSide of [1,0,-1]){
            const firstContact=contact;
            for(let frame=0;frame<120 && contact===firstContact;frame++)tick();
            assert.notEqual(contact,firstContact);
            assert.equal(stamp.material.uniforms.side.value,nextSide,`${enemy.name} at ${angle}`);
            // En el wargo la espuma también sigue el colmillo durante la mordida.
            if(nextSide===0)assert.equal(trail.visible,true);
          }
        }finally{pet.dispose();}
      }
    }
  }finally{ruby.dispose();golem.liberar();wolf.liberar();}
});

test('passive ranks add to XP growth and critical hits multiply the variable slash damage at rank two',()=>{
  for(const auto of [false,true]){
    const hero=createCombat({xp:2500,ranks:{companion:1},petXp:400,petAuto:auto});
    const enemy=new Group(), origin=new Vector3(), stats=combatStats(hero);
    enemy.position.set(3,0,1.3);
    const hits=[], rolls=[0, 0,.05, .5,.0199, 1,.14, 1,.13];
    const pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>{
      assert.ok(rolls.length,'unexpected extra roll');
      return rolls.shift();
    });
    const tick=dt=>pet.update(dt,true,origin,stats,auto?enemy:null,t=>t===enemy?{radius:.8}:null,[],false);
    const nextHit=()=>{
      const count=hits.length;
      for(let i=0;i<100 && hits.length===count;i++)tick(.02);
      assert.equal(hits.length,count+1);
      return hits.at(-1).slice(0,4);
    };
    try{
      tick(0);
      if(!auto){pet.selected=true;pet.order(enemy);}
      assert.equal(pet.snapshot.level,3);
      assert.equal(pet.snapshot.agi,8);
      assert.equal(pet.snapshot.str,4);
      assert.deepEqual(nextHit(),[enemy,stats.baseDamage*.55*1.03*.8,'physical',null]);
      assert.ok(upgradeCombatSkill(hero,'companion'));
      tick(0);
      assert.equal(pet.snapshot.agi,10);
      const base=stats.baseDamage*.55*1.06;
      assert.deepEqual(nextHit(),[enemy,base*.8*2,'physical','critical']);
      assert.deepEqual(nextHit(),[enemy,base*3,'physical','exceptional']);
      assert.deepEqual(nextHit(),[enemy,base*1.2,'physical',null]);
      assert.ok(upgradeCombatSkill(hero,'companion'));
      assert.deepEqual(nextHit(),[enemy,stats.baseDamage*.55*1.09*1.2*2,'physical','critical']);
      assert.equal(pet.snapshot.agi,12);
      assert.equal(hero.petXp,400);
      assert.deepEqual(rolls,[]);
    }finally{pet.dispose();}
  }
});

test('the wolf remains on the island and attacks while the Hunter flies overhead',()=>{
  const hero=createCombat({xp:2500,ranks:{companion:1},petAuto:true}), hits=[];
  const pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>.9);
  const overhead=new Vector3(170,55,-410), enemy=new Group();
  enemy.position.set(177,groundHeight(177,-410),-410);
  const tick=()=>pet.update(.025,true,overhead,combatStats(hero),enemy,()=>({radius:.9}),[],true,false);
  try{
    for(let frame=0;frame<240;frame++) tick();
    const position=pet.state.position;
    assert.ok(pet.deployed && hits.length>0);
    assert.ok(position.y<groundHeight(position.x,position.z)+1.5);
    assert.ok(position.distanceTo(enemy.position)<3);
  }finally{pet.dispose();}
});

test('boarding cancels a windup, carries the resting wolf and preserves its health on disembarking',()=>{
  const hero=createCombat({xp:2500,ranks:{companion:1},petAuto:true}), stats=combatStats(hero);
  const hits=[],pet=createWolfCompanion(hero,(...hit)=>hits.push(hit),null,()=>.9);
  const enemy=new Group(), origin=new Vector3(), deck=new Group(), world=new Group();
  enemy.position.set(3.6,0,1.3);
  const tick=(dt,aboard)=>pet.update(dt,true,origin,stats,enemy,t=>t===enemy?{radius:.8}:null,[],false,aboard);
  try{
    world.add(pet.group);tick(.05,false);
    pet.receive(60);pet.selected=true;
    deck.add(pet.group);tick(0,true);
    assert.ok(pet.alive && !pet.deployed && !pet.selected);
    const local=pet.group.position.clone();
    assert.ok(local.x>0 && local.z<1.4);
    const skin=pet.group.getObjectByName('Pelaje');
    pet.group.updateMatrixWorld(true);
    const box=new Box3().setFromObject(skin,true);
    assert.ok(box.min.y>=.369 && box.min.y<.39 && box.max.y<1.02);
    deck.position.set(20,2,37);deck.rotation.set(.1,.9,-.12);
    for(let i=0;i<40;i++){pet.move({x:1,z:0},.05,true,[]);tick(.05,true);}
    assert.deepEqual(pet.group.getWorldPosition(new Vector3()),deck.localToWorld(local.clone()));
    assert.equal(pet.receive(5),0);
    assert.deepEqual(hits,[]);
    const before=pet.snapshot.hp;
    origin.set(47,3,25);world.add(pet.group);tick(0,false);
    assert.ok(pet.deployed);
    assert.deepEqual(pet.group.scale.toArray(),[1,1,1]);
    assert.deepEqual(pet.state.position.toArray(),[49,3,26.3]);
    assert.equal(pet.snapshot.hp,before);
    assert.ok(before<pet.snapshot.maxHp);
  }finally{pet.dispose();}
});
