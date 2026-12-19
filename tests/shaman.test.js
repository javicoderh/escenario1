import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCombat, upgradeCombatSkill, combatStats, rollAttack, readCombat, saveCombat, stepCombat, slotsForClass, applyDamage} from '../src/combat.js';
import {FUSION_SECONDS, POSSESSION_SECONDS, toggleFusion, togglePossession, possessionBonus} from '../src/shaman.js';
import {createShamanMelee} from '../src/shaman-melee.js';
import {createContactTracker} from '../src/melee-contact.js';
import {resolveImpact,applyImpulse,stepImpact} from '../src/impact-motion.js';
import {createCharacter} from '../src/character.js';
import {createRubyModels} from '../src/ruby-slime-model.js';
import {changeGear} from '../src/equipment.js';
import {disposeMeshes} from '../src/world-guides.js';
import {crearModelo} from '../Fabrica de modelos/modelos/orco-chaman/modelo.mjs';
import {ataques} from '../Fabrica de modelos/modelos/orco-chaman/baston.mjs';
import {crearEstela,recorridoGesto} from '../Fabrica de modelos/modelos/orco-chaman/estela.mjs';

const shaman=save=>createCombat(save,'shaman');
const armed=()=>shaman({xp:8100,ranks:{possession:1}});

test('las dos caras conservan los ojos, la X izquierda y la tinta sobre las mallas exportadas',async()=>{
  const actor=crearModelo();
  try{
    await actor.listo;
    const nodo=n=>actor.grupo.getObjectByName(n);
    for(const nombre of ['Mirada ámbar · cicatriz X','Mirada del guardián · cicatriz X']){
      const {position,color}=nodo(nombre).geometry.attributes;
      const ojos=new Set(),cortes=[];
      for(let i=0;i<position.count;i++){
        const tono=new THREE.Color().fromBufferAttribute(color,i).getHex();
        if(tono===0xc45751)cortes.push(position.getX(i));
        if(tono===0xffb51f || tono===0xffc83c)ojos.add(Math.sign(position.getX(i)));
      }
      assert.deepEqual(ojos,new Set([-1,1]));
      assert.ok(cortes.length>60 && Math.max(...cortes)<0);
    }
    const torso=nodo('Torso'), tinta=nodo('Tinta · silueta de Torso');
    assert.equal(torso.geometry,tinta.geometry);
    assert.equal(tinta.material.side,THREE.BackSide);
    assert.equal(tinta.userData.noContact,true);
    for(const [lado,s] of [['L',-1],['R',1]]){
      for(const dedo of ['Pulgar','Índice','Medio','Anular','Meñique'])
        assert.ok(nodo(dedo+(dedo==='Pulgar'?'':' ')+lado));
      assert.ok(Math.abs(nodo('WingWrist'+lado).position.x-s*.25*1.15)<1e-6);
      assert.ok(Math.abs(nodo('WingArm'+lado).rotation.z-s*THREE.MathUtils.degToRad(7))<1e-6);
    }
  }finally{actor.liberar();}
});

test('las dos manos siguen el mango y la estela se extingue después de cada gesto',async()=>{
  const actor=crearModelo(),estela=crearEstela();
  try{
    await actor.listo;
    for(const accion of ataques){
      const ruta=recorridoGesto(actor,accion);
      estela.mostrar(ruta,.5,1,false);
      assert.ok(estela.malla.visible && estela.malla.geometry.drawRange.count>24);
      const tono=estela.malla.material.uniforms.tono.value.clone();
      estela.mostrar(ruta,.5,1,true);
      assert.ok(!estela.malla.material.uniforms.tono.value.equals(tono));
      estela.mostrar(ruta,1,1,true);
      assert.equal(estela.malla.visible,false);
      for(let i=25;i<=75;i++){
        actor.posar(accion,i/100);
        for(const [mano,s] of [[actor.rig.HandL,-1],[actor.rig.HandR,1]]){
          const centro=mano.localToWorld(new THREE.Vector3(-s*.049,-.079,0));
          actor.foco.worldToLocal(centro);
          assert.ok(Math.hypot(centro.x,centro.z)<.002,accion+' · '+i);
        }
      }
    }
  }finally{actor.liberar();estela.malla.geometry.dispose();estela.malla.material.dispose();}
});

