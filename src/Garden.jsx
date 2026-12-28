import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createLivingLotus, createLotusTextureCache } from './lotus.js';
import { createPond, WATER_LEVEL } from './pond.js';
import { createAtmosphere } from './atmosphere.js';
import {createGraphics} from './graphics/pipeline.js';
import { createFreeCamera } from './free-camera.js';
import { createWorldGuides, disposeMeshes } from './world-guides.js';
import { LOTUS_SCALE, LOTUS_DIAMETER, PAD_HEIGHT } from './lotus-scale.js';
import { createSailboat } from './sailboat.js';
import { createBoatWake } from './boat-wake.js';
import { createSailingControls } from './sailing-controls.js';
import { CENTRO as LOTUS_CENTER } from '../Fabrica de modelos/modelos/loto-de-agua/cuerpo.mjs';
import { createBoatLotus } from './boat-lotus.js';
import { createElectricLink } from './electric-link.js';
import { createWaterLotus, createEnergyState, restoreLotus, stepEnergy, boatStats, BOAT_LEVELS } from './lotus-energy.js';
import { createLotusField } from './lotus-field.js';
import { LOTUS_REFERENCE_DIAMETER } from './lotus-scale.js';
import { chargedBoatSpeed } from './boat-motion.js';
import { pickWaterLotus } from './lotus-hover.js';
import { highlightCreature } from './creature-highlight.js';
import { LotusTooltip } from './LotusTooltip.jsx';
import { oceanHeight, sampleOcean, sampleSeaWind } from './ocean-waves.js';
import { createOrbVisual } from './orb-visual.js';
import { buildWorldContent } from './world-content.js';
import { readWorldProgress, saveWorldProgress, updateWorldProgress, visibleWorldContent, markPlace } from './world-progress.js';
import { planCheckpointTravel } from './checkpoint-travel.js';
import { createCheckpointVisual } from './checkpoint-visual.js';
import { nearbyPassages } from './world-passages.js';
import { planPassage } from './passage-travel.js';
import { createPassageVisual, createLayerAtmosphere } from './passage-visual.js';
import { levelName } from './world-levels.js';
import { createCharacter, CHARACTER_HOVER_CLEARANCE } from './character.js';
import { createShamanShadow } from './physics/shaman-shadow.js';
import { createWingTrail } from './wing-trail.js';
import {createIsland} from './island-visual.js';
import {createForest} from './forest-visual.js';
import {createForestEncounter} from './forest-encounter.js';
import {createBaphomet} from './baphomet.js';
import {available,canWaitForTide,collectWindPrint,creditGuardian,forestObjective,forestPassage,finished,followReflections,onPalm,
  openTales,palmRope,pedalPosition,quests,stoneAction,uncoverFootprints,
  recordForestKill,releasedSarak,ritualBeat,solve,stations,trackedQuest,wetLetter} from './forest-quests.js';
import {buoy} from './forest-stories.js';
import {lastBoatAppearance} from './forest-rewards.js';
import {SHOAL_START,SIRA_STONES,setForestTide} from './forest.js';
import {createForestStory} from './forest-story-visual.js';
import {WORLD_RADIUS,NAVIGATION_RADIUS} from './world-limits.js';
import {FOREST,FOREST_SCALE,CALDERA,THUMB_DOCK,THUMB_MOORING,atForestMooring,restoreForestLocation,MOON_TREE,sites} from './forest.js';
import {planSeaRoute,WEST_PASS} from './sea-route.js';
import {createTrainingDummy} from './training-dummy.js';
import {atAlbaDock,MOORING,terrainHeight,onPier,groundHeight,HUNTING_ZONES,islandObstacles} from './island.js';
import {ALBA} from './alba.js';
import {HUNT_CATALOG} from './hunt-catalog.js';
import {atVestige, huntReward, miradorOpen, resolveChapter, storyTarget} from './island-story.js';
import {readTutorial,advanceTutorial,tutorialTarget,campaignStep,receiveBoat,moorAtForest,beginForestStory,setHintClosed,TUTORIAL_KEY,ENERGY_KEY,FIRST_LOTUS} from './tutorial.js';
import {orbLanding,ORB_HEIGHT,ORB_CORE_RADIUS} from './illusory-orb.js';
import {SKILLS, STANDARD_ORB, skillsForClass, readCombat, saveCombat as writeCombat, combatStats, grantCombatXp, grantHuntXp, upgradeCombatSkill, allocateAttribute, applyDamage, stepCombat, consumeApple, rollAttack} from './combat.js';
import {toggleFusion,togglePossession,toggleFireSpirit} from './shaman.js';
import {createShamanMelee,createStrikeEffects} from './shaman-melee.js';
import {createDragonCombat} from './dragon-combat.js';
import {clawSurface} from './dragon-contact.js';
import {aimAt,hasTorso,isTargetVisible,torsoCrossing,torsoSurface,projectileContact} from './torso-contact.js';
import {pushEnemy} from './impact-motion.js';
import {AUTO_ATTACK_RADIUS,createAutoAttack} from './auto-attack.js';
import { changeGear } from './equipment.js';
import {huntNow} from './hunt-time.js';
import {createRubyEncounter} from './ruby-encounter.js';
import {createShadowWolves,createWoodGolems,createObsidianGolems} from './shadow-wolves.js';
import {createSandstoneDragons,createLunarDragons} from './sandstone-dragons.js';
import {createMirador} from './bronce.js';
import {createWolfCompanion} from './wolf-companion.js';
import {SWORD_VALUE} from './ruby-hunt.js';
import {createDamageNumbers,createHealthBar} from './combat-visuals.js';
import { createSkeletonCompany } from './skeleton-company.js';
import { MAX_RAISE_RANK, nearestRemains, recordRemains, raiseSkeleton, skeletonBonuses, companyFactor } from './necromancy.js';
import {createArchery} from './archery.js';
import {proficiencyStats,trainProficiency} from './proficiencies.js';
import {createSoftPointsMaterial} from './soft-points.js';
import {createSpiritFocus,FOCUS_RADIUS,PERFECT_RADIUS,MINDFULL_SPOT} from './spirit-focus.js';
import {createSpiritAura} from './spirit-aura.js';
import {createNecromancerEffects, NECROMANCER_EFFECTS} from './necromancer-effects.js';
import {createNecromancerVisuals} from './necromancer-visuals.js';

const spiritPercent=new Intl.NumberFormat('es-CL',{style:'percent',maximumFractionDigits:1});

function SpiritProgress({level,points,required}) {
  const fraction=points/required;
  return <div className="spirit-progress" role="progressbar" aria-label={'Spirit · Nivel '+level}
    aria-valuemin={0} aria-valuenow={points} aria-valuemax={required}
    aria-valuetext={points+' de '+required+' puntos para el nivel '+(level+1)}>
    <span>Spirit <b>Nv. {level}</b></span>
    <span>{points} / {required}</span>
    <strong>{spiritPercent.format(fraction)}</strong>
    <span className="spirit-gauge">
      <i key={level} style={{width:(fraction*100)+'%'}}/>
    </span>
  </div>;
}