test('la corona de posesión se extiende hasta el pomo y desaparece al liberar el arma',async()=>{
  const actor=crearModelo();
  try{
    await actor.listo;
    const llamas=actor.grupo.getObjectByName('Llamas de posesión');
    assert.ok(!llamas.visible);
    actor.posar('posesión',1);
    llamas.geometry.computeBoundingBox();
    assert.ok(llamas.visible && llamas.userData.noContact);
    assert.ok(llamas.geometry.boundingBox.min.y < -2);
    assert.ok(llamas.geometry.boundingBox.max.y > .35);
    actor.posar('fusión',1);
    assert.ok(!llamas.visible);
  }finally{actor.liberar();}
});

test('un chamán empieza con bastón de dos manos y combate exclusivamente de cerca',()=>{
  const hero=shaman();
  assert.equal(hero.gear.equipped.main,'staff');
  assert.equal(hero.ranks.ancestralStrike,1);
  assert.equal(combatStats(hero).primaryAttribute,'agi');
  assert.equal(combatStats(hero).attackSkill,'mace');
  assert.equal(combatStats(hero).range,1.7);
  assert.equal(combatStats(hero,true).range,1.7);
  assert.deepEqual(Object.keys(slotsForClass('shaman')),['possession','fusion','fireSandals','fireWings']);
  assert.equal(upgradeCombatSkill(hero,'doubleShot'),false);
  assert.equal(changeGear(hero,'off','shield'),true);
  assert.equal(hero.gear.equipped.main,undefined);
  assert.equal(combatStats(hero).melee,true);
  assert.equal(combatStats(hero).attackSkill,'fist');
  hero.gear.bag.bow=1;
  assert.equal(changeGear(hero,'main','bow'),false);
  assert.equal(changeGear(hero,'main','staff'),true);
  assert.equal(hero.gear.equipped.off,undefined);
});

test('el crítico ancestral se suma como un resultado exclusivo de ×2,5 y llega al 27,5 %',()=>{
  const hero=shaman({xp:40000});
  for(let rank=1;rank<=10;rank++){
    const stats=combatStats(hero);
    const chance=14+1.5*(rank-1);
    assert.equal(stats.criticalChances.ancestral,chance);
    const roll=p=>rollAttack(100,stats,()=>p);
    assert.equal(roll(.01).damage,300);
    assert.equal(roll(.13).damage,200);
    assert.deepEqual(roll(.14),{damage:250,critical:'ancestral'});
    assert.equal(roll((14+chance)/100).critical,null);
    assert.equal(upgradeCombatSkill(hero,'ancestralStrike'),rank<10);
  }
});

test('fusión se aprende desde nivel 6 y sólo guarda los rangos comprados',()=>{
  const small=shaman({xp:2499,ranks:{fusion:1}});
  assert.equal(small.ranks.fusion,0);
  assert.equal(upgradeCombatSkill(small,'fusion'),false);
  assert.equal(toggleFusion(small),false);
  const hero=shaman({xp:2500}), points=hero.points;
  assert.equal(hero.level,6);
  assert.equal(toggleFusion(hero),false);
  assert.ok(upgradeCombatSkill(hero,'fusion'));
  assert.equal(hero.points,points-1);
  assert.ok(toggleFusion(hero));
  for(let i=0;i<FUSION_SECONDS*120;i++) stepCombat(hero,1/120,combatStats(hero));
  assert.equal(combatStats(hero).evasion,8);
  const store={getItem:key=>store[key],setItem:(key,value)=>{store[key]=value;}};
  saveCombat(hero,store);
  const restored=readCombat(store,'shaman');
  assert.equal(restored.ranks.fusion,1);
  assert.equal(restored.fusion,0);
  assert.equal(restored.fusionRequested,false);
  assert.equal(combatStats(restored).evasion,0);
});

test('la fusión mejora daño, evasión y ataques por segundo en cada rango al completar la animación',()=>{
  const hero=shaman({xp:8100}), base=combatStats(hero);
  for(let rank=1;rank<=10;rank++){
    assert.ok(upgradeCombatSkill(hero,'fusion'));
    if(rank===1){
      assert.ok(toggleFusion(hero));
      stepCombat(hero,FUSION_SECONDS/2,base);
      assert.deepEqual(combatStats(hero),base);
      stepCombat(hero,FUSION_SECONDS/2,base);
    }
    const stats=combatStats(hero);
    for(const field of ['damage','damageMin','damageMax']){
      assert.ok(Math.abs(stats[field]/base[field]-(1.16+.03*(rank-1)))<1e-10);
    }
    assert.equal(stats.evasion,8+1.5*(rank-1));
    assert.ok(Math.abs(base.interval/stats.interval-(1.14+.015*(rank-1)))<1e-10);
    assert.equal(rollAttack(stats.damage,stats,()=>.19).damage,stats.damage*2.5);
  }
  assert.equal(upgradeCombatSkill(hero,'fusion'),false);
  assert.ok(toggleFusion(hero));
  assert.deepEqual(combatStats(hero),base);
  stepCombat(hero,FUSION_SECONDS,base);
  assert.equal(hero.fusion,0);
});

test('un único guardián puede volver a la órbita, cambiar de destino y abandonar al chamán al morir',()=>{
  const hero=shaman({xp:8100,ranks:{possession:1,fusion:1}});
  const advance=dt=>stepCombat(hero,dt,combatStats(hero));
  assert.ok(toggleFusion(hero));
  advance(.4);
  assert.ok(toggleFusion(hero));
  advance(.5);
  assert.equal(hero.fusion,0);
  assert.ok(togglePossession(hero));
  advance(POSSESSION_SECONDS);
  assert.ok(combatStats(hero).imbuement);
  assert.ok(toggleFusion(hero));
  advance(POSSESSION_SECONDS/2);
  assert.equal(hero.fusion,0);
  assert.equal(combatStats(hero).imbuement,null);
  advance(POSSESSION_SECONDS/2+FUSION_SECONDS);
  assert.equal(hero.possession,0);
  assert.equal(combatStats(hero).evasion,8);
  assert.ok(togglePossession(hero));
  advance(FUSION_SECONDS);
  assert.equal(hero.fusion,0);
  assert.equal(combatStats(hero).evasion,0);
  advance(POSSESSION_SECONDS);
  assert.ok(combatStats(hero).imbuement);
  assert.ok(changeGear(hero,'main'));
  assert.ok(toggleFusion(hero));
  advance(FUSION_SECONDS);
  assert.equal(togglePossession(hero),false);
  assert.equal(combatStats(hero).evasion,8);
  hero.hp=0;
  advance(FUSION_SECONDS);
  assert.equal(hero.fusion,0);
  assert.equal(hero.fusionRequested,false);
  assert.equal(toggleFusion(hero),false);
});

test('el alma llega al pecho antes de encender el aura y reaparece al separarse',async ()=>{
  const actor=createCharacter(null,'shaman');
  try {
    await actor.ready;
    actor.group.position.set(5,2,-10);
    actor.group.rotation.y=1.3;
    const node=name=>actor.group.getObjectByName(name);
    const soul=node('Guardián'), chest=node('Chest'), aura=node('Aura de jade');
    const {expansion,tiempo}=aura.material.uniforms;
    const distance=()=>soul.getWorldPosition(new THREE.Vector3()).distanceTo(chest.getWorldPosition(new THREE.Vector3()));
    actor.update(0,{grounded:true});
    assert.ok(distance()>.6 && soul.visible && !aura.visible);
    actor.update(.65,{fusion:.55,grounded:true});
    assert.ok(distance()<.4 && soul.visible && !aura.visible);
    actor.update(.84,{fusion:.7,grounded:true});
    assert.ok(distance()<1e-6 && !soul.visible && !aura.visible);
    actor.update(1,{fusion:.84,grounded:true});
    assert.ok(aura.visible && expansion.value>0 && expansion.value<1);
    actor.update(1.2,{fusion:1,fastFlight:true});
    assert.ok(distance()<1e-6 && !soul.visible && !node('Ascua 0').visible);
    assert.equal(node('Sello de posesión').visible,false);
    assert.equal(expansion.value,1);
    assert.equal(tiempo.value,1.2);
    actor.update(2,{fusion:1,fastFlight:true});
    assert.equal(tiempo.value,2);
    actor.update(3.2,{fusion:0,grounded:true});
    assert.ok(soul.visible && node('Ascua 0').visible && !aura.visible);
  } finally {actor.dispose();disposeMeshes(actor.group);}
});