export function Garden(props) {
  const host = useRef(), options = useRef(props); options.current = props;
  const focusPanel=useRef(), focusTrack=useRef(), focusMessage=useRef(), focusScore=useRef(), focusCombo=useRef();
  const [focusProgress,setFocusProgress]=useState(null);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const el = host.current; let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch { options.current.onReady(false); return; }
    const maxPixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    let pixelCeiling = maxPixelRatio, measuredFps = 60, contextLost = false;
    renderer.setPixelRatio(maxPixelRatio); renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
    el.appendChild(renderer.domElement);
    renderer.info.autoReset = false;
    const textureCache = createLotusTextureCache();
    const field = createLotusField(renderer, textureCache);
    const scene = new THREE.Scene(); scene.add(field.group);
    const camera = new THREE.PerspectiveCamera(options.current.editing ? 65 : options.current.navigating ? 55 : 38, 1, .1, 24000); camera.layers.enable(1);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.minDistance = LOTUS_SCALE; controls.maxDistance = WORLD_RADIUS*5;
    controls.maxPolarAngle = Math.PI; controls.enablePan = true;
    const flight = createFreeCamera(camera, renderer.domElement, message => options.current.onFlightStatus(message));
    const sailing = createSailingControls(camera, renderer.domElement, options.current.layout.lotus,
      message => options.current.onSailingStatus(message), handleOrbChange, orderAttack, selectedAimPoint, el.closest('.viewer') ?? renderer.domElement, props.classId);
    const storage=props.storage ?? globalThis.localStorage;
    const saveCombat=state=>writeCombat(state,storage);
    const combat=readCombat(storage,props.classId), targets=new Map(), orbHits=new Set();
    const inPractice=storage.caldera===true;
    if(inPractice)combat.baphometRespawnAt=0;
    const spiritFocus=createSpiritFocus();
    const pet=createWolfCompanion(combat,hitSummonTarget,renderer);
    scene.add(pet.group,pet.effects);
    const necromancerEffects=combat.necromancy ? createNecromancerEffects() : null;
    const necromancerVisuals=necromancerEffects ? createNecromancerVisuals() : null;
    if(necromancerVisuals) scene.add(necromancerVisuals.group);
    const skeletons=combat.necromancy ? createSkeletonCompany(combat.necromancy,renderer,hitSkeletonTarget) : null;
    const focusPosition=new THREE.Vector3();
    if(skeletons) scene.add(skeletons.group);
    const attackRay=new THREE.Raycaster(), attackPointer=new THREE.Vector2();
    const targetPosition=new THREE.Vector3(), orbSegment=new THREE.Line3();
    const attackAim=new THREE.Vector3();
    const dragon=combat.classId==='dragon'?createDragonCombat(combat,targets,{
      hit:hitTarget,practice,message:text=>options.current.onSailingStatus(text),
    }):null;
    const melee=combat.classId==='shaman' ? createShamanMelee() : dragon;
    const strikes=combat.classId==='shaman' ? createStrikeEffects() : null;
    if(strikes) scene.add(strikes.group);
    const archery=melee ? null : createArchery((object,damage,type,critical,point)=>{
      if(hitTarget(object,damage,type,critical,point,archery.impact) && !targets.get(object)?.training) practice('distance');
    },Math.random,props.classId,targets), damageNumbers=createDamageNumbers(), heroBar=createHealthBar(true);
    const nockPosition=new THREE.Vector3(), aimPosition=new THREE.Vector3();
    if(archery) scene.add(archery.group);
    scene.add(damageNumbers.group,heroBar.sprite);
    let attackTarget=null;
    const autoAttack=createAutoAttack();
    function cancelCombatOrder() {
      autoAttack.stop();
      attackTarget=null;
      attacking=false;
      melee?.cancel();
      archery?.cancel();
    }
    function selectedAimPoint(){
      return sailing.character.active && combat.hp>0 && targets.get(attackTarget)?.hp>0
        ? aimAt(attackTarget,0,aimPosition) : null;
    }
    const combatStatsNow=()=>combatStats(combat,!sailing.character.active);
    function inAttackReach(stats,position,surface){
      const enemy=targets.get(attackTarget);
      if(hasTorso(attackTarget)){
        if(!stats.melee)return aimAt(attackTarget,0,targetPosition).distanceTo(position)<=stats.range;
        // La última pose del jefe puede haber cambiado durante el acercamiento.
        const chest=torsoSurface(attackTarget,position,stats.range);
        if(!chest)return false;
        targetPosition.copy(chest.anchor);
        const separation=Math.hypot(position.x-chest.anchor.x,position.z-chest.anchor.z)-chest.depth;
        return Math.abs(chest.flightY-position.y)<.32 && separation>=.12 && separation<=stats.range;
      }
      if(dragon){
        if(surface===undefined)surface=clawSurface(attackTarget,enemy,position);
        if(!surface)return false;
        targetPosition.copy(surface.anchor);
        return Math.hypot(position.x-targetPosition.x,position.z-targetPosition.z)<=surface.depth+stats.range;
      }
      attackTarget.getWorldPosition(targetPosition);
      return targetPosition.distanceTo(position)<=stats.range+(stats.melee?(enemy?.radius??0):0);
    }
    function combatActive() {
      const o=options.current;
      return o.navigating&&o.playing&&!o.suspended&&!document.hidden&&!contextLost&&!sailing.state.transit;
    }
    function inMindfocusPose() {
      return !!sailing.character.sakura || mindfocus || (character.inLotusPose && (!sailing.character.active || sailing.character.grounded));
    }
    function pickSakura(ray){
      if(!sailing.character.active||pet.selected||inMindfocusPose()||!combatActive())return;
      return ray.intersectObjects(island.sakuraParts,false)[0];
    }
    function canManageCharacter() {
      return combatActive() || (options.current.characterSheetOpen && !sailing.state.transit);
    }
    function orderAttack(event) {
      if (inMindfocusPose() || !combatActive() || combat.hp<=0) return false;
      const rect=renderer.domElement.getBoundingClientRect();
      attackPointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
      attackRay.setFromCamera(attackPointer,camera);
      const visibleTargets=[...targets.keys()].filter(isTargetVisible);
      if(pet.selected){
        for(const hit of attackRay.intersectObjects(visibleTargets,true)){
          let object=hit.object;
          while(object && !targets.has(object))object=object.parent;
          if(targets.get(object)?.hp>0){pet.order(object);return true;}
        }
        return false;
      }
      const tree=pickSakura(attackRay);
      let selected=null,corpse=null;
      const remains=new Map([...encounter.pickables,...(mirador?.pickables??[])]);
      for (const hit of attackRay.intersectObjects([...visibleTargets,...remains.keys()],true)) {
        if(tree&&tree.distance<hit.distance)break;
        let object=hit.object;
        while(object&&!targets.has(object)&&!remains.has(object)) object=object.parent;
        // Una criatura viva siempre tiene prioridad sobre los restos bajo sus pies.
        if(targets.get(object)?.hp>0){selected=object;break;}
        corpse??=remains.get(object);
      }
      if(!selected&&corpse){
        if(combat.miradorHunt.drops.includes(corpse))takePlate(corpse);
        else if(!encounter.loot(corpse,sailing.character.active?sailing.state.position:null))
          options.current.onSailingStatus('Acércate al cuerpo para recoger el botín.');
        return true;
      }
      if(!selected&&tree){
        if(sailing.visitSakura(tree.point)){
          cancelCombatOrder();pendingDestination=null;clearHover();
        }else options.current.onSailingStatus('Apoya los pies o entra en vuelo para visitar el sakura.');
        return true;
      }
      if(!selected){
        if(event.button===2 || event.pointerType==='touch') cancelCombatOrder();
        return false;
      }
      if(dragon && combat.aimingTongue){
        if(!sailing.character.active||!dragon.cast('languetazo',selected,sailing.state.position))return true;
        attackTarget=selected;
        attacking=true;
        autoAttack.order(selected,false);
        return true;
      }
      attackTarget=selected;
      pendingDestination=null;
      if (sailing.character.active) {
        sailing.character.cancelReturn();
        sailing.state.destination=null;
      }
      else sailing.stop();
      attacking=sailing.character.active;
      const stats=combatStatsNow();
      autoAttack.order(attackTarget,stats.melee && sailing.character.active);
      if(melee && !sailing.character.active)
        options.current.onSailingStatus('Desembarca para combatir cuerpo a cuerpo');
      else if (!inAttackReach(stats,sailing.state.position))
        options.current.onSailingStatus(stats.melee?'Acercándose al objetivo':'Objetivo fuera de alcance · acércate para atacar');
      return true;
    }
    function practice(id,amount) {
      trainProficiency(combat.proficiencies,id,amount);
      saveCombat(combat);
    }
    function spendMana(amount) {
      combat.mana-=amount;
      practice('magic',amount);
    }
    function hitSummonTarget(object,damage,type,critical,point,source=pet.state.position,impact,secondary=false) {
      impact??={direction:point.clone().sub(source),power:source===pet.state.position ? .84 : .65};
      return hitTarget(object,damage*combatStatsNow().auraMultiplier,type,critical,point,impact,secondary);
    }
    function hitSkeletonTarget(object,damage,type,critical,point,source,impact) {
      const factor=companyFactor(combat.necromancy.warriors.length);
      const dealt=hitSummonTarget(object,(damage+necromancerEffects.damage)*factor,type,critical,point,source,impact);
      if(dealt && necromancerEffects.magic>0 && hitSummonTarget(object,necromancerEffects.magic*factor,'magic',null,point,source,impact,true)) {
        necromancerEffects.markHit(targets.get(object));
      }
      return dealt;
    }
    function hitTarget(object, damage, type, critical=null, point=null, impact=null, secondary=false) {
      const target=targets.get(object);
      const dealt=applyDamage(target,damage,type);
      if (!dealt) return;
      pushEnemy(target,sailing.state.position,impact,critical,secondary);
      if(!target.training)combat.engaged=5;
      damageNumbers.show(object,dealt,type,camera,{critical,point,aura:combatStatsNow().spiritLevel>0});
      if(skeletons && target.hp===0) recordRemains(combat.necromancy,target,object.name,huntNow());
      // La baja y el objetivo se escriben juntos, también para aliados y efectos secundarios.
      if(target.hp===0&&target.slot&&inForestStory())recordForestKill(book,target);
      target.onHit?.(dealt,target.hp,impact,secondary);
      if (target.hp===0 && !target.training)awardHunt(target);
      return dealt;
    }
    function awardHunt(target){
      if(target.guardian&&inForestStory())creditGuardian(book,combat.forestHunt.released);
      const reward=grantHuntXp(combat,target,combatStatsNow().trainingXp,storage);
      if(reward)lastHunt={...reward,until:actorTime+5};
      else if(target.slot)saveCombat(combat);
    }
    if(combat.classId==='archer') sailing.orb.configureCombat({
      aim(ray){
        for(const [object,enemy] of targets){
          if(enemy.hp>0&&object.visible&&hasTorso(object)&&ray.intersectObject(object,true).length)
            return aimAt(object,0,new THREE.Vector3());
        }
      },
      canLaunch() {
        if (combatActive()&&combat.hp>0&&combat.mana>=STANDARD_ORB.cost) return true;
        options.current.onSailingStatus('Orbe no disponible · requiere 12 de maná');
        return false;
      },
      launched() { character.playSkill('orb');spendMana(STANDARD_ORB.cost); orbHits.clear(); },
      segment(start,end) {
        if (!combatActive()||combat.hp<=0||start.equals(end)) return;
        orbSegment.set(start,end);
        orbSegment.start.y+=ORB_HEIGHT;
        orbSegment.end.y+=ORB_HEIGHT;
        for (const [object,target] of targets) {
          if (target.hp<=0||orbHits.has(object)) continue;
          const contact=projectileContact(object,target,orbSegment.start,orbSegment.end,ORB_CORE_RADIUS);
          if(!contact)continue;
          orbHits.add(object);
          if(contact.blocked)continue;
          const stats=combatStatsNow();
          hitTarget(object,(STANDARD_ORB.power(stats.int)+stats.magicDamage)*stats.skillDamageMultiplier*stats.auraMultiplier,
            'magic',null,contact.point,{gesture:'Orbe ilusorio',direction:orbSegment.delta(new THREE.Vector3()),power:1.15});
        }
      },
    });
    const orbVisual = createOrbVisual(); scene.add(orbVisual.group);
    const checkpointVisual = createCheckpointVisual(); scene.add(checkpointVisual.group);
    const passageVisual=createPassageVisual(),layerAtmosphere=createLayerAtmosphere();scene.add(passageVisual.group,layerAtmosphere.group);
    let exploration = readWorldProgress(storage), worldContent = [], migratedExploration = false, pendingDestination = null;
    let tutorial=readTutorial(exploration,storage);
    if(inPractice)tutorial.boatUnlocked=true;
    if(tutorial.arrival&&combat.story.ending)tutorial.arrival=combat.story.ending;
    const book=combat.forestQuest;
    const inForestStory=()=>!inPractice&&tutorial.q1Started&&tutorial.boatUnlocked&&
      !!combat.story.ending&&tutorial.arrival===combat.story.ending;
    const questView=()=>forestObjective(book,sailing.state.position,targets,!sailing.character.active);
    setForestTide(inForestStory()&&book.lowTide);
    let storyVisual=null,forestNotice=null,songStart=null,songTime=0,pressedPedal=-1,saluteAt=-Infinity;
    let stoneLiftedAt=-Infinity,badgeFoundAt=-Infinity,printFoundAt=-Infinity;
    if(inForestStory()&&creditGuardian(book,combat.forestHunt.released))saveCombat(combat);
    let folded=false,showHistory=false;
    persistTutorial();
    sailing.setIslandEnabled(true);
    sailing.setBoatUnlocked(tutorial.boatUnlocked);
    const currentStep=()=>campaignStep(tutorial,combat.story,sailing.character.active && !sailing.state.transit &&
      (terrainHeight(sailing.state.position.x,sailing.state.position.z)!==null||onPier(sailing.state.position.x,sailing.state.position.z)),
      trackedQuest(book));
    function lessonTarget(){
      return tutorialTarget(currentStep(),waterLotuses,{...sailing.state.position,
        onFoot:sailing.character.active,charge:resonance.energy/boatStats(resonance).capacity});
    }
    const island=createIsland(),forest=createForest();scene.add(island.group,forest.group);
    const dummy=createTrainingDummy(registerCombatTarget);
    scene.add(dummy.group);
    function registerCombatTarget(object, target) {
      if(target.species)object.name=HUNT_CATALOG[target.species].name;
      targets.set(object,target);
      return () => { necromancerEffects?.forget(target); dragon?.forget(target); targets.delete(object); archery?.forget(object); if(attackTarget===object) attackTarget=null; };
    }
    function spawnOccupants(){
      return [...targets.values(),sailing.character.active?sailing.state.position:null,
        pet.deployed?pet.state.position:null,...(skeletons?.positions??[])];
    }
    function chooseVictim(enemy,hero){
      if(!hero)return null;
      const distance=p=>Math.hypot(p.x-enemy.x,p.y-enemy.y,p.z-enemy.z);
      const nearest=pet.deployed && distance(pet.state.position)<=distance(hero)?pet.state.position:hero;
      return skeletons?.chooseVictim(enemy,nearest) ?? nearest;
    }
    function damagePlayer(amount, type='physical', source=null, victim=null, contact=null, impact) {
      if (!combatActive()) return 0;
      const stats=combatStatsNow();
      if(stats.evasion>0 && amount>0 && combat.hp>0 && Math.random()*100<stats.evasion) {
        combat.engaged=5;
        if(victim===pet.state.position)pet.evade();
        else if(!skeletons?.knows(victim))character.playSkill('evasion');
        damageNumbers.show(victim===pet.state.position?pet.group:character.group,0,type,camera,{incoming:true,evaded:true});
        return 0;
      }
      amount*=100/(100+stats.auraDefense);
      if(skeletons?.knows(victim)) {
        if(type==='physical') amount*=100/(100+necromancerEffects.armor);
        const dealt=skeletons.receive(victim,amount,(model,loss)=>damageNumbers.show(model,loss,type,camera,{incoming:true,source,contact}),source,impact);
        if(dealt){combat.engaged=5;saveCombat(combat);}
        return dealt;
      }
      if(victim===pet.state.position){
        const dealt=pet.receive(amount,type,source,impact);
        if(dealt){combat.engaged=5;damageNumbers.show(pet.group,dealt,type,camera,{incoming:true,source,contact});}
        return dealt;
      }
      const dealt=applyDamage(combat,amount,type);
      if (!dealt) return 0;
      if(source && combat.hp>0)sailing.character.knockback(source,impact);
      if(type==='physical' && combat.gear.equipped.off==='shield')practice('shielding');
      combat.engaged=5;
      damageNumbers.show(character.group,dealt,type,camera,{incoming:true,source,contact});
      if (combat.hp===0) { cancelCombatOrder(); mindfocus=false; sailing.stop(); }
      return dealt;
    }
    const recentLoot={};
    const encounter=createRubyEncounter(combat,registerCombatTarget,damagePlayer,loot=>{
      saveCombat(combat);
      for(const key of ['gp','apples','swords']){
        if(loot[key])recentLoot[key]=(recentLoot[key]??0)+loot[key];
      }
      const contents=[loot.gp&&`${loot.gp} GP`, loot.apples&&`Manzana ×${loot.apples}`,
        loot.swords&&`Espada gastada ×${loot.swords}`].filter(Boolean);
      options.current.onSailingStatus(contents.length?'Botín recogido · '+contents.join(' · '):'Has revisado el cuerpo. Está vacío.');
    });
    scene.add(encounter.group);
    const wolves=createShadowWolves(combat,registerCombatTarget,damagePlayer,saveCombat);
    const golems=createWoodGolems(combat,registerCombatTarget,damagePlayer,saveCombat);
    const obsidianGolems=createObsidianGolems(combat,registerCombatTarget,damagePlayer,saveCombat);
    const dragons=createSandstoneDragons(combat,registerCombatTarget,damagePlayer,saveCombat,renderer);
    const lunarDragons=createLunarDragons(combat,registerCombatTarget,damagePlayer,saveCombat,renderer);
    let mirador=null,woodland=null,baphomet=null,chapterNotice=null,lastHunt=null;
    function takePlate(drop){
      const taken=mirador?.loot(drop,sailing.character.active?sailing.state.position:null);
      options.current.onSailingStatus(taken?'Placa de la guadaña recogida · ver diario':'Acércate a la placa de la guadaña.');
    }
    scene.add(wolves.group,golems.group,obsidianGolems.group,dragons.group,lunarDragons.group);
    const route=new THREE.Group();scene.add(route);
    const routeGeometry=new THREE.SphereGeometry(.38,8,6),routeMaterial=new THREE.MeshBasicMaterial({color:'#bef8d7'});
    for(let i=0;i<18;i++)route.add(new THREE.Mesh(routeGeometry,routeMaterial));
    let characterLift=CHARACTER_HOVER_CLEARANCE;
    let attacking=false, mindfocus=false, activeSpot=null;
    function atForestFocus(){
      if(!sailing.character.active||!sailing.character.grounded)return false;
      const p=sailing.state.position;
      const near=({x,z,r})=>Math.hypot(p.x-x,p.z-z)<r&&Math.abs(p.y-groundHeight(x,z))<.35;
      return near(stations.rest)||book.jobs.S3.step>=3&&near(stations.tusk);
    }
    function beginFocus(spot=null){
      mindfocus=true;
      spiritFocus.reset(atForestFocus()?{type:MINDFULL_SPOT}:spot);
      setFocusProgress(proficiencyStats(combat.proficiencies,'spirit'));
    }
    function attemptSpiritFocus() {
      if(!mindfocus || !combatActive()) return;
      const points=spiritFocus.attempt();
      if(points){
        practice('spirit',points);
        setFocusProgress(proficiencyStats(combat.proficiencies,'spirit'));
      }
    }
    function focusKey(event) {
      if(!mindfocus || !combatActive() || (event.code!=='ShiftLeft' && event.code!=='ShiftRight') ||
        event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if(!event.repeat) attemptSpiritFocus();
    }
    document.addEventListener('keydown',focusKey,true);
    function recordLessons(events){
      const next=advanceTutorial(tutorial,events);
      if(next!==tutorial){tutorial=next;persistTutorial();saveEnergy();}
    }
    function handleOrbChange(orb,event){
      // El salto ya ocurrió aunque el efecto visual termine antes del siguiente fotograma.
      if(event==='teleport'&&!sailing.character.active)recordLessons({teleported:true});
      options.current.onBoatState(previous=>({...previous,orb}));
    }
    function persistTutorial(){try{storage.setItem(TUTORIAL_KEY,JSON.stringify(tutorial));}catch{}}
    function rebuildContent(){worldContent=buildWorldContent(options.current.layout);options.current.onWorldContent?.(worldContent);}
    function publishExploration() {
      options.current.onWorldProgress?.(exploration, saveWorldProgress(exploration,storage));
    }
    const atmosphere = createAtmosphere(scene, options.current.skyMode);
    const pond = createPond(); scene.add(pond.surface);
    const graphics=createGraphics(renderer,scene,camera,atmosphere.light,pond);
    function drawGarden(){
      const o=options.current;
      renderer.info.reset();
      graphics.draw(o.graphics,t,o.editing?null:o.navigating?sailing.state.position:controls.target);
    }
    const wind = {};
    let t = 0, actorTime = 0, lastLotusHeight = 0;
    const lotusWater = {}, waterUp = new THREE.Vector3(0, 1, 0), lotusNormal = new THREE.Vector3();
    const guides = createWorldGuides(); scene.add(guides.group);
    const lotusAnchor = new THREE.Group(); scene.add(lotusAnchor);
    lotusAnchor.userData = { entityId: 'water-lotus', entityType: 'lotus', role: 'water-lotus' };
    lotusAnchor.scale.setScalar(LOTUS_SCALE);
    // Keep the light count stable across LOD/mode changes. Toggling a model's
    // visibility must not recompile every lit material in the scene.
    const originLight = new THREE.PointLight('#ff692b', 0, 3 * LOTUS_SCALE, 2); scene.add(originLight);
    let currentPalette = options.current.palette;
    let originDetail = options.current.navigating || options.current.editing ? 'medium' : 'high';
    let lotus = createLivingLotus(currentPalette, renderer, LOTUS_SCALE, { powerControlled: true, textureCache, detail: originDetail, pointLight: false }); lotusAnchor.add(lotus.group);
    let boat = createSailboat(renderer, currentPalette, { textureCache }); scene.add(boat.group);
    let deckLotus = createBoatLotus(renderer, currentPalette, { textureCache, detail: 'medium' }); boat.lotusMount.add(deckLotus.group);
    const character = createCharacter(renderer,props.classId); boat.group.add(character.group);
    let setLastBoat=null;
    const shamanShadow=sailing.character.usesBodyPhysics ? createShamanShadow(character.group) : null;
    if(shamanShadow)scene.add(shamanShadow.mesh);
    const spiritAura=createSpiritAura(character,1+skeletonBonuses(MAX_RAISE_RANK).capacity);
    scene.add(spiritAura.mesh);
    const wingTrail=createWingTrail(props.classId);scene.add(wingTrail.mesh);
    let savedProgress={};
    try {savedProgress=JSON.parse(storage.getItem(ENERGY_KEY))||{};}catch{}
    const resonance = createEnergyState(savedProgress), electricLink = createElectricLink(); scene.add(electricLink.group);
    let energyLayout, waterLotuses = [], fieldLotuses = [], saveElapsed = 0, detailBudget = 3;
    const hoverRay = new THREE.Raycaster(), hoverMouse = new THREE.Vector2();
    const pointer = { x: 0, y: 0, inside: false };
    let lastHover = -Infinity, hoverKey = '';
    let highlighted=null, restoreHighlight=null;
    function selectHighlight(object) {
      if (highlighted===object) return;
      restoreHighlight?.();
      highlighted=object;
      restoreHighlight=object ? highlightCreature(object) : null;
    }
    const clearHover = () => { pointer.inside = false; selectHighlight(null); hoverKey = ''; setHover(null); };
    const moveHover = event => {
      if (event.buttons) { clearHover(); return; }
      pointer.x = event.clientX; pointer.y = event.clientY; pointer.inside = true;
    };
    renderer.domElement.addEventListener('pointermove', moveHover);
    renderer.domElement.addEventListener('pointerleave', clearHover);
    function updateHover(now, o, showLotuses) {
      if (now - lastHover < 100) return;
      lastHover = now;
      if (!pointer.inside || o.suspended || document.pointerLockElement) {
        selectHighlight(null);
        if (hoverKey) { hoverKey = ''; setHover(null); }
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      hoverMouse.set((pointer.x - rect.left) / rect.width * 2 - 1, -(pointer.y - rect.top) / rect.height * 2 + 1);
      hoverRay.setFromCamera(hoverMouse, camera);
      const creatures=new Map(targets);
      for(const [object,stats] of skeletons?.hoverTargets ?? []) {
        creatures.set(object,{...stats,effects:necromancerEffects.buffBadges});
      }
      const roots=[];
      for (const [root,stats] of creatures) {
        let parent=root;
        while (parent?.visible) parent=parent.parent;
        if (!parent && root.parent && stats.hp>0) roots.push(root);
      }
      const tree=pickSakura(hoverRay);
      let creature=null;
      for (const hit of hoverRay.intersectObjects(roots,true)) {
        if(tree&&tree.distance<hit.distance)break;
        if (!hit.object.isMesh) continue;
        let part=hit.object;
        while (part?.visible && !creatures.has(part)) part=part.parent;
        if (creatures.has(part)) { creature=part; break; }
      }
      selectHighlight(creature);
      if (creature) {
        const stats=creatures.get(creature), hp=Math.ceil(stats.hp), maxHp=stats.maxHp;
        const x=Math.max(8,Math.min(rect.width-248,pointer.x-rect.left+16));
        const effects=stats.effects ?? necromancerEffects?.targetBadges(stats) ?? dragon?.targetBadges(stats) ?? [];
        const y=Math.max(8,Math.min(rect.height-(effects.length?150:110),pointer.y-rect.top+16));
        const rival=HUNT_CATALOG[stats.species];
        const reward=rival?huntReward(stats,combat.level,combatStatsNow().trainingXp):null;
        const key=[creature.uuid,hp,maxHp,reward?.xp,reward?.gap,x,y,...effects.map(({id,rank,seconds})=>[id,rank,seconds].join(':'))].join('/');
        if (key!==hoverKey) { hoverKey=key; setHover({name:creature.name,hp,maxHp,x,y,xp:reward?.xp,gap:reward?.gap,level:rival?.level,effects,training:stats.training,friendly:!!stats.effects}); }
        return;
      }
      if(tree){
        const x=Math.max(8,Math.min(rect.width-248,pointer.x-rect.left+16));
        const y=Math.max(8,Math.min(rect.height-132,pointer.y-rect.top+16));
        const key=['sakura',x,y,sailing.character.flying].join('/');
        if(key!==hoverKey){hoverKey=key;setHover({sakura:true,flying:sailing.character.flying,x,y});}
        return;
      }
      const item = showLotuses ? pickWaterLotus(hoverRay.ray, waterLotuses, t) : null;
      if (!item) { if (hoverKey) { hoverKey = ''; setHover(null); } return; }
      const x = Math.max(8, Math.min(rect.width - 248, pointer.x - rect.left + 16));
      const y = Math.max(8, Math.min(rect.height - 150, pointer.y - rect.top + 16));
      const connected = resonance.linkId === item.id;
      const key = `${item.id}:${item.energy.toFixed(1)}:${Math.ceil(item.refillLeft || 0)}:${connected}:${Math.round(x)}:${Math.round(y)}`;
      if (key !== hoverKey) { hoverKey = key; setHover({ lotus: { ...item }, connected, x, y }); }
    }
    function arriveOnFoot(p){
      const mooring=sailing.character.vessel.position;
      cancelCombatOrder();pet.selected=false;mindfocus=false;pendingDestination=null;
      sailing.startOnLand(p,inPractice?THUMB_MOORING:{x:mooring.x,z:mooring.z});
    }
    const enterCaldera=()=>arriveOnFoot({x:CALDERA.x,z:CALDERA.z+29});
    if(inPractice)enterCaldera();
    else if(tutorial.boatUnlocked || savedProgress.location?.vessel)
      sailing.character.restoreLocation(restoreForestLocation(savedProgress,tutorial.arrival));
    if(!tutorial.boatUnlocked && !sailing.character.active)sailing.startInAlba();
    if(sailing.character.active && combat.classId==='necromancer')attacking=true;
    if(!tutorial.boatUnlocked)options.current.onSailingStatus('Sigue las luces hacia la Pradera del Despertar.');
    if(sailing.character.grounded) characterLift=0;
    function saveEnergy() {
      try { storage.setItem(ENERGY_KEY, JSON.stringify({ version:2, energy: resonance.energy, received:resonance.received, level:resonance.level,
        delivered: resonance.delivered, restored: resonance.restored,
        forestVersion:2,location: sailing.character.saveLocation(),
        lotuses: Object.fromEntries(waterLotuses.map(item => [item.id, { energy: item.energy, signature: item.signature, refillLeft: item.refillLeft, waitForExit: item.waitForExit }])) })); } catch {}
    }
    window.addEventListener('pagehide', saveEnergy);
    function exploringOnFoot(){
      const c=sailing.character;
      return c.active&&c.grounded&&!c.returning&&!c.sakura&&!pet.selected&&combat.hp>0;
    }
    function faceFirstReflection(descending=false){
      const p=sailing.state.position;
      if(!book.lowTide||book.h1?.count||!(onPalm(p)||descending&&book.h1))return;
      sailing.state.heading=Math.atan2(p.x-SIRA_STONES[0].x,p.z-SIRA_STONES[0].z);
      sailing.focus();
    }
    function forestSnapshot(view){
      const {id,key,other,stage,job,point,distance,near}=view;
      const passage=forestPassage(book,sailing.state.position);
      return {id,key,other,stage,job:{...job,parts:[...job.parts]},point,distance:Math.round(distance),near,
        main:view.main,tales:openTales(book),tracked:book.tracked,ending:book.ending,outfit:book.outfit,
        siraBadge:!!book.h1?.badge,foundBadge:actorTime-badgeFoundAt<6,
        windPrint:!!book.h2,pearl:!!book.h2?.pearl,foundPrint:actorTime-printFoundAt<6,
        canAlign:forest.vista.inFrame&&!book.h2&&!sailing.framingVista,
        alignment:book.h2?0:forest.vista.progress,
        stoneAction:exploringOnFoot()&&actorTime-stoneLiftedAt>.85?stoneAction(book,sailing.state.position):null,
        lowTide:book.lowTide,canWait:canWaitForTide(book,sailing.state.position),afterBattle:book.jobs.S4.afterBattle,
        salute:finished(book,'S4')&&Math.hypot(sailing.state.position.x-stations.table.x,sailing.state.position.z-stations.table.z)<7,
        beat:ritualBeat(songTime,songStart),shortcut:passage?.name,rope:palmRope(book,sailing.state.position)?.name,
        cleared:Object.keys(quests).filter(q=>finished(book,q)),
        notice:forestNotice?.until>actorTime?forestNotice.text:null};
    }
    function forestAction(key,value){
      if(!combatActive()||combat.hp<=0||!inForestStory()||sailing.character.sakura)return;
      const view=questView(),p=sailing.state.position;
      if(key!==view.key)return;
      if((value==='branch'&&view.other)||value==='main'||openTales(book).includes(value)){
        if(value==='branch')book.branch=view.other;
        else book.tracked=value==='main'?null:value;
        songStart=null;pressedPedal=-1;mindfocus=false;pendingDestination=null;
        cancelCombatOrder();sailing.stop();
        tutorial=setHintClosed(tutorial,currentStep(),false);
        forestNotice=null;showHistory=false;persistTutorial();saveCombat(combat);
        return;
      }
      if(value==='outfit'&&book.ending){
        book.outfit=!book.outfit;saveCombat(combat);
        return;
      }
      if(value==='pearl'&&book.h2){
        book.h2.pearl=!book.h2.pearl;saveCombat(combat);return;
      }
      if(value==='align-wing'){
        if(finished(book,5)&&!book.h2&&exploringOnFoot()&&combat.engaged<=0&&!mindfocus){
          forest.vista.assist(p,camera,sailing);
        }
        return;
      }
      if(value==='land'&&!sailing.character.active&&atForestMooring(p)){
        arriveOnFoot(stations.pier);saveEnergy();return;
      }
      if(value==='route'||value==='shoal'){
        if(!sailing.character.active){
          const path=planSeaRoute(p,view.stage.kind==='letter'?buoy:THUMB_MOORING,waterLotuses);
          if(path)sailing.followRoute(path);
          else forestNotice={text:'Busca agua libre en la superficie para trazar el rumbo.',until:actorTime+5};
        }else{
          mindfocus=false;cancelCombatOrder();pet.selected=false;sailing.controlCompanion(null);
          pendingDestination=value==='shoal'?SHOAL_START:view.point;
        }
        return;
      }
      const delivery=!sailing.character.active&&view.stage.kind==='letter'&&view.near;
      if(!delivery&&!exploringOnFoot())return;
      if(value==='lift-stone'||value==='take-badge'){
        if(delivery||actorTime-stoneLiftedAt<=.85||!uncoverFootprints(book,p,value))return;
        if(book.h1.badge)badgeFoundAt=actorTime;
        else stoneLiftedAt=actorTime;
        saveCombat(combat);saveEnergy();return;
      }
      if(value==='tide'&&canWaitForTide(book,p)&&combat.engaged<=0){
        book.lowTide=!book.lowTide;setForestTide(book.lowTide);saveCombat(combat);
        faceFirstReflection();
        forestNotice={text:book.lowTide?'Bajamar · La arena asoma entre las islas.':'Pleamar · El mar cubre los pasos de arena.',until:actorTime+6};
        return;
      }
      if(value==='salute'&&finished(book,'S4')&&Math.hypot(p.x-stations.table.x,p.z-stations.table.z)<7){
        saluteAt=actorTime;return;
      }
      if(value==='shortcut'||value==='rope'){
        const link=value==='rope'?palmRope(book,p):forestPassage(book,p);
        if(link&&combat.engaged<=0){
          arriveOnFoot(link.to);
          if(value==='rope')faceFirstReflection(link.to===stations.palm);
          saveEnergy();
        }
        return;
      }
      if(!view.near||((view.stage.kind==='choice'||view.stage.kind==='dinner')&&combat.engaged>0))return;
      const result=solve(book,view,value,{focus:mindfocus,beat:ritualBeat(songTime,songStart)});
      if(!result)return;
      if(result.start)songStart=songTime;
      if(result.stop||view.stage.kind==='ritual'&&!result.start)songStart=null;
      if(view.stage.kind==='focus')mindfocus=false;
      if(view.stage.kind==='dinner'||delivery){
        cancelCombatOrder();sailing.stop();mindfocus=false;
        if(!delivery)arriveOnFoot(stations.table);
      }
      creditGuardian(book,combat.forestHunt.released);
      let message=result.message;
      if(result.reward){
        const {item,reward}=result;
        if(item)combat.gear.bag[item]=(combat.gear.bag[item]??0)+1;
        if(view.id==='S3'||view.id===4)combat.inventory.wingPrisms=(combat.inventory.wingPrisms??0)+(view.id==='S3'?2:1);
        if(view.id==='S4')saluteAt=actorTime;
        // El avance, el equipo y la XP comparten una única escritura de personaje.
        grantCombatXp(combat,reward,storage);
        message=(view.quest.after?view.id:'Q'+view.id)+' completada · +'+reward+' XP · '+view.quest.reward;
        folded=false;showHistory=false;
        tutorial=setHintClosed(tutorial,currentStep(),false);persistTutorial();
      }else saveCombat(combat);
      forestNotice=message?{text:message,until:actorTime+6}:null;
      saveEnergy();
    }
    function saveWhenHidden() {
      if (document.hidden) saveEnergy();
    }
    document.addEventListener('visibilitychange', saveWhenHidden);
    const linkSource = new THREE.Vector3(), linkTarget = new THREE.Vector3();
    const wake = createBoatWake(); scene.add(wake.mesh);
    const destinationMarker = new THREE.Group(); scene.add(destinationMarker);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: '#c5e6be', transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false });
    for (const radius of [.65, .95]) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(radius, radius + .035, 64), ringMaterial);
      ring.rotation.x = -Math.PI / 2; ring.position.y = .055; destinationMarker.add(ring);
    }
    const dustPositions = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      dustPositions[i * 3] = (Math.random() - .5) * 15;
      dustPositions[i * 3 + 1] = Math.random() * 6;
      dustPositions[i * 3 + 2] = (Math.random() - .5) * 12;
    }
    const dustGeometry = new THREE.BufferGeometry(); dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(dustGeometry, createSoftPointsMaterial({ color: 0xf8deb2, size: .035 * LOTUS_SCALE, opacity: .65 }));
    lotusAnchor.add(dust);
    function pose(position, target) {
      // Flush any pending orbital damping before handing the camera to flight.
      controls.enableDamping = false; controls.update(); controls.enableDamping = true;
      camera.position.copy(position); controls.target.copy(target); camera.lookAt(target); camera.updateMatrixWorld();
      pond.invalidate();
    }
    function focusLotus() {
      const p = options.current.layout.lotus;
      const swell = p.y === 0 ? oceanHeight(p.x, p.z, t) : 0; lastLotusHeight = swell;
      pose(new THREE.Vector3(p.x + 5.8 * LOTUS_SCALE, p.y + swell + 3.3 * LOTUS_SCALE, p.z + 10.6 * LOTUS_SCALE),
        new THREE.Vector3(p.x,p.y+swell+PAD_HEIGHT+LOTUS_CENTER*LOTUS_SCALE,p.z));
    }
    function overview() {
      const distance = (WORLD_RADIUS*1.1) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(camera.aspect, 1);
      pose(new THREE.Vector3(0, Math.min(distance, controls.maxDistance), .01), new THREE.Vector3());
    }
    function goTo(p) {
      if (!['x','y','z'].every(axis => Number.isFinite(p[axis]))) return;
      const land=p.y===0?groundHeight(p.x,p.z):null;
      const y=land??p.y,offset=land===null?12:27;
      const eye=Math.max(y,groundHeight(p.x,p.z+offset)??y)+(land===null?3:7);
      pose(new THREE.Vector3(p.x,eye,p.z+offset),new THREE.Vector3(p.x,y,p.z));
    }
    props.sceneRef.current = {
      startFlight: flight.start, focusLotus, overview, goTo,
      viewForest(view){
        if(!options.current.editing)return;
        // Cámaras de inspección del editor. No cambian la ubicación de la partida.
        const [point,dx,dz,h,aim]={
          coast:[FOREST,-185,560,535,6],
          meadow:[MOON_TREE,2,26,2.3,6],
          pond:[sites.T2,0,15,1.65,3.15],
          caldera:[sites.J3,0,22,2.15,6.3],
        }[view];
        const {x,z}=point,y=groundHeight(x,z)??0;
        pose(new THREE.Vector3(x+dx,(groundHeight(x+dx,z+dz)??0)+h,z+dz),new THREE.Vector3(x,y+aim,z));
      },
      focusBoat: () => sailing.focus(), stopBoat: () => {cancelCombatOrder(); sailing.stop();},
      cancelAttackOrder: () => {if(pet.selected)pet.clear();else cancelCombatOrder();},
      toggleAutoAttack(){
        if(autoAttack.enabled) {
          cancelCombatOrder();
          if(!sailing.manualMovement) sailing.state.velocity.set(0,0,0);
          options.current.onSailingStatus('Autoataque desactivado');
        } else {
          if(!combatActive() || combat.hp<=0 || inMindfocusPose()) return false;
          if(!sailing.character.active) {
            options.current.onSailingStatus('Desembarca con I para activar el autoataque');
            return false;
          }
          if(pet.selected){pet.selected=false;sailing.controlCompanion(null);}
          sailing.character.cancelReturn();
          pendingDestination=null;
          sailing.state.destination=null;
          autoAttack.start(sailing.state.position);
          attacking=true;
          options.current.onSailingStatus('Autoataque activo · radio de '+AUTO_ATTACK_RADIUS+' m · Z para desactivar');
        }
        renderer.domElement.focus();
        return autoAttack.enabled;
      },
      toggleCompanionControl(){
        if(!combatActive() || !sailing.character.active || sailing.character.sakura || !pet.deployed || combat.petAuto)return false;
        pet.selected=!pet.selected;
        if(pet.selected) cancelCombatOrder();
        sailing.controlCompanion(pet.selected?pet:null);
        renderer.domElement.focus();
        return true;
      },
      toggleCompanionAuto(){
        if(!combatActive() || !combat.ranks.companion || combat.hp<=0)return;
        combat.petAuto=!combat.petAuto;pet.selected=false;pet.clear();sailing.controlCompanion(null);
        saveCombat(combat);renderer.domElement.focus();
      },
      selectOrb: () => sailing.selectOrb(), teleportToOrb: () => sailing.teleportToOrb(),
      activateOrb: () => sailing.activateOrb(), cancelOrb: () => sailing.cancelOrb(),
      setHelm: (x, y) => sailing.setHelm(x, y), navigateTo: point => sailing.navigateTo(point),
      zoomBoat: factor => sailing.zoom(factor),
      setRunning: value => {sailing.setRunning(value);renderer.domElement.focus();},
      registerCombatTarget, damagePlayer,
      attemptSpiritFocus,
      lootNearby(id,requested) {
        if(!combatActive()||combat.hp<=0||!sailing.character.active)return;
        if(mirador?.nearest?.id===id)takePlate(mirador.nearest);
        else if(encounter.nearest?.id===id)encounter.loot(encounter.nearest,sailing.state.position,requested);
      },
      eatApple() { if(combatActive())consumeApple(combat,storage); },
      sellSword() {
        if(!canManageCharacter()||combat.hp<=0||!combat.inventory.swords)return;
        combat.inventory.swords--;
        combat.inventory.gp+=SWORD_VALUE;
        saveCombat(combat);
      },
      recoverPlayer() {
        if (!combatActive()||combat.hp>0) return;
        const stats=combatStatsNow();
        combat.hp=stats.maxHp; combat.mana=stats.maxMana; combat.engaged=0;
        if(inPractice||(inForestStory()&&releasedSarak(book)&&
          Math.hypot(sailing.state.position.x-CALDERA.x,sailing.state.position.z-CALDERA.z)<45))enterCaldera();
        else if(inForestStory()&&sailing.character.active&&sailing.state.position.z<-1230&&
          groundHeight(sailing.state.position.x,sailing.state.position.z)!==null){
          const id=available(book)[0];
          arriveOnFoot([null,stations.pier,stations.table,stations.dam,stations.bridge,stations.shop,
            stations.doors,stations.mosaic,stations.palm,stations.oar][id]);
        }
        else if(!tutorial.boatUnlocked || (sailing.character.onLand && !combat.story.ending)){
          const anchor=sailing.character.saveLocation().vessel;
          sailing.startInAlba();
          if(tutorial.boatUnlocked && anchor)sailing.character.restoreLocation({...sailing.character.saveLocation(),vessel:anchor});
          pet.selected=false;
        } else sailing.returnToLotus(options.current.layout.lotus);
        saveEnergy();
      },
      useCombatSkill(id) {
        if (inMindfocusPose()||!combatActive()||combat.hp<=0||!(combat.ranks[id]>0)) return false;
        if(dragon){
          if(!sailing.character.active||sailing.character.roll||!character.loaded)return false;
          if(id==='stomp'&&(!sailing.character.grounded||sailing.state.transit)){
            options.current.onSailingStatus('Stomp · aterriza antes de golpear el suelo');
            return false;
          }
          const cast=dragon.cast(id,attackTarget,sailing.state.position,sailing.character.grounded);
          if(cast&&id==='stomp'){
            pendingDestination=null;
            sailing.holdGround();
          }
          return cast;
        }
        if(id==='fireSandals'||id==='fireWings'){
          if(!toggleFireSpirit(combat,id))return false;
          options.current.onSailingStatus(!combat.fireTarget?'El zorro vuelve al hombro':
            id==='fireSandals'?'El zorro enciende las sandalias':'El zorro enciende las alas');
          return true;
        }
        if(id==='fusion') {
          if(!toggleFusion(combat)) return false;
          options.current.onSailingStatus(combat.fusionRequested?'El guardián se funde contigo':'El guardián vuelve a tu lado');
          return true;
        }
        if(id==='possession') {
          const changed=togglePossession(combat);
          options.current.onSailingStatus(!changed?'Equipa un arma en la mano principal':
            combat.possessedItem?'El guardián entra en el arma':'El guardián vuelve a tu lado');
          return changed;
        }
        if (skillsForClass(combat.classId)[id]?.passive) return false;
        if(Object.hasOwn(NECROMANCER_EFFECTS,id)) {
          const skill=NECROMANCER_EFFECTS[id], rank=combat.ranks[id];
          if(!rank || combat.mana<skill.cost) return false;
          const enemy=targets.get(attackTarget);
          if(skill.range && (!(enemy?.hp>0) || attackTarget.getWorldPosition(targetPosition).distanceTo(sailing.state.position)>skill.range)) {
            options.current.onSailingStatus('Selecciona un enemigo a menos de '+skill.range+' m');
            return false;
          }
          if(!necromancerEffects.cast(id,rank,enemy)) return false;
          character.playSkill(id);
          spendMana(skill.cost);
          options.current.onSailingStatus(skill.name+' · '+skill.power(rank));
          return true;
        }
        if(id==='tripleShot') {
          const stats=combatStatsNow(), enemy=targets.get(attackTarget);
          if(!combat.ranks.tripleShot || combat.tripleShotCooldown>0 || stats.melee || !(enemy?.hp>0) || !isTargetVisible(attackTarget)) return false;
          if(aimAt(attackTarget,0,targetPosition).distanceTo(sailing.state.position)>stats.range) {
            options.current.onSailingStatus('Triple Shot · objetivo fuera de alcance');
            return false;
          }
          character.playSkill('tripleShot');
          archery.prepareVolley(attackTarget,stats,enemy.centerY);
          combat.tripleShotCooldown=SKILLS.tripleShot.cooldown;
          return true;
        }
        if(id==='raise') {
          const canDeploy=sailing.character.active && groundHeight(sailing.state.position.x,sailing.state.position.z)!==null;
          if(!skeletons || !canDeploy){options.current.onSailingStatus('Alzar esqueleto requiere estar sobre tierra.');return false;}
          const state=combat.necromancy;
          const cost=skillsForClass(combat.classId).raise.cost;
          if(combat.mana<cost){options.current.onSailingStatus('Alzar esqueleto requiere 25 de maná.');return false;}
          const body=raiseSkeleton(state,combat.ranks.raise,sailing.state.position,huntNow());
          if(!body){
            options.current.onSailingStatus('Acércate a los restos de un enemigo caído (8 m).');
            return false;
          }
          spendMana(cost);
          character.playSkill('alzar');
          necromancerVisuals.conjure(character,skeletons.raised(body));saveCombat(combat);
          options.current.onSailingStatus('Guerrero esquelético alzado · '+body.name);
          return true;
        }
        if (id!=='heal') return false;
        const stats=combatStatsNow(), skill=SKILLS.heal;
        if (combat.cooldown>0||combat.mana<skill.cost||combat.hp>=stats.maxHp) return false;
        combat.hp=Math.min(stats.maxHp,combat.hp+skill.power(combat.ranks.heal, stats.int));
        character.playSkill('heal');
        spendMana(skill.cost); combat.cooldown=skill.cooldown;
        return true;
      },
      upgradeCombatSkill(id) {
        if (canManageCharacter()) return upgradeCombatSkill(combat,id,storage);
      },
      allocateAttribute(id) {
        if (canManageCharacter()) return allocateAttribute(combat,id,storage);
      },
      equipCombatItem(slot,id) {
        const weapon=combat.gear.equipped.main;
        if (!canManageCharacter()||combat.engaged>0||combat.hp<=0||!changeGear(combat,slot,id)) return false;
        if(combat.gear.equipped.main!==weapon){
          melee?.cancel();
          archery?.cancel();
        }
        const stats=combatStatsNow();
        combat.hp=Math.min(combat.hp,stats.maxHp);
        combat.mana=Math.min(combat.mana,stats.maxMana);
        saveCombat(combat);
        return true;
      },
      toggleMindfocus() {
        if(!combatActive() || combat.hp<=0 || (sailing.character.active && !sailing.character.grounded)) return false;
        if(sailing.character.sakura)return sailing.character.spot?sailing.leaveSakura():false;
        if(mindfocus)mindfocus=false;
        else beginFocus();
        cancelCombatOrder(); pendingDestination=null;
        if(sailing.character.active) sailing.stop();
        renderer.domElement.focus();
        return true;
      },
      toggleAttackStance: () => {
        const o=options.current;
        if(inMindfocusPose()||!o.navigating||!o.playing||o.suspended||document.hidden||contextLost||!sailing.character.active)return;
        attacking=!attacking;
        if(!attacking) cancelCombatOrder();
        renderer.domElement.focus();
      },
      getTutorial:()=>tutorial,
      forestAction,
      foldTutorial(value){folded=value;showHistory=false;},
      closeTutorial(id){
        if(id!==currentStep() || tutorial.closed.includes(id))return;
        tutorial=setHintClosed(tutorial,id,true);folded=false;showHistory=false;
        persistTutorial();renderer.domElement.focus();
      },
      showJournal(){
        folded=false;showHistory=true;
        tutorial=setHintClosed(tutorial,currentStep(),false);
        persistTutorial();
      },
      closeHistory(){showHistory=false;},
      followTutorialRoute:()=>{
        const o=options.current;if(!o.navigating||!o.playing||o.suspended||inMindfocusPose())return false;
        const target=lessonTarget();
        if(!target)return false;
        renderer.domElement.focus();
        if(sailing.character.active)return sailing.navigateTo(target);
        const course=planSeaRoute(sailing.state.position,target,waterLotuses);
        if(!course)o.onSailingStatus('No hay una ruta libre al nivel del mar. Acércate con el timón.');
        return sailing.followRoute(course);
      },
      moorAtForest(){
        if(!combatActive() || combat.hp<=0 || sailing.character.active)return false;
        const next=moorAtForest(tutorial,combat.story,sailing.state.position,exploration.checkpoints.includes(FIRST_LOTUS));
        if(next===tutorial)return false;
        sailing.stop();tutorial=next;persistTutorial();saveEnergy();
        exploration=markPlace(exploration,THUMB_DOCK.id,'visited');publishExploration();
        options.current.onSailingStatus('Embarcadero del Pulgar · Pulsa I para desembarcar');
        return true;
      },
      startQ1(){
        if(!combatActive() || combat.hp<=0 || sailing.character.active)return false;
        const next=beginForestStory(tutorial,combat.story,sailing.state.position,exploration.checkpoints.includes(FIRST_LOTUS));
        if(next===tutorial)return false;
        tutorial=next;persistTutorial();saveCombat(combat);saveEnergy();
        renderer.domElement.focus();return true;
      },
      receiveBoat(){
        if(!combatActive() || combat.hp<=0 || !sailing.character.active || sailing.character.sakura)return false;
        const next=receiveBoat(tutorial,combat.story,sailing.state.position,sailing.character.grounded);
        if(next===tutorial)return false;
        const landing=orbLanding(MOORING,[...waterLotuses,...islandObstacles(true)]);
        if(!landing || Math.hypot(landing.x-MOORING.x,landing.z-MOORING.z)>18){
          options.current.onSailingStatus('No queda agua libre para el velero. Despeja el muelle en el editor.');
          return false;
        }
        cancelCombatOrder();mindfocus=false;pendingDestination=null;pet.selected=false;
        sailing.boardAtDock(landing);
        tutorial=next;persistTutorial();saveEnergy();
        options.current.onSailingStatus('A bordo del Espíritu de Seda · WASD o timón para navegar');
        renderer.domElement.focus();return true;
      },
      resolveStory:(chapter,ending)=>{
        if(!combatActive() || !sailing.character.active || combat.hp<=0 ||
          chapter!==combat.story.chapter)return false;
        const reward=resolveChapter(combat.story,sailing.state.position,sailing.character.grounded,mindfocus,ending);
        if(!reward)return false;
        if(combat.ranks.companion)combat.petXp+=reward;
        grantCombatXp(combat,reward,storage);
        chapterNotice={text:'Recuerdo recuperado · +'+reward+' XP · Nv. '+combat.level,until:actorTime+5};
        exploration=markPlace(exploration,HUNTING_ZONES[chapter].id,'completed');
        publishExploration();
        mindfocus=false;
        renderer.domElement.focus();
        return true;
      },
      toggleCharacter: () => {
        const o=options.current;
        if(!o.navigating || !o.playing || o.suspended || document.hidden || contextLost)return false;
        if(!tutorial.boatUnlocked || combat.hp<=0)return false;
        if(pet.selected && sailing.character.active && !sailing.state.transit){
          pet.selected=false;
          sailing.controlCompanion(null);
        }
        const desembarcar=!sailing.character.active;
        const result=sailing.toggleCharacter();
        if(result.allowed){
          mindfocus=false;cancelCombatOrder();pendingDestination=null;
          if(desembarcar && combat.classId==='necromancer')attacking=true;
          renderer.domElement.focus();
        }
        return result.allowed;
      },
      jump: () => { if(!inMindfocusPose() && options.current.playing && !options.current.suspended){sailing.jump();renderer.domElement.focus();} },
      leaveSakura:()=>combatActive()&&sailing.leaveSakura(),
      setVertical: value => sailing.setVertical((sailing.character.sakura||!inMindfocusPose()) && options.current.playing && !options.current.suspended ? value : 0),
      getCharacterState: () => ({active:sailing.character.active,flying:sailing.character.flying,
        sakura:sailing.character.sakura?.mode,automatic:sailing.character.sakura?.automatic,spot:sailing.character.spot?.id,mindfocus,
        grounded:sailing.character.grounded,onLand:sailing.character.onLand,
        position:sailing.state.position.toArray(),boat:sailing.character.vessel.position.toArray(),distanceToBoat:sailing.character.distanceToBoat}),
      getWorldProgress: () => exploration,
      getWorldContent: () => worldContent,
      getNavigationState: () => ({x:sailing.state.position.x,y:sailing.state.position.y,z:sailing.state.position.z,transitioning:!!sailing.state.transit,distance:sailing.state.distance}),
      usePassage(id) {
        const o=options.current,position=sailing.state.position;
        const gateId=id || nearbyPassages(worldContent,position)[0]?.id;
        const result=planPassage(worldContent,position,gateId,waterLotuses,{paused:!o.playing||o.suspended||!o.navigating||document.hidden||contextLost,transitioning:!!sailing.state.transit});
        if(!result.allowed){o.onSailingStatus(result.reason);return result;}
        cancelCombatOrder();pendingDestination=null;exploration=markPlace(exploration,result.gate.id,'visited');publishExploration();
        sailing.transitionTo(result.landing);o.onSailingStatus(`${result.gate.type==='cyclone'?'Corriente de viento':'Corriente marina'} · hacia ${levelName(result.landing.y)}`);
        return {allowed:true};
      },
      requestMapDestination(point) {
        if (!options.current.navigating || !options.current.playing || options.current.infoOpen || contextLost) return false;
        if (!Number.isFinite(point?.x) || !Number.isFinite(point?.z) || Math.hypot(point.x, point.z) > NAVIGATION_RADIUS) return false;
        if (sailing.character.sakura || sailing.state.transit || (!sailing.character.onLand && (point.y ?? sailing.state.position.y)!==sailing.state.position.y)) return false;
        if(point.id==='forest-objective'&&inForestStory()){
          if(!sailing.character.active){
            if(questView().stage.kind!=='letter')return false;
            const course=planSeaRoute(sailing.state.position,buoy,waterLotuses);
            if(!course)return false;
            pendingDestination={course};return true;
          }
          point=questView().point;
          mindfocus=false;
        }else if (point.id && !visibleWorldContent(exploration, worldContent).some(item => item.id === point.id)) return false;
        if(!sailing.character.active && (point.type==='dock'||point.type==='temple'||point.id===FOREST.id)){
          const target=point.id===THUMB_DOCK.id||point.type==='temple'||point.id===FOREST.id?THUMB_MOORING:point.id==='zone-1-dock-alba'?MOORING:point;
          const course=planSeaRoute(sailing.state.position,target,waterLotuses);
          if(!course)return false;
          cancelCombatOrder();pendingDestination={course};return true;
        }
        cancelCombatOrder();pendingDestination = { x: point.x, y:sailing.state.position.y, z: point.z }; return true;
      },
      travelToCheckpoint(id) {
        const o = options.current;
        const travel = planCheckpointTravel(exploration, worldContent, sailing.state.position, id, [...waterLotuses,...islandObstacles(true)],
          { paused: !o.playing || !o.navigating || o.infoOpen || contextLost || document.hidden,
            inCombat: combat.engaged>0, onFoot:sailing.character.active });
        if (!travel.allowed) return travel;
        cancelCombatOrder();pendingDestination = null; sailing.transferTo(travel.landing);
        exploration = { ...exploration, lastCheckpoint: id }; publishExploration(); saveEnergy();
        o.onBoatState(previous => ({ ...previous, x: travel.landing.x, y:travel.landing.y, levelY:travel.landing.y, z: travel.landing.z, speed: 0,
          destination: null, orb: sailing.orb.snapshot() }));
        o.onSailingStatus(`Llegada a ${travel.destination.name} · checkpoint activado`);
        pond.invalidate(); return { allowed: true };
      },
      getOrbState: () => sailing.orb.snapshot(),
      getCameraState: () => sailing.getCameraState(),
      returnBoat: () => { if(!tutorial.boatUnlocked)return; mindfocus=false; cancelCombatOrder(); sailing.returnToLotus(options.current.layout.lotus); pond.invalidate(); },
      resetView: () => options.current.navigating ? sailing.focus() : focusLotus(),
      getPerformance: () => ({ fps: measuredFps, pixelRatio: renderer.getPixelRatio(), detailedLotuses: field.detailedCount,
        width:renderer.domElement.width,height:renderer.domElement.height,hdr:graphics.hdr,graphicsFallback:graphics.failed,
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures, programs: renderer.info.programs.length, contextLost }),
      getSeaState: () => ({ time: t, boat: { x: boat.group.position.x, y: boat.group.position.y, z: boat.group.position.z,
        pitch: boat.group.rotation.x, roll: boat.group.rotation.z, heading: boat.group.rotation.y },
        waterHeight: oceanHeight(boat.group.position.x, boat.group.position.z, t) }),
      capture: () => { graphics.invalidate(); drawGarden(); return renderer.domElement.toDataURL('image/png'); },
    };
    let viewportWidth=0,viewportHeight=0,nextPixelRatio=maxPixelRatio,resizePending=false;
    const resize = () => {
      const { width, height } = el.getBoundingClientRect(); if (!width || !height) return;
      if(width===viewportWidth && height===viewportHeight)return;
      viewportWidth=width;viewportHeight=height;resizePending=true;
      pixelCeiling = Math.min(maxPixelRatio, Math.sqrt(1600000 / (width * height)));
      nextPixelRatio=Math.min(nextPixelRatio,pixelCeiling);
    };
    const observer = new ResizeObserver(resize); observer.observe(el); resize();
    let editing = options.current.editing, navigating = options.current.navigating;
    if (navigating) sailing.focus(); else focusLotus();
    let frame, last = performance.now(), opening = options.current.bloom, lastHud = 0;
    let sampleTime = 0, sampleFrames = 0, stableWindows = 0;
    const resetTiming = () => { last = performance.now(); sampleTime = 0; sampleFrames = 0; stableWindows = 0; };
    document.addEventListener('visibilitychange', resetTiming);
    const onContextLost = event => { event.preventDefault(); contextLost = true; options.current.onReady(false); saveEnergy(); };
    const onContextRestored = () => { contextLost = false; resetTiming(); graphics.invalidate(); options.current.onReady(true); };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
    function animate(now) {
      frame = requestAnimationFrame(animate);
      // The first rAF timestamp can predate scene setup or a visibility reset.
      // A negative step would reverse regeneration and amplify camera damping.
      const elapsed = Math.max(0, (now - last) / 1000); last = now;
      if (document.hidden || contextLost) return;
      // Resizing clears the canvas. Resize before drawing the same frame, never after presenting it.
      if(resizePending && viewportWidth>0 && viewportHeight>0){
        renderer.setDrawingBufferSize(viewportWidth,viewportHeight,nextPixelRatio);
        camera.aspect=viewportWidth/viewportHeight;camera.updateProjectionMatrix();
        pond.invalidate();resizePending=false;
      }
      const dt = Math.min(elapsed, .05), o = options.current;
      if (o.editing !== editing || o.navigating !== navigating) {
        editing = o.editing; navigating = o.navigating;
        camera.fov = editing ? 65 : navigating ? 55 : 38; camera.updateProjectionMatrix();
        if (navigating) sailing.focus(); else if (!editing) focusLotus();
      }
      controls.enabled = !editing && !navigating && !o.suspended;
      flight.setEnabled(editing && !o.suspended);
      if(!navigating || (sailing.character.active && !sailing.character.grounded)) mindfocus=false;
      sailing.setEnabled(navigating && !o.suspended, { preserveMovement: o.mapOpen || o.characterSheetOpen });
      if (!navigating) sailing.orb.dismiss();
      const desiredDetail = navigating || editing ? 'medium' : 'high';
      if (desiredDetail !== originDetail) {
        lotus.dispose(); disposeMeshes(lotus.group); lotusAnchor.remove(lotus.group); originDetail = desiredDetail;
        lotus = createLivingLotus(currentPalette, renderer, LOTUS_SCALE, { powerControlled: true, textureCache, detail: originDetail, pointLight: false }); lotusAnchor.add(lotus.group);
      }
      if (o.palette !== currentPalette) {
        lotus.dispose(); disposeMeshes(lotus.group); lotusAnchor.remove(lotus.group);
        energyLayout = null; currentPalette = o.palette; lotus = createLivingLotus(currentPalette, renderer, LOTUS_SCALE, { powerControlled: true, textureCache, detail: originDetail, pointLight: false }); lotusAnchor.add(lotus.group); pond.invalidate();
        boat.lotusMount.remove(deckLotus.group); deckLotus.dispose(); disposeMeshes(deckLotus.group);
        character.group.removeFromParent();
        if(pet.group.parent===boat.group)pet.group.removeFromParent();
        boat.dispose(); disposeMeshes(boat.group); scene.remove(boat.group);
        boat = createSailboat(renderer, currentPalette, { textureCache }); scene.add(boat.group);
        deckLotus = createBoatLotus(renderer, currentPalette, { textureCache, detail: 'medium' }); boat.lotusMount.add(deckLotus.group);
      }
      const simulationDt = o.playing && !o.suspended ? dt * o.speed : 0;
      t += simulationDt;
      sampleSeaWind(t,wind);
      atmosphere.update(o.skyMode,simulationDt,t,dt,camera.position);
      actorTime += navigating ? (o.playing && !o.suspended ? dt : 0) : simulationDt;
      opening = THREE.MathUtils.damp(opening, o.bloom, 5, dt);
      const origin = o.layout.lotus;
      if (origin.y === 0) sampleOcean(origin.x, origin.z, t, lotusWater);
      else { lotusWater.height = lotusWater.slopeX = lotusWater.slopeZ = 0; }
      lotusAnchor.position.set(origin.x, origin.y + lotusWater.height + PAD_HEIGHT, origin.z);
      lotusNormal.set(-lotusWater.slopeX, 1, -lotusWater.slopeZ).normalize();
      lotusAnchor.quaternion.setFromUnitVectors(waterUp, lotusNormal);
      if (controls.enabled) {
        const rise = lotusWater.height - lastLotusHeight;
        camera.position.y += rise; controls.target.y += rise;
      }
      lastLotusHeight = lotusWater.height;
      lotusAnchor.visible = o.layout.lotus.visible && camera.position.distanceToSquared(lotusAnchor.position) < 10000;
      if (energyLayout !== o.layout) {
        const definitions = [{ ...createWaterLotus({ ...o.layout.lotus, id: 'water-lotus', name: 'Loto de origen', palette: currentPalette, diameter: LOTUS_DIAMETER }), y: o.layout.lotus.y }, ...(o.layout.lotuses || [])];
        const previous = new Map(waterLotuses.map(item => [item.id, item]));
        waterLotuses = definitions.map(definition => {
          const item = restoreLotus(definition, previous.get(definition.id) || savedProgress.lotuses?.[definition.id]);
          if (item.energyRole === 'taker' && exploration.checkpoints.includes(item.id)) item.energy = item.capacity;
          return item;
        });
        fieldLotuses = waterLotuses;
        energyLayout = o.layout;
        rebuildContent();
        if (!migratedExploration) {
          // Backfill old completed lotuses without replaying their celebrations.
          exploration = updateWorldProgress(exploration, worldContent, waterLotuses, null, false).progress;
          migratedExploration = true; publishExploration();
        }
      }
      const effectiveSpeed = chargedBoatSpeed(o.boatSpeed, resonance.energy / boatStats(resonance).capacity);
      sailing.controlCompanion(pet.selected && pet.deployed && sailing.character.active && !sailing.state.transit?pet:null);
      dummy.update(navigating,combatActive()?dt:0);
      let approach=null,surface=null;
      const groundCombatStats=combatStats(combat);
      if(woodland&&sailing.character.active&&sailing.character.grounded)
        groundCombatStats.groundSpeedMultiplier=(groundCombatStats.groundSpeedMultiplier??1)*woodland.speedAt(sailing.state.position);
      if(!navigating && autoAttack.enabled) cancelCombatOrder();
      if(combatActive() && sailing.character.active && !pet.selected && combat.hp>0 && !inMindfocusPose()){
        const position=sailing.state.position;
        if(autoAttack.enabled){
          attackTarget=autoAttack.select(targets,attackTarget,position,groundCombatStats);
          if(!autoAttack.enabled){
            cancelCombatOrder();
            o.onSailingStatus('Saliste del área · autoataque desactivado');
          }
        }
        if(attackTarget && !isTargetVisible(attackTarget))attackTarget=null;
        const enemy=targets.get(attackTarget);
        if(groundCombatStats.melee && hasTorso(attackTarget)){
          surface=torsoSurface(attackTarget,position,groundCombatStats.range);
          groundCombatStats.contactObstacle=surface?.obstacle;
        }else if(dragon){
          surface=clawSurface(attackTarget,enemy,position);
          groundCombatStats.contactObstacle=surface?.obstacle;
        }
        if(!dragon?.casting&&!combat.aimingTongue)
          approach=autoAttack.approach(attackTarget,enemy,position,groundCombatStats,sailing.manualMovement,surface);
      }
      const holdPosition=inMindfocusPose()||dragon?.swing?.id==='stomp';
      sailing.update(dt,effectiveSpeed,o.playing && !o.suspended && combat.hp>0,waterLotuses,elapsed,surface?.anchor??selectedAimPoint(),holdPosition,approach,groundCombatStats,melee?.framing);
      const journey=sailing.character.sakura;
      const spot=navigating&&combat.hp>0?sailing.character.spot:null;
      if(spot!==activeSpot){
        activeSpot=spot;
        if(spot)beginFocus(spot);
        else mindfocus=false;
      }
      if (!navigating) pendingDestination = null;
      if (pendingDestination && navigating && !o.suspended && o.playing) {
        if(pendingDestination.course)sailing.followRoute(pendingDestination.course);
        else sailing.navigateTo(pendingDestination);
        pendingDestination=null;
      }
      orbVisual.update(sailing.orb.state, t, navigating, sailing.state.position);
      const boatState = sailing.state;
      const vesselState = sailing.character.vessel, onFoot=sailing.character.active;
      const hero=onFoot&&combat.hp>0?boatState.position:null;
      if(combatActive()) necromancerEffects?.update(dt);
      if(combatActive()) dragon?.advance(dt);
      let petTarget=targets.get(attackTarget)?.hp>0 && isTargetVisible(attackTarget)?attackTarget:null;
      if(!petTarget && combat.petAuto && pet.deployed && hero && combatActive()){
        let closest=groundCombatStats.range**2;
        for(const [object,enemy] of targets){
          if(enemy.hp<=0 || enemy.training || enemy.passive || !isTargetVisible(object))continue;
          const distance=object.getWorldPosition(targetPosition).distanceToSquared(pet.state.position);
          if(distance<=closest){closest=distance;petTarget=object;}
        }
      }
      const petOnDeck=!onFoot || !!boatState.transit ||
        groundHeight(boatState.position.x,boatState.position.z)===null;
      const petParent=petOnDeck?boat.group:scene;
      if(pet.group.parent!==petParent)petParent.add(pet.group);
      pet.update(combatActive()?dt:0,navigating,boatState.position,groundCombatStats,petTarget,
        object=>targets.get(object)?.hp>0 && isTargetVisible(object)?targets.get(object):null,waterLotuses,true,petOnDeck);
      const skeletonLeader=navigating && !boatState.transit ? hero : null;
      skeletons?.update(skeletonLeader,combat.ranks.raise,targets,attackTarget,combatActive()?dt:0,huntNow(),groundCombatStats);
      if(necromancerVisuals) {
        necromancerVisuals.group.visible=navigating;
        if(navigating) necromancerVisuals.update(actorTime,skeletons.positions,necromancerEffects.buffBadges,targets,necromancerEffects,skeletons);
      }
      encounter.update(navigating,combatActive(),dt,hero,chooseVictim,spawnOccupants);
      wolves.update(navigating,combatActive(),dt,hero,groundCombatStats.range,chooseVictim,spawnOccupants);
      golems.update(navigating,combatActive(),dt,hero,undefined,chooseVictim,spawnOccupants);
      obsidianGolems.update(navigating,combatActive(),dt,hero,undefined,chooseVictim,spawnOccupants);
      dragons.update(navigating,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,skeletons?.positions,spawnOccupants);
      lunarDragons.update(navigating,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,skeletons?.positions,spawnOccupants);
      const awake=miradorOpen(combat.story);
      if(awake && !mirador && navigating){
        mirador=createMirador(combat,registerCombatTarget,damagePlayer,saveCombat,renderer);
        scene.add(mirador.group);
      }
      mirador?.update(awake&&navigating,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,skeletons?.positions,camera,spawnOccupants);
      const arenaOpen=inPractice||inForestStory()&&releasedSarak(book);
      const inArena=arenaOpen&&navigating&&!!hero&&Math.hypot(hero.x-CALDERA.x,hero.z-CALDERA.z)<(inPractice?45:32);
      if(inArena&&!baphomet){
        baphomet=createBaphomet(combat,registerCombatTarget,damagePlayer,saveCombat,renderer);
        scene.add(baphomet.group);
        baphomet.ready.catch(error=>console.error('Carga de Baphomet',error));
      }
      baphomet?.update(inArena,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,
        skeletons?.positions??[],camera,spawnOccupants);
      if(!inPractice&&!woodland&&navigating&&hero&&Math.hypot(hero.x-FOREST.x,hero.z-FOREST.z)<190*FOREST_SCALE){
        woodland=createForestEncounter(combat,registerCombatTarget,damagePlayer,saveCombat,awardHunt);
        scene.add(woodland.group);
      }
      const activeQuest=inForestStory()?available(book)[0]:null;
      const waitingGuardian=activeQuest===3&&book.jobs[3].step<3?'J1':
        activeQuest===6&&book.jobs[6].step<3?'J2':null;
      woodland?.update(combatActive(),dt,navigating?hero:null,chooseVictim,pet.deployed?pet.state.position:null,
        skeletons?.positions??[],camera,spawnOccupants,waitingGuardian);
      let startSwing=false;
      if (combatActive()) {
        const stats=combatStatsNow();
        stepCombat(combat,dt,stats);
        archery?.advance(dt);
        let canAim=false;
        if (attackTarget && (!(targets.get(attackTarget)?.hp>0) || !isTargetVisible(attackTarget))) attackTarget=null;
        if (attackTarget&&combat.hp>0) {
          if (inAttackReach(stats,boatState.position,surface)) {
            const dx=boatState.position.x-targetPosition.x, dz=boatState.position.z-targetPosition.z;
            const bearing=Math.atan2(dx,dz);
            if (!onFoot) boatState.heading=bearing;
            canAim=!onFoot || Math.hypot(dx,dz)<.01 || Math.cos(bearing-boatState.heading)>.93;
          }
        }
        if(melee) {
          startSwing=canAim && combat.attackTimer===0;
        } else if(stats.melee) {
          if(canAim && combat.attackTimer===0) {
            const {damage,critical}=rollAttack(stats.damage,stats);
            // Si la elfa equipa un arma cuerpo a cuerpo, la línea de alcance
            // parte de la mano de la elfa y termina en la primera superficie.
            const high=hasTorso(attackTarget);
            const hand=high?character.getLinkPosition(nockPosition):null;
            const contact=high?torsoCrossing(attackTarget,hand,targetPosition):null;
            const reached=!high || (contact && !contact.blocked && hand.distanceTo(contact.point)<=stats.range);
            if(reached && hitTarget(attackTarget,damage,'physical',critical,contact?.point) &&
              !targets.get(attackTarget)?.training)practice(stats.attackSkill);
            combat.attackTimer=stats.interval;
          }
        } else if(archery.prepare(dt,canAim?attackTarget:null,stats,combat.attackTimer===0 && character.wandReady,targets.get(attackTarget)?.centerY??0))
          combat.attackTimer=stats.interval;
      }
      boat.group.visible=tutorial.boatUnlocked || (!!combat.story.ending && atAlbaDock(boatState.position,sailing.character.grounded));
      boat.group.position.x = vesselState.position.x; boat.group.position.z = vesselState.position.z;
      boat.group.rotation.y = vesselState.heading;
      const activeSeconds = o.playing && !o.suspended ? Math.max(0, elapsed) : 0;
      if(tutorial.boatUnlocked && navigating && activeSeconds>0 && !boatState.transit){
        stepEnergy(resonance,waterLotuses,vesselState.position,activeSeconds,!onFoot&&vesselState.velocity.lengthSq()>.001);
        const great=waterLotuses.find(l=>l.id===FIRST_LOTUS);
        recordLessons({
          sailed:vesselState.distance,received:resonance.received>0,
          greatEnergy:great?.energy,greatCapacity:great?.capacity,
          lit:exploration.checkpoints.includes(FIRST_LOTUS),
          orb:onFoot?null:sailing.orb.state,
        });
      }
      if (navigating && activeSeconds > 0 && !boatState.transit) {
        const discoveryPosition=sailing.character.onLand?{...boatState.position,y:0}:boatState.position;
        const result = updateWorldProgress(exploration, worldContent, waterLotuses, discoveryPosition);
        if (result.progress !== exploration) {
          exploration = result.progress; publishExploration();
          if (result.unlocked.length) { saveEnergy(); o.onZoneUnlocked?.(result.unlocked); }
        }
      }
      const step=currentStep(), tracking=!!hero && step?.startsWith('alba-');
      const atForest=!onFoot&&atForestMooring(boatState.position);
      if(hero&&combatActive()&&inForestStory()&&!sailing.character.returning&&wetLetter(book,hero)){
        saveCombat(combat);
        forestNotice={text:'El pliego se mojó. Nilo puede secarlo en el taller.',until:actorTime+6};
      }
      const mission=inForestStory()?questView():null;
      const observing=mission&&combatActive()&&exploringOnFoot()&&combat.engaged<=0&&!mindfocus;
      if(forest.vista.update(!!mission&&finished(book,5),!!book.h2,observing?hero:null,
        navigating?boatState.position:editing?camera.position:null,camera,actorTime,dt)&&collectWindPrint(book)){
        printFoundAt=actorTime;saveCombat(combat);saveEnergy();
      }
      const objective=tracking?storyTarget(combat.story,hero,targets):mission&&hero&&mission.stage.kind!=='won'?mission.point:null;
      if(mission){
        if(combatActive())songTime+=dt;
        if(hero&&combatActive()&&exploringOnFoot()&&followReflections(book,hero)){
          saveCombat(combat);saveEnergy();
        }
        if(!mission.near||!hero||!sailing.character.grounded||ritualBeat(songTime,songStart)===null)songStart=null;
        if(navigating&&boatState.position.z<-1230&&!storyVisual){
          storyVisual=createForestStory(scene,forest.gate);
        }
        storyVisual?.update(navigating?hero:null,book,mission,targets,actorTime,
          ritualBeat(songTime,songStart),songStart===null?0:songTime-songStart,
          navigating?boatState.position:null,atmosphere.light.night,actorTime-saluteAt);
        if(hero&&mission.stage.kind==='pedals'&&mission.near&&sailing.character.grounded&&combatActive()){
          let pad=-1;
          for(let i=0;i<9;i++){
            const p=pedalPosition(i);
            if(Math.hypot(hero.x-p.x,hero.z-p.z)<.56)pad=i;
          }
          if(pad!==pressedPedal&&pad>=0)forestAction(mission.key,pad);
          pressedPedal=pad;
        }else pressedPedal=-1;
      }
      island.update(navigating||editing,actorTime,combat.story);
      forest.group.visible=navigating||editing;
      const west=step==='V7'&&!onFoot&&boatState.position.z>WEST_PASS.z+5;
      const seaGoal=mission?.stage.kind==='letter'?boatState.destination??buoy:THUMB_MOORING;
      const guideTarget=objective || (mission&&mission.stage.kind!=='won'&&!onFoot?seaGoal:null) || (step==='V7'&&boatState.destination) || (west?WEST_PASS:lessonTarget());
      route.visible=navigating&&!!guideTarget;
      if(route.visible){
        const distance=Math.hypot(guideTarget.x-boatState.position.x,guideTarget.z-boatState.position.z);
        const count=Math.min(route.children.length,Math.floor(distance/(objective?3:6)));
        route.children.forEach((dot,i)=>{
          dot.visible=i<count;
          if(!dot.visible)return;
          const u=(i+1)/(count+1);
          const x=THREE.MathUtils.lerp(boatState.position.x,guideTarget.x,u);
          const z=THREE.MathUtils.lerp(boatState.position.z,guideTarget.z,u);
          const land=objective||sailing.character.onLand?groundHeight(x,z):null;
          dot.position.set(x,(land??oceanHeight(x,z,t))+.6,z);
          dot.scale.setScalar((objective?.52:1)*(.7+.3*Math.sin(t*3-i*.5)));
        });
      }
      checkpointVisual.update(exploration, worldContent, t, navigating);
      const layerY=boatState.transit?boatState.transit.from.y:sailing.character.onLand?0:boatState.position.y;
      passageVisual.update(worldContent,boatState.position,t,navigating||editing,editing?o.selection.y:layerY);
      layerAtmosphere.update(boatState.position,t,navigating && !sailing.character.onLand);
      const stats = boatStats(resonance), charge = resonance.energy / stats.capacity;
      const originPower = waterLotuses[0].energy / waterLotuses[0].capacity;
      lotusAnchor.localToWorld(originLight.position.set(0,LOTUS_CENTER,0));
      originLight.color.set({ ember: '#ff692b', sakura: '#f6a0a4', moon: '#d1abe7' }[currentPalette]);
      originLight.intensity = o.layout.lotus.visible ? originPower * 18 * LOTUS_SCALE ** 2 : 0;
      lotus.setSaturation(originPower);
      if (lotusAnchor.visible) lotus.update(t, navigating ? originPower : opening, originPower);
      dust.material.opacity = originPower * .65;
      dust.visible = originPower > 0;
      field.update(fieldLotuses, camera, t, now, detailBudget, lotusAnchor.visible ? 'water-lotus' : null);
      const targetScale = stats.scale;
      deckLotus.group.scale.setScalar(THREE.MathUtils.damp(deckLotus.group.scale.x, targetScale, 3, dt));
      deckLotus.update(t, charge); boat.setEnergy(charge);
      boat.setForestRewards(!!mission&&finished(book,'S2'),!!mission&&!!book.ending,!!mission&&!!book.h1?.badge,!!mission&&!!book.h2?.pearl);
      if(mission&&book.ending){
        if(!setLastBoat&&(combat.classId!=='dragon'||character.loaded))
          setLastBoat=lastBoatAppearance(character,combat.classId);
        setLastBoat?.(book.outfit);
      }
      boat.update(t, vesselState.velocity.length(), simulationDt,vesselState.position.y,wind,vesselState.velocity);
      const motion=sailing.character.motion;
      if(onFoot) {
        if(character.group.parent!==scene)scene.add(character.group);
        // Blend wave support out just above the surface, so takeoff is continuous.
        const origin=motion?.position ?? boatState.position;
        // El dragón prepara las patas sobre el terreno. La ola bajo el muelle
        // no debe desplazar la raíz entre el último batido y el apoyo.
        const waterSupport=sailing.character.flying&&(!dragon||groundHeight(origin.x,origin.z)===null)
          ?oceanHeight(origin.x,origin.z,t)*Math.max(0,1-Math.abs(origin.y)/2):0;
        characterLift=journey?0:motion?.offset ?? THREE.MathUtils.damp(characterLift,sailing.character.flying?CHARACTER_HOVER_CLEARANCE:0,8,dt);
        character.group.position.set(origin.x,origin.y+waterSupport+characterLift,origin.z);
        character.group.rotation.set(0,motion?.heading??boatState.heading,0);
        sailing.setSurfaceHeight(character.group.position.y-(motion?.heave??0));
      } else {
        if(character.group.parent!==boat.group)boat.group.add(character.group);
        character.group.position.set(-.27,.37,1.40);character.group.rotation.set(0,0,0);
        sailing.setSurfaceHeight(boat.group.position.y);
      }
      deckLotus.getLinkPosition(linkTarget);
      if(attackTarget) {
        aimAt(attackTarget,targets.get(attackTarget)?.centerY??0,attackAim);
      }
      if(journey?.mode==='climb')journey.fitTrunk(island.sakuraParts);
      const dining=mission?.stage.kind==='choice'&&mission.near&&!folded&&!tutorial.closed.includes('Q9')&&
        onFoot&&sailing.character.grounded&&!sailing.character.returning&&!pet.selected&&
        boatState.velocity.length()<.1&&combat.engaged<=0;
      const pose={motion,camera,mindfocus:mindfocus||dining,journey,seated:!onFoot,grounded:onFoot&&(sailing.character.grounded||!!journey?.walking),staffStowed:onFoot&&!attacking,
        possession:combat.possession,fusion:combat.fusion,firePhase:combat.firePhase,
        groundSpeedMultiplier:groundCombatStats.groundSpeedMultiplier,weapon:combat.gear.equipped.main ?? null,
        jumping:onFoot&&!journey&&!sailing.character.flying&&!sailing.character.grounded,
        impactAtHeading:onFoot&&!journey&&combat.hp>0 ? sailing.character.reaction : null,
        attacking:onFoot&&attacking,shooting:archery?.shooting,secondShot:archery?.secondShot,castVariant:archery?.castVariant,
        focusPower:(combat.ranks.focus??0)/SKILLS.focus.maxRank,
        aimPoint:attackTarget?attackAim:null,tension:archery?.tension,recoil:archery?.recoil,
        releasingVolley:archery?.releasingVolley,
        velocity:boatState.velocity,speed:boatState.velocity.length(),heading:motion?.heading??boatState.heading,
        verticalSpeed:sailing.character.verticalSpeed,arrival:sailing.character.arrival,fastFlight:sailing.fastFlight || sailing.character.returning,
        parkourRoll:boatState.transit ? null : sailing.character.roll};
      let impact=null;
      if(melee && !journey && combatActive() && onFoot && !pose.parkourRoll && combat.hp>0){
        const target=attackTarget, enemy=targets.get(target), stats=combatStatsNow();
        const result=melee.update(dt,actorTime,character,pose,target,enemy,stats,startSwing);
        if(result?.started) combat.attackTimer=result.interval??stats.interval;
        if(result?.point)impact=result;
        if(impact && !impact.blocked) {
          const {damage,critical,magic}=rollAttack(stats.damage,stats);
          if(hitTarget(target,damage*result.damageFactor,'physical',critical,impact.point,impact)){
            if(magic) hitTarget(target,magic,'magic',null,impact.point,null,true);
            if(!enemy.training)practice(stats.attackSkill);
          }
        }
      }else{
        if(!navigating || !onFoot || pose.parkourRoll || combat.hp<=0) melee?.cancel();
        if(combatActive())dragon?.advanceWave(dt);
        character.update(actorTime,{...pose,swing:melee?.swing});
      }
      shamanShadow?.update(navigating && !!motion && (!mindfocus||!!dragon));
      if(strikes){
        strikes.group.visible=navigating && onFoot && combat.hp>0;
        if(combatActive()) strikes.update(dt,melee.swing,groundCombatStats.imbuement || combat.fusion===1,camera,impact);
      }
      const focusActive=mindfocus && combatActive();
      const spiritLevel=combatStatsNow().spiritLevel;
      if(combatActive()) spiritFocus.update(dt,spiritLevel,focusActive);
      focusPanel.current.hidden=!focusActive;
      if(focusActive) {
        character.getHeadPosition(focusPosition);
        focusPosition.y+=.88;
        camera.updateMatrixWorld();
        focusPosition.project(camera);
        const {position,direction,reward,cooldown,result,streak,nextPerfect}=spiritFocus;
        const panel=focusPanel.current,track=focusTrack.current;
        const inFront=focusPosition.z>=-1 && focusPosition.z<=1;
        panel.style.setProperty('--focus-x',(inFront?50+focusPosition.x*50:50)+'%');
        panel.style.setProperty('--focus-y',(inFront?50-focusPosition.y*50:0)+'%');
        if(panel.dataset.result!==result) panel.dataset.result=result;
        track.style.setProperty('--cursor',(position*100)+'%');
        track.style.setProperty('--trail',String(-direction));
        const feedback=cooldown ? 'Fallo · '+Math.ceil(cooldown)+' s'
          : result==='perfect'?'Perfecto':result==='near'?'Semiperfecto':'Pulsa Shift en el círculo';
        const atSpot=!!activeSpot||atForestFocus();
        const combo=(atSpot?'Mindfull Spot · ':'')+(streak?'Racha '+streak+' · ':'')+'Perfecta +'+nextPerfect;
        if(focusCombo.current.textContent!==combo)focusCombo.current.textContent=combo;
        panel.classList.toggle('on-sakura',atSpot);
        if(focusMessage.current.textContent!==feedback) focusMessage.current.textContent=feedback;
        const score=reward?'+'+reward:'';
        if(focusScore.current.textContent!==score) focusScore.current.textContent=score;
      }
      spiritAura.update(actorTime,combatActive()?dt:0,spiritLevel,navigating && !boatState.transit && combat.hp>0,skeletons,pet);
      wingTrail.update(actorTime,character,sailing.character.flying,navigating && onFoot && !boatState.transit && combat.hp>0,
        THREE.MathUtils.smoothstep(-(combat.firePhase??0),.68,1));
      if(combatActive()&&archery?.shooting)archery.pose(character.getProjectileOrigin(nockPosition));
      if(combatActive())damageNumbers.update(dt);
      heroBar.sprite.visible=navigating;
      if(navigating){
        character.getHeadPosition(heroBar.sprite.position);
        if(onFoot) sailing.setHeadPosition(heroBar.sprite.position,dt);
        heroBar.sprite.position.y+=.52;
        heroBar.update(combat.hp,combatStatsNow().maxHp);
      }
      const previousSource = resonance.linkPosition;
      if (previousSource) {
        const surface=previousSource.y===0?sampleOcean(previousSource.x,previousSource.z,t,lotusWater):null;
        lotusNormal.set(-(surface?.slopeX??0),1,-(surface?.slopeZ??0)).normalize();
        linkSource.set(previousSource.x,previousSource.y+PAD_HEIGHT+(surface?.height??0),previousSource.z)
          .addScaledVector(lotusNormal,LOTUS_CENTER*previousSource.diameter/LOTUS_REFERENCE_DIAMETER);
      }
      electricLink.update(t, previousSource ? (resonance.linkRole === 'taker' ? linkTarget : linkSource) : null,
        resonance.linkRole === 'taker' ? linkSource : linkTarget, resonance.linkOpacity);
      saveElapsed += activeSeconds;
      if (saveElapsed >= 5) { saveEnergy(); saveElapsed = 0; }
      if(archery) archery.group.visible=navigating;
      damageNumbers.group.visible=navigating;
      wake.update(o.playing && !o.suspended ? dt : 0, t, vesselState, atmosphere.light.night, !onFoot && navigating && !o.suspended && o.playing && vesselState.position.y===0 && !boatState.transit,atmosphere.light.daylight);
      destinationMarker.visible = navigating && !!boatState.destination;
      if (boatState.destination) {
        destinationMarker.position.copy(boatState.destination);
        destinationMarker.position.y = boatState.position.y+(boatState.position.y===0?oceanHeight(boatState.destination.x, boatState.destination.z, t):.1);
        destinationMarker.scale.setScalar(1 + Math.sin(t * 3) * .08);
      }
      if (originPower > 1e-8) {
        dust.rotation.y = t * .012;
      }
      // A readable underwater atmosphere for the two submerged construction levels.
      if (camera.position.y < WATER_LEVEL) { scene.fog.color.set('#092c3c'); scene.fog.density = navigating ? .009 : .00065; }
      if (controls.enabled) controls.update(dt); else if (editing) flight.update(dt, o.flightSpeed);
      pond.update(t,atmosphere.light,wind,simulationDt,opening,o.layout.lotus,camera);
      if(forest.group.visible)forest.update(camera,t,atmosphere.light,wind,o.graphics);
      guides.update(o, camera);
      drawGarden();
      updateHover(now,o,!navigating || boatState.position.y===0);
      if (now - lastHud > 250) {
        if (editing) o.onCameraPosition({ x: camera.position.x, y: camera.position.y, z: camera.position.z }); lastHud = now;
        const linked=waterLotuses.find(item=>item.id===resonance.linkId);
        if (navigating) o.onBoatState({ x: boatState.position.x, y:boatState.position.y, levelY:layerY, z: boatState.position.z, heading: boatState.heading,
          forest:mission?forestSnapshot(mission):null,
          tutorial:{...tutorial,step,folded,showHistory,atForest,
            canMoor:atForest&&!!combat.story.ending&&exploration.checkpoints.includes(FIRST_LOTUS)&&!tutorial.arrival,
            atDock:atAlbaDock(boatState.position,sailing.character.grounded)},
          story:tracking?{...combat.story,near:atVestige(combat.story,hero,sailing.character.grounded),
            notice:chapterNotice?.until>actorTime?chapterNotice.text:null,
            distance:objective?Math.round(Math.hypot(hero.x-objective.x,hero.z-objective.z)):0}:null,
          character:{active:onFoot,mindfocus,sakura:journey?.mode,climbed:journey?.progress,spot:spot?.id,
            autoSteps:journey?.automatic?journey.steps:null,
            autoAttack:autoAttack.enabled,attacking:onFoot&&attacking,flying:sailing.character.flying,grounded:sailing.character.grounded,running:sailing.running,returning:sailing.character.returning,onLand:sailing.character.onLand,distanceToBoat:sailing.character.distanceToBoat,boat:{x:vesselState.position.x,y:vesselState.position.y,z:vesselState.position.z}},
          combat:{...combat,story:{...combat.story},lastHunt,huntNotice:lastHunt?.until>actorTime,hunt:undefined,jadeHunt:undefined,miradorHunt:undefined,necromancy:undefined,
            dragonCooldowns:dragon?{...combat.dragonCooldowns}:undefined,dragonEffects:dragon?.targetBadges(targets.get(attackTarget)),
            summons:skeletons?{count:combat.necromancy.warriors.length,cap:skeletonBonuses(combat.ranks.raise).capacity,
              body:skeletons.group.visible?nearestRemains(combat.necromancy,hero,huntNow())?.name:null}:null,...combatStatsNow(),ranks:{...combat.ranks},allocations:{...combat.allocations},inventory:{...combat.inventory},proficiencies:{...combat.proficiencies},gear:{bag:{...combat.gear.bag},equipped:{...combat.gear.equipped}},
            recentLoot:{...recentLoot},nearbyCorpse:onFoot?(mirador?.nearby()??encounter.nearby()):null,
            pet:combat.ranks.companion?pet.snapshot:null,
            target:attackTarget===dummy.group?{name:dummy.group.name,training:dummy.summary}:
              attackTarget?{name:attackTarget.name,action:targets.get(attackTarget)?.action,hp:targets.get(attackTarget)?.hp,maxHp:targets.get(attackTarget)?.maxHp}:null},
          transition:boatState.transit?{from:boatState.transit.from.y,to:boatState.transit.to.y,progress:boatState.transit.elapsed/boatState.transit.duration}:null,
          passages:boatState.transit?[]:nearbyPassages(worldContent,boatState.position),
          speed: o.playing && navigating ? boatState.velocity.length() : 0, distance: boatState.distance, maxSpeed: effectiveSpeed,
          orb: sailing.orb.snapshot(),
          energy: { charge, units: resonance.energy, capacity: stats.capacity, level: resonance.level,
            received:resonance.received,threshold:stats.threshold,underWay:!onFoot && vesselState.velocity.lengthSq()>.001,
            linkRemaining:linked?.energyRole==='taker'?linked.capacity-linked.energy:stats.capacity-resonance.energy,
            delivered: resonance.delivered, restored: resonance.restored, nextThreshold: BOAT_LEVELS[resonance.level]?.threshold,
            connected: !!resonance.linkId, role: resonance.linkRole, name: resonance.linkName,
            secondsRemaining: resonance.energy / stats.consumption, autonomy:stats.autonomy,
            lotuses: waterLotuses.map(item => ({ id: item.id, name: item.name, energyRole: item.energyRole,
              energy: item.energy, capacity: item.capacity, x: item.x, y: item.y, z: item.z, size: item.size,
              visible: item.visible, diameter: item.diameter })) },
          destination: boatState.destination ? { x: boatState.destination.x,y:boatState.destination.y, z: boatState.destination.z } : null });
      }
      if (elapsed > 0) { sampleTime += Math.min(elapsed, 1); sampleFrames++; }
      if (sampleTime >= 2) {
        const fps = sampleFrames / sampleTime; measuredFps = fps;
        const current = renderer.getPixelRatio(); let next = current;
        if (fps < 55) { next = Math.max(Math.min(.65, pixelCeiling), current - .15); if (fps < 35) detailBudget = 1; stableWindows = 0; }
        else if (fps > 58) { if (++stableWindows >= 3) { next = Math.min(pixelCeiling, current + .1); detailBudget = 3; stableWindows = 0; } }
        else stableWindows = 0;
        if (Math.abs(next - current) > .01) { nextPixelRatio=next;resizePending=true; }
        sampleTime = 0; sampleFrames = 0;
      }
    }
    frame = requestAnimationFrame(animate); options.current.onReady(true);
    return () => {
      document.removeEventListener('keydown',focusKey,true);
      necromancerVisuals?.dispose();
      selectHighlight(null);
      saveEnergy();
      saveCombat(combat);
      setForestTide(false);storyVisual?.dispose();baphomet?.dispose();
      persistTutorial();dummy.dispose();island.dispose();encounter.dispose();wolves.dispose();golems.dispose();obsidianGolems.dispose();dragons.dispose();lunarDragons.dispose();mirador?.dispose();woodland?.dispose();pet.dispose();skeletons?.dispose();
      window.removeEventListener('pagehide', saveEnergy);
      document.removeEventListener('visibilitychange', saveWhenHidden);
      field.dispose(); scene.remove(field.group);passageVisual.dispose();scene.remove(passageVisual.group);
      cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', resetTiming);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      renderer.domElement.removeEventListener('pointermove', moveHover);
      renderer.domElement.removeEventListener('pointerleave', clearHover);
      observer.disconnect(); sailing.dispose(); flight.dispose(); controls.dispose(); lotus.dispose(); deckLotus.dispose(); character.dispose(); boat.dispose(); pond.dispose();
      archery?.dispose();damageNumbers.dispose();heroBar.dispose();
      atmosphere.dispose();forest.dispose();graphics.dispose();disposeMeshes(scene); textureCache.dispose(); renderer.dispose(); el.removeChild(renderer.domElement); props.sceneRef.current = null;
    };
  }, []);
  return <><div ref={host} className="garden-canvas">
    <div hidden ref={focusPanel} className="spirit-focus">
      <button type="button" className="spirit-attempt" aria-label="Practicar Spirit" aria-keyshortcuts="Shift"
        onClick={()=>options.current.sceneRef.current?.attemptSpiritFocus()}/>
      <span className="spirit-track" ref={focusTrack} aria-hidden="true"
        style={{'--target':(FOCUS_RADIUS*200)+'%','--center':(PERFECT_RADIUS/FOCUS_RADIUS*100)+'%'}}>
        <span className="spirit-stream"/>
        <i className="spirit-target"><i/></i>
        <b className="spirit-marker"/>
      </span>
      <span className="spirit-result" role="status" aria-atomic="true">
        <span ref={focusMessage}/><strong ref={focusScore}/>
      </span>
      <span className="spirit-combo" ref={focusCombo}/>
      {focusProgress && <SpiritProgress {...focusProgress}/>}
    </div>
  </div><LotusTooltip hover={hover}/></>;
}