test('el bastón conserva su cuerpo y cambia el relleno por el mismo guardián al recibir el aura',async ()=>{
  const actor=crearModelo();
  try {
    await actor.listo;
    const node=name=>actor.grupo.getObjectByName(name);
    const cuerpo=node('Bastón de jade · ornamentos'), material=cuerpo.material, malla=cuerpo.geometry;
    const alma=node('Guardián'), rostro=node('Rostro'), jade=node('Corazón de jade');
    const aura=node('Aura del bastón'), pecho=node('Aura de jade');
    const centro=new THREE.Vector3(), rotacion=new THREE.Quaternion();
    malla.computeBoundingBox();
    const size=malla.boundingBox.getSize(new THREE.Vector3());
    assert.ok(Math.abs(size.y-2.213)<.002 && Math.abs(size.x-.289)<.002);
    assert.deepEqual(new Set(malla.attributes.acabado.array),new Set([0,1,2,3]));
    assert.ok(jade.visible && !aura.visible && !pecho.visible);
    actor.posar('fusión',1);
    assert.ok(jade.visible && !aura.visible && pecho.visible && !alma.visible);
    actor.posar('posesión',.59);
    assert.ok(jade.visible && jade.scale.x<1 && !aura.visible && !pecho.visible);
    actor.posar('posesión',.9);
    assert.ok(!jade.visible && aura.visible && aura.material.uniforms.expansion.value<1);
    actor.grupo.rotation.set(.08,1.24,.33);
    actor.grupo.position.set(-12,3,7);
    const aim=actor.grupo.localToWorld(new THREE.Vector3(0,1.12,-1.42));
    for(let variant=0;variant<ataques.length;variant++){
      actor.posar('reposo',0);
      actor.animar({time:variant,weapon:'staff',possession:1,swing:{variant,phase:.5,aim}});
      assert.equal(node('Bastón de jade · ornamentos').geometry,malla);
      assert.equal(cuerpo.material,material);
      assert.ok(alma.visible && !jade.visible && aura.visible && !pecho.visible);
      assert.equal(aura.material.uniforms.expansion.value,1);
      assert.equal(node('Sello de posesión').visible,false);
      assert.equal(node('Ascua 0').visible,false);
      actor.foco.worldToLocal(rostro.getWorldPosition(centro));
      assert.ok(centro.distanceTo(new THREE.Vector3(0,-.0275,0))<1e-6);
      assert.ok(alma.getWorldQuaternion(rotacion).angleTo(actor.foco.getWorldQuaternion(new THREE.Quaternion()))<1e-6);
    }
    actor.posar('reposo',0);
    assert.ok(jade.visible && jade.scale.x===1 && alma.visible && !aura.visible);
    assert.equal(alma.scale.x,1);
    assert.equal(actor.grupo.getObjectsByProperty('name','Guardián espectral').length,1);
    actor.animar({time:2,weapon:'greatsword',possession:1});
    assert.ok(!alma.visible && !aura.visible && node('Sello de posesión').visible);
  }finally{actor.liberar();}
});

test('posesión requiere nivel 10, se aprende, sube a rango 10 y se guarda sólo su rango',()=>{
  const small=shaman({xp:8099,ranks:{possession:1}});
  assert.equal(small.ranks.possession,0);
  assert.equal(upgradeCombatSkill(small,'possession'),false);
  assert.equal(togglePossession(small),false);
  const hero=shaman({xp:8100});
  assert.equal(hero.level,10);
  assert.equal(hero.ranks.possession,0);
  for(let r=1;r<=10;r++){
    assert.ok(upgradeCombatSkill(hero,'possession'));
    assert.deepEqual(possessionBonus(r),{physical:32+9*(r-1),magicPercent:16+3*(r-1)});
  }
  assert.equal(upgradeCombatSkill(hero,'possession'),false);
  assert.ok(togglePossession(hero));
  stepCombat(hero,POSSESSION_SECONDS,combatStats(hero));
  assert.deepEqual(combatStats(hero).imbuement,{physical:113,magicPercent:43});
  const store={getItem:key=>store[key],setItem:(key,value)=>{store[key]=value;}};
  saveCombat(hero,store);
  const restored=readCombat(store,'shaman');
  assert.deepEqual(restored.ranks,hero.ranks);
  assert.equal(restored.possession,0);
  assert.equal(restored.gear.equipped.main,'staff');
});

test('el daño mágico usa el golpe original sin crítico ni daño plano y se mitiga por separado',()=>{
  const hero=armed(), original=combatStats(hero);
  assert.ok(togglePossession(hero));
  stepCombat(hero,POSSESSION_SECONDS/2,original);
  assert.equal(combatStats(hero).damage,original.damage);
  stepCombat(hero,POSSESSION_SECONDS/2,original);
  const stats=combatStats(hero);
  const hit=rollAttack(stats.damage,stats,()=>.19);
  assert.equal(hit.damage,(original.damage+32)*2.5);
  assert.equal(hit.magic,original.damage*16/100);
  const enemy={hp:9999,armor:100,resistance:300};
  assert.equal(applyDamage(enemy,hit.damage,'physical'),hit.damage/2);
  assert.equal(applyDamage(enemy,hit.magic,'magic'),hit.magic/4);
  assert.ok(togglePossession(hero));
  assert.equal(combatStats(hero).imbuement,null);
  assert.ok(togglePossession(hero));
  assert.ok(changeGear(hero,'main','greatsword'));
  assert.equal(combatStats(hero).imbuement,null);
  assert.ok(togglePossession(hero));
  stepCombat(hero,2,combatStats(hero));
  hero.hp=0;
  stepCombat(hero,.05,combatStats(hero));
  assert.equal(hero.possessedItem,null);
  assert.equal(togglePossession(hero),false);
});

test('el barrido detecta superficies finas y piezas móviles, incluso entre dos cuadros',()=>{
  const target=new THREE.Group(), part=new THREE.Mesh(new THREE.BoxGeometry(1,1,.01),new THREE.MeshBasicMaterial());
  target.add(part);
  try{
    const tracker=createContactTracker(target);
    const p={previous:new THREE.Vector3(0,0,1),current:new THREE.Vector3(0,0,-1),radius:.055};
    tracker.frame();
    const hit=tracker.sweep([p],.05);
    assert.ok(Math.abs(hit.fraction-.47)<.0001);
    assert.ok(Math.abs(hit.point.z-.005)<.0001);
    assert.ok(Math.abs(hit.speed-40)<.0001);
    p.previous.x=p.current.x=.56;
    assert.equal(tracker.sweep([p],.05),null);
    p.previous.set(0,0,.2);p.current.copy(p.previous);
    part.position.z=.4;tracker.frame();
    assert.ok(Math.abs(tracker.sweep([p],.05).speed-8)<.001);
    part.material.transparent=true;part.position.z=0;tracker.frame();
    assert.equal(tracker.sweep([p],.05),null);
  }finally{disposeMeshes(target);}
});

test('el impulso desplaza al rival, depende de la masa y vuelve al terreno sin deriva',()=>{
  const contact={point:new THREE.Vector3(),normal:new THREE.Vector3(0,0,1),speed:9};
  const light={x:170,z:-410,mass:10}, heavy={...light,mass:150};
  const hit=resolveImpact(contact,light,'staff');
  assert.ok(resolveImpact({...contact,speed:1},light,'staff').damageFactor<hit.damageFactor);
  for(const enemy of [light,heavy]){
    applyImpulse(enemy,resolveImpact(contact,enemy,'staff'));
    stepImpact(enemy,0);assert.equal(enemy.z,-410);
    stepImpact(enemy,.1);
  }
  assert.ok(light.z<heavy.z && heavy.z<-410);
  for(let i=0;i<180;i++)stepImpact(light,1/60);
  assert.ok(Math.abs(light.z+410)<1e-8);
  assert.equal(light.motion,null);
});

test('los ataques del chamán mantienen un pie de apoyo y la geometría sobre el suelo',async ()=>{
  const actor=crearModelo({textura:new THREE.Texture()});
  const base=crearModelo({original:true,textura:new THREE.Texture()});
  try{
    await actor.listo;
    const torso=actor.grupo.getObjectByName('Torso').geometry;
    const atlas=base.grupo.getObjectByName('Torso').geometry;
    for(let i=0;i<atlas.index.count;i++){
      const a=new THREE.Vector2().fromBufferAttribute(atlas.attributes.uv,atlas.index.getX(i));
      const b=new THREE.Vector2().fromBufferAttribute(torso.attributes.uv,torso.index.getX(i));
      assert.ok(a.distanceTo(b)<.00001);
    }
    const staff=actor.grupo.getObjectByName('Bastón de jade');
    const box=new THREE.Box3();
    for(const action of ataques){
      let maxHeight=0,low=Infinity,high=-Infinity;
      for(let i=0;i<=40;i++){
        actor.posar(action,i/40);
        actor.grupo.updateMatrixWorld(true);
        const {Hips,FootL,FootR}=actor.rig;
        const l=box.setFromObject(FootL,true).min.y, r=box.setFromObject(FootR,true).min.y;
        assert.ok(Math.min(l,r)>-.002 && Math.min(l,r)<.018,action+' · apoyo '+i);
        assert.ok(box.setFromObject(staff,true).min.y>0,action+' · suelo '+i);
        maxHeight=Math.max(maxHeight,l,r);
        low=Math.min(low,Hips.position.y);high=Math.max(high,Hips.position.y);
      }
      assert.ok(maxHeight>.08 && high-low>.15,action+' · paso y cambio de altura');
    }
    for(const firePhase of [0,1]){
      actor.posar('barrido',.5,{estado:{firePhase}});
      actor.grupo.updateMatrixWorld(true);
      for(const side of ['L','R']){
        const sole=actor.grupo.getObjectByName('Sandalia '+side);
        const flame=actor.grupo.getObjectByName('Llama de la sandalia '+side);
        assert.equal(flame.visible,firePhase===1);
        const floor=box.setFromObject(sole,true).min.y;
        assert.ok(Math.abs(box.setFromObject(flame,true).min.y-floor)<.001,'fuego a ras de la suela '+side);
      }
    }
  }finally{actor.liberar();base.liberar();}
});

test('guardar y sacar el bastón mantiene la posesión y deja las manos libres hasta desenvainar',async()=>{
  const actor=createCharacter(null,'shaman'), melee=createShamanMelee(()=>0);
  const node=name=>actor.group.getObjectByName(name);
  const target=new THREE.Group(), enemy={hp:10,radius:.9,centerY:1}, stats={interval:1,range:1.7};
  target.position.z=-1.55;
  try{
    await actor.ready;
    const staff=node('Arma principal'), aura=node('Aura del bastón'), spirit=node('Guardián');
    const pose={grounded:true,weapon:'staff',possession:1,attacking:true};
    let t=0;
    function checkAura(){
      assert.ok(staff.visible && aura.visible && node('Llamas de posesión').visible && spirit.visible);
      assert.equal(aura.material.uniforms.expansion.value,1);
      assert.equal(aura.material.uniforms.tiempo.value,t);
      const ring=node('Punto de impacto').getWorldPosition(new THREE.Vector3());
      assert.ok(spirit.getWorldPosition(new THREE.Vector3()).distanceTo(ring)<1e-6);
    }
    actor.update(t,pose);
    assert.ok(staff.position.z<0 && actor.staffInHand);
    const stored={...pose,attacking:false,staffStowed:true};
    for(let i=0;i<12;i++){
      actor.update(t+=.05,stored);
      checkAura();
    }
    assert.ok(staff.position.z>0 && !actor.staffInHand);
    for(const side of ['L','R']) assert.ok(Math.abs(node('Nudillos'+side).rotation.z)<.2);
    for(const extra of [{grounded:false,fastFlight:true},{mindfocus:true},{}]){
      for(let i=0;i<36;i++){
        actor.update(t+=.05,{...stored,...extra});
        checkAura();
        assert.ok(staff.position.z>0);
      }
      assert.ok(new THREE.Box3().setFromObject(node('Bastón de jade'),true).min.y>0);
    }
    let result;
    for(let i=0;i<15 && !result;i++){
      const ready=actor.staffInHand;
      result=melee.update(.05,t+=.05,actor,pose,target,enemy,stats,true);
      if(!ready) assert.equal(melee.swing,null);
      checkAura();
    }
    assert.ok(result?.started && actor.staffInHand && staff.position.z<0);
    melee.cancel();
    for(let i=0;i<12;i++)actor.update(t+=.05,{...stored,possession:0});
    assert.ok(staff.position.z>0 && !aura.visible && !node('Llamas de posesión').visible);
  }finally{actor.dispose();disposeMeshes(actor.group);}
});

test('cuatro gestos sin repetir, cancelación y ninguna baja por apuntar al vacío',()=>{
  const actor=createCharacter(null,'shaman'), target=new THREE.Group();
  target.position.z=-1.55;
  const rolls=[0,.01,.45,.99,.99,.1], sequence=[], melee=createShamanMelee(()=>rolls.shift());
  let t=0;
  const step=()=>melee.update(.05,t+=.05,actor,{grounded:true,attacking:true,weapon:'staff'},target,
    {hp:10,radius:.9,centerY:1},{interval:1,range:1.7},true);
  try{
    for(let i=0;i<5;i++){
      assert.ok(step().started);
      sequence.push(melee.swing.variant);
      for(let j=0;j<19;j++)assert.equal(step(),null);
    }
    assert.deepEqual(sequence,[0,1,2,3,2]);
    step();melee.cancel();assert.equal(melee.swing,null);
  }finally{actor.dispose();disposeMeshes(actor.group);}
});

test('el orco completo impacta una sola vez por gesto, permite esquivar y conserva la posesión',async ()=>{
  const actor=createCharacter(null,'shaman'), models=createRubyModels(null);
  const slime={x:4,y:1,z:.33,heading:0,phase:0,biteWindup:0,biteRecovery:0,flash:0,hp:36,radius:.93,centerY:.72};
  const view=models.create(slime), pts=Array.from({length:4},()=>new THREE.Vector3());
  actor.group.position.set(4,1,2);
  let time=0;
  function simulate(variant,dt,interval,dodge=false,weapon='staff'){
    const melee=createShamanMelee(()=>variant/4), hits=[];
    for(let f=0;f*dt<1.1;f++){
      time+=dt;
      slime.x=dodge && f*dt>.29?7:4+.04*Math.sin(time);
      view.pose(f*dt);
      const r=melee.update(dt,time,actor,{grounded:true,attacking:true,weapon},
        view.group,slime,{range:1.7,interval},f===0);
      if(r?.point){
        assert.ok(melee.swing.struck && melee.swing.contactPhase<.7);
        assert.ok(r.point.distanceTo(view.group.position)<1.7);
        assert.ok(r.impulse>0 && r.damageFactor>0 && r.damageFactor<=1);
        hits.push(r);
      }
    }
    return hits;
  }
  try{
    await actor.ready;
    assert.equal(actor.staffContacts.length,15);
    for(let variant=0;variant<4;variant++){
      for(const [dt,interval] of [[1/120,1],[1/30,1],[.05,.12]]){
        assert.equal(simulate(variant,dt,interval).length,1,'variante '+variant+' dt '+dt);
      }
      assert.equal(simulate(variant,1/60,1,true).length,0);
    }
    const spirit=actor.group.getObjectByName('Guardián espectral');
    assert.ok(spirit.visible);
    assert.deepEqual(spirit.scale.toArray(),[.65,.65,.65]);
    for(let i=0;i<38;i++)actor.update(time+=.05,{grounded:true,mindfocus:true});
    assert.ok(actor.inLotusPose);
    for(let i=0;i<35;i++)actor.update(time+=.05,{fastFlight:true,possession:1});
    actor.sampleWingEdges(pts);
    assert.ok(pts.every(p=>Number.isFinite(p.length())));
    assert.ok(actor.group.getObjectByName('Guardián').visible);
    assert.ok(actor.group.getObjectByName('Aura del bastón').visible);
    assert.equal(actor.group.getObjectByName('Corazón de jade').visible,false);
    actor.update(time+=.05,{grounded:true,possession:0});
    assert.ok(actor.group.getObjectByName('Guardián').visible);
    assert.ok(actor.group.getObjectByName('Corazón de jade').visible);
    assert.equal(actor.group.getObjectByName('Aura del bastón').visible,false);
  }finally{actor.dispose();disposeMeshes(actor.group);models.dispose();}
});
