import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createLivingLotus, createLotusTextureCache } from './lotus.js';
import { createPond, WATER_LEVEL } from './pond.js';
import { createAtmosphere } from './atmosphere.js';
import { createFreeCamera } from './free-camera.js';
import { createWorldGuides, disposeMeshes } from './world-guides.js';
import { LOTUS_SCALE, LOTUS_DIAMETER } from './lotus-scale.js';
import { createSailboat } from './sailboat.js';
import { createBoatWake } from './boat-wake.js';
import { createSailingControls } from './sailing-controls.js';
import { createBoatLotus } from './boat-lotus.js';
import { createElectricLink } from './electric-link.js';
import { createWaterLotus, createEnergyState, stepEnergy, boatStats, BOAT_LEVELS } from './lotus-energy.js';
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
import {createTrainingDummy} from './training-dummy.js';
import {ISLAND,DOCK,groundHeight,HUNTING_ZONES} from './island.js';
import {ALBA, ALBA_ENEMIES} from './alba.js';
import {atVestige, huntXp, resolveChapter, storyKill, storyTarget} from './island-story.js';
import {readTutorial,advanceTutorial,tutorialTarget,TUTORIAL_KEY} from './tutorial.js';
import {SKILLS, STANDARD_ORB, skillsForClass, readCombat, saveCombat as writeCombat, combatStats, grantCombatXp, upgradeCombatSkill, allocateAttribute, applyDamage, stepCombat, consumeApple, rollAttack} from './combat.js';
import {toggleFusion,togglePossession,toggleFireSpirit} from './shaman.js';
import {createShamanMelee,createStrikeEffects} from './shaman-melee.js';
import {createDragonCombat} from './dragon-combat.js';
import {clawSurface} from './dragon-contact.js';
import {applyImpulse} from './impact-motion.js';
import {AUTO_ATTACK_RADIUS,createAutoAttack} from './auto-attack.js';
import { changeGear } from './equipment.js';
import {createRubyEncounter} from './ruby-encounter.js';
import {createShadowWolves,createWoodGolems,createObsidianGolems} from './shadow-wolves.js';
import {createSandstoneDragons,createLunarDragons} from './sandstone-dragons.js';
import {createBaphomet} from './baphomet.js';
import {createWolfCompanion} from './wolf-companion.js';
import {SWORD_VALUE} from './ruby-hunt.js';
import {createDamageNumbers,createHealthBar} from './combat-visuals.js';
import { createSkeletonCompany } from './skeleton-company.js';
import { MAX_RAISE_RANK, nearestRemains, recordRemains, raiseSkeleton, skeletonBonuses, companyFactor } from './necromancy.js';
import {createArchery} from './archery.js';
import {proficiencyStats,trainProficiency} from './proficiencies.js';
import {createSoftPointsMaterial} from './soft-points.js';
import {createSpiritFocus,FOCUS_RADIUS,PERFECT_RADIUS} from './spirit-focus.js';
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
    controls.enableDamping = true; controls.minDistance = LOTUS_SCALE; controls.maxDistance = 4000;
    controls.maxPolarAngle = Math.PI; controls.enablePan = true;
    const flight = createFreeCamera(camera, renderer.domElement, message => options.current.onFlightStatus(message));
    const sailing = createSailingControls(camera, renderer.domElement, options.current.layout.lotus,
      message => options.current.onSailingStatus(message), orb => options.current.onBoatState(previous => ({ ...previous, orb })), orderAttack, selectedAimPoint, el.closest('.viewer') ?? renderer.domElement, props.classId);
    const storage=props.storage ?? globalThis.localStorage;
    const saveCombat=state=>writeCombat(state,storage);
    const combat=readCombat(storage,props.classId), targets=new Map(), orbHits=new Set();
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
    const targetPosition=new THREE.Vector3(), orbSegment=new THREE.Line3(), closestPoint=new THREE.Vector3();
    const attackAim=new THREE.Vector3();
    const dragon=combat.classId==='dragon'?createDragonCombat(combat,targets,{
      hit:hitTarget,practice,message:text=>options.current.onSailingStatus(text),
    }):null;
    const melee=combat.classId==='shaman' ? createShamanMelee() : dragon;
    const strikes=combat.classId==='shaman' ? createStrikeEffects() : null;
    if(strikes) scene.add(strikes.group);
    const archery=melee ? null : createArchery((...hit)=>{
      if(hitTarget(...hit) && !targets.get(hit[0])?.training) practice('distance');
    },Math.random,props.classId), damageNumbers=createDamageNumbers(), heroBar=createHealthBar(true);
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
        ? attackTarget.getWorldPosition(aimPosition) : null;
    }
    const combatStatsNow=()=>combatStats(combat,!sailing.character.active);
    function inAttackReach(stats,position,surface){
      const enemy=targets.get(attackTarget);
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
      if(pet.selected){
        for(const hit of attackRay.intersectObjects([...targets.keys()],true)){
          let object=hit.object;
          while(object && !targets.has(object))object=object.parent;
          if(targets.get(object)?.hp>0){pet.order(object);return true;}
        }
        return false;
      }
      const tree=pickSakura(attackRay);
      let selected=null;
      for (const hit of attackRay.intersectObjects([...targets.keys(),...encounter.pickables.keys()],true)) {
        if(tree&&tree.distance<hit.distance)break;
        let object=hit.object;
        while(object&&!targets.has(object)&&!encounter.pickables.has(object)) object=object.parent;
        const corpse=encounter.pickables.get(object);
        if(corpse){
          if(!encounter.loot(corpse,sailing.character.active?sailing.state.position:null))
            options.current.onSailingStatus('Acércate al cuerpo para recoger el botín.');
          return true;
        }
        if(targets.get(object)?.hp>0){selected=object;break;}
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
    function hitSummonTarget(object,damage,type,critical,point,secondary=false) {
      return hitTarget(object,damage*combatStatsNow().auraMultiplier,type,critical,point,null,secondary);
    }
    function hitSkeletonTarget(object,damage,type,critical,point) {
      const factor=companyFactor(combat.necromancy.warriors.length);
      const dealt=hitSummonTarget(object,(damage+necromancerEffects.damage)*factor,type,critical,point);
      if(dealt && necromancerEffects.magic>0 && hitSummonTarget(object,necromancerEffects.magic*factor,'magic',null,point,true)) {
        necromancerEffects.markHit(targets.get(object));
      }
      return dealt;
    }
    function hitTarget(object, damage, type, critical=null, point=null, impact=null, secondary=false) {
      const target=targets.get(object);
      const dealt=applyDamage(target,damage,type);
      if (!dealt) return;
      if(!target.training)combat.engaged=5;
      damageNumbers.show(object,dealt,type,camera,{critical,point,aura:combatStatsNow().spiritLevel>0});
      if(skeletons && target.hp===0) recordRemains(combat.necromancy,target,object.name,Date.now()/1000);
      target.onHit?.(dealt,target.hp,impact,secondary);
      if (target.hp===0 && !target.training){
        const xp=huntXp(target,combat.level,combatStatsNow().trainingXp);
        storyKill(combat.story,target.species);
        if(combat.ranks.companion && Number.isSafeInteger(xp) && xp>0)combat.petXp+=xp;
        grantCombatXp(combat,xp,storage);
      }
      return dealt;
    }
    if(combat.classId==='archer') sailing.orb.configureCombat({
      canLaunch() {
        if (combatActive()&&combat.hp>0&&combat.mana>=STANDARD_ORB.cost) return true;
        options.current.onSailingStatus('Orbe no disponible · requiere 12 de maná');
        return false;
      },
      launched() { character.playSkill('orb');spendMana(STANDARD_ORB.cost); orbHits.clear(); },
      segment(start,end) {
        if (!combatActive()||combat.hp<=0||start.equals(end)) return;
        orbSegment.set(start,end);
        for (const [object,target] of targets) {
          if (target.hp<=0||orbHits.has(object)) continue;
          object.getWorldPosition(targetPosition);
          targetPosition.y+=target.centerY??0;
          orbSegment.closestPointToPoint(targetPosition,true,closestPoint);
          if (targetPosition.distanceTo(closestPoint)>(target.radius??1)) continue;
          orbHits.add(object);
          const stats=combatStatsNow();
          hitTarget(object,(STANDARD_ORB.power(stats.int)+stats.magicDamage)*stats.skillDamageMultiplier*stats.auraMultiplier,'magic');
        }
      },
    });
    const orbVisual = createOrbVisual(); scene.add(orbVisual.group);
    const checkpointVisual = createCheckpointVisual(); scene.add(checkpointVisual.group);
    const passageVisual=createPassageVisual(),layerAtmosphere=createLayerAtmosphere();scene.add(passageVisual.group,layerAtmosphere.group);
    let exploration = readWorldProgress(storage), worldContent = [], migratedExploration = false, pendingDestination = null;
    let tutorial=readTutorial(exploration,storage),islandRevealed=tutorial.step>=5;
    const island=createIsland();scene.add(island.group);
    const dummy=createTrainingDummy(registerCombatTarget);
    scene.add(dummy.group);
    function registerCombatTarget(object, target) {
      if(target.species)object.name=ALBA_ENEMIES[target.species].name;
      targets.set(object,target);
      return () => { necromancerEffects?.forget(target); dragon?.forget(target); targets.delete(object); archery?.forget(object); if(attackTarget===object) attackTarget=null; };
    }
    function chooseVictim(enemy,hero){
      if(!hero)return null;
      const distance=p=>Math.hypot(p.x-enemy.x,p.y-enemy.y,p.z-enemy.z);
      const nearest=pet.deployed && distance(pet.state.position)<=distance(hero)?pet.state.position:hero;
      return skeletons?.chooseVictim(enemy,nearest) ?? nearest;
    }
    function damagePlayer(amount, type='physical', source=null, victim=null, contact=null) {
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
        const dealt=skeletons.receive(victim,amount,(model,loss)=>damageNumbers.show(model,loss,type,camera,{incoming:true,source,contact}));
        if(dealt){combat.engaged=5;saveCombat(combat);}
        return dealt;
      }
      if(victim===pet.state.position){
        const dealt=pet.receive(amount,type);
        if(dealt){combat.engaged=5;damageNumbers.show(pet.group,dealt,type,camera,{incoming:true,source,contact});}
        return dealt;
      }
      const dealt=applyDamage(combat,amount,type);
      if (!dealt) return 0;
      if(type==='physical' && combat.gear.equipped.off==='shield')practice('shielding');
      combat.engaged=5;
      damageNumbers.show(character.group,dealt,type,camera,{incoming:true,source,contact});
      if (combat.hp===0) { cancelCombatOrder(); mindfocus=false; sailing.stop(); }
      return dealt;
    }
    const encounter=createRubyEncounter(combat,registerCombatTarget,damagePlayer,loot=>{
      saveCombat(combat);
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
    let echo=null,chapterNotice=null;
    scene.add(wolves.group,golems.group,obsidianGolems.group,dragons.group,lunarDragons.group);
    const route=new THREE.Group();scene.add(route);
    const routeGeometry=new THREE.SphereGeometry(.38,8,6),routeMaterial=new THREE.MeshBasicMaterial({color:'#bef8d7'});
    for(let i=0;i<18;i++)route.add(new THREE.Mesh(routeGeometry,routeMaterial));
    let characterLift=CHARACTER_HOVER_CLEARANCE;
    let attacking=false, mindfocus=false, activeSpot=null;
    function beginFocus(spot=null){
      mindfocus=true;
      spiritFocus.reset(spot);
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
    function persistTutorial(){try{storage.setItem(TUTORIAL_KEY,JSON.stringify(tutorial));}catch{}}
    function rebuildContent(){worldContent=buildWorldContent(options.current.layout,{islandRevealed});options.current.onWorldContent?.(worldContent);}
    function publishExploration() {
      options.current.onWorldProgress?.(exploration, saveWorldProgress(exploration,storage));
    }
    const atmosphere = createAtmosphere(scene, options.current.skyMode);
    const pond = createPond(); scene.add(pond.surface);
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
    const shamanShadow=sailing.character.usesBodyPhysics ? createShamanShadow(character.group) : null;
    if(shamanShadow)scene.add(shamanShadow.mesh);
    const spiritAura=createSpiritAura(character,1+skeletonBonuses(MAX_RAISE_RANK).capacity);
    scene.add(spiritAura.mesh);
    const wingTrail=createWingTrail(props.classId);scene.add(wingTrail.mesh);
    const resonance = createEnergyState(), electricLink = createElectricLink(); scene.add(electricLink.group);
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
        const rival=ALBA_ENEMIES[stats.species];
        const xp=rival?huntXp(stats,combat.level,combatStatsNow().trainingXp):null;
        const key=[creature.uuid,hp,maxHp,xp,x,y,...effects.map(({id,rank,seconds})=>[id,rank,seconds].join(':'))].join('/');
        if (key!==hoverKey) { hoverKey=key; setHover({name:creature.name,hp,maxHp,x,y,xp,level:rival?.level,effects,training:stats.training,friendly:!!stats.effects}); }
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
      const key = `${item.id}:${item.energy.toFixed(1)}:${connected}:${Math.round(x)}:${Math.round(y)}`;
      if (key !== hoverKey) { hoverKey = key; setHover({ lotus: { ...item }, connected, x, y }); }
    }
    let savedProgress = {};
    try { savedProgress = JSON.parse(storage.getItem('flamming-lottus-energy-v1')) || {}; } catch {}
    sailing.character.restoreLocation(savedProgress.location);
    if(sailing.character.grounded) characterLift=0;
    if (Number.isFinite(savedProgress.delivered) && savedProgress.delivered >= 0) {
      resonance.delivered = Math.min(savedProgress.delivered, 1e9);
      resonance.level = BOAT_LEVELS.reduce((level, item, index) => resonance.delivered >= item.threshold ? index+1 : level, 1);
      resonance.energy = Math.max(0, Math.min(boatStats(resonance).capacity, Number(savedProgress.energy) || 0));
      resonance.restored = Math.max(0, Math.floor(Number(savedProgress.restored) || 0));
    }
    function saveEnergy() {
      try { storage.setItem('flamming-lottus-energy-v1', JSON.stringify({ energy: resonance.energy,
        delivered: resonance.delivered, restored: resonance.restored,
        location: sailing.character.saveLocation(),
        lotuses: Object.fromEntries(waterLotuses.map(item => [item.id, { energy: item.energy, signature: item.signature }])) })); } catch {}
    }
    window.addEventListener('pagehide', saveEnergy);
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
      pose(new THREE.Vector3(p.x + 5.8 * LOTUS_SCALE, p.y + swell + 3.3 * LOTUS_SCALE, p.z + 10.6 * LOTUS_SCALE), new THREE.Vector3(p.x, p.y + swell + 1.15 * LOTUS_SCALE, p.z));
    }
    function overview() {
      const distance = 1100 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(camera.aspect, 1);
      pose(new THREE.Vector3(0, Math.min(distance, 3400), .01), new THREE.Vector3());
    }
    function goTo(p) {
      if (!['x','y','z'].every(axis => Number.isFinite(p[axis]))) return;
      pose(new THREE.Vector3(p.x, p.y + 3, p.z + 12), new THREE.Vector3(p.x, p.y, p.z));
    }
    props.sceneRef.current = {
      startFlight: flight.start, focusLotus, overview, goTo,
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
      lootNearby() {
        if(combatActive()&&combat.hp>0&&sailing.character.active)
          encounter.loot(encounter.nearest,sailing.state.position);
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
        sailing.returnToLotus(options.current.layout.lotus);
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
          if(!combat.ranks.tripleShot || combat.tripleShotCooldown>0 || stats.melee || !(enemy?.hp>0)) return false;
          if(attackTarget.getWorldPosition(targetPosition).distanceTo(sailing.state.position)>stats.range) {
            options.current.onSailingStatus('Triple Shot · objetivo fuera de alcance');
            return false;
          }
          character.playSkill('tripleShot');
          archery.tripleShot(character.getVolleyOrigin(nockPosition),attackTarget,stats,enemy.centerY);
          combat.tripleShotCooldown=SKILLS.tripleShot.cooldown;
          return true;
        }
        if(id==='raise') {
          const canDeploy=sailing.character.active && islandRevealed && groundHeight(sailing.state.position.x,sailing.state.position.z)!==null;
          if(!skeletons || !canDeploy){options.current.onSailingStatus('Alzar esqueleto requiere estar sobre tierra.');return false;}
          const state=combat.necromancy;
          const cost=skillsForClass(combat.classId).raise.cost;
          if(combat.mana<cost){options.current.onSailingStatus('Alzar esqueleto requiere 25 de maná.');return false;}
          const body=raiseSkeleton(state,combat.ranks.raise,sailing.state.position,Date.now()/1000);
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
        if (!canManageCharacter()||combat.engaged>0||combat.hp<=0||!changeGear(combat,slot,id)) return false;
        melee?.cancel();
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
      followTutorialRoute:()=>{
        const o=options.current;if(!o.navigating||!o.playing||o.suspended||inMindfocusPose())return false;
        const target=tutorialTarget(tutorial,waterLotuses,{...sailing.state.position,onFoot:sailing.character.active,charge:resonance.energy/boatStats(resonance).capacity});
        if(!target)return false;
        renderer.domElement.focus();return sailing.navigateTo(target);
      },
      dismissTutorial:()=>{if(tutorial.step===7){tutorial={...tutorial,dismissed:true};persistTutorial();}},
      resolveStory:(chapter,ending)=>{
        if(!combatActive() || !sailing.character.active || combat.hp<=0 || tutorial.step!==7 ||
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
        if (!Number.isFinite(point?.x) || !Number.isFinite(point?.z) || Math.hypot(point.x, point.z) > 997.5) return false;
        if (sailing.character.sakura || sailing.state.transit || (!sailing.character.onLand && (point.y ?? sailing.state.position.y)!==sailing.state.position.y)) return false;
        if (point.id && !visibleWorldContent(exploration, worldContent).some(item => item.id === point.id)) return false;
        cancelCombatOrder();pendingDestination = { x: point.x, y:sailing.state.position.y, z: point.z }; return true;
      },
      travelToCheckpoint(id) {
        const o = options.current;
        const travel = planCheckpointTravel(exploration, worldContent, sailing.state.position, id, waterLotuses,
          { paused: !o.playing || !o.navigating || o.infoOpen || contextLost || document.hidden,
            inCombat: combat.engaged>0 });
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
      returnBoat: () => { mindfocus=false; cancelCombatOrder(); sailing.returnToLotus(options.current.layout.lotus); pond.invalidate(); },
      resetView: () => options.current.navigating ? sailing.focus() : focusLotus(),
      getPerformance: () => ({ fps: measuredFps, pixelRatio: renderer.getPixelRatio(), detailedLotuses: field.detailedCount,
        calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures, programs: renderer.info.programs.length, contextLost }),
      getSeaState: () => ({ time: t, boat: { x: boat.group.position.x, y: boat.group.position.y, z: boat.group.position.z,
        pitch: boat.group.rotation.x, roll: boat.group.rotation.z, heading: boat.group.rotation.y },
        waterHeight: oceanHeight(boat.group.position.x, boat.group.position.z, t) }),
      capture: () => { pond.invalidate(); renderer.info.reset(); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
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
    const onContextRestored = () => { contextLost = false; resetTiming(); pond.invalidate(); options.current.onReady(true); };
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
      atmosphere.update(o.skyMode,simulationDt,t,dt);
      actorTime += navigating ? (o.playing && !o.suspended ? dt : 0) : simulationDt;
      opening = THREE.MathUtils.damp(opening, o.bloom, 5, dt);
      const origin = o.layout.lotus;
      if (origin.y === 0) sampleOcean(origin.x, origin.z, t, lotusWater);
      else { lotusWater.height = lotusWater.slopeX = lotusWater.slopeZ = 0; }
      lotusAnchor.position.set(origin.x, origin.y + lotusWater.height, origin.z);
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
          const signature = JSON.stringify(definition);
          const old = previous.get(definition.id) || savedProgress.lotuses?.[definition.id];
          return { ...definition, signature, energy: old?.signature === signature && Number.isFinite(old.energy)
            ? Math.max(0, Math.min(definition.capacity, old.energy)) : definition.energy };
        });
        fieldLotuses = waterLotuses;
        energyLayout = o.layout;
        rebuildContent();
        if (!migratedExploration) {
          // Backfill old completed lotuses without replaying their celebrations.
          exploration = updateWorldProgress(exploration, worldContent.filter(p=>p.id!=='zone-1-taker-1'||tutorial.step>=4), waterLotuses, null, false).progress;
          migratedExploration = true; publishExploration();
        }
      }
      const effectiveSpeed = chargedBoatSpeed(o.boatSpeed, resonance.energy / boatStats(resonance).capacity);
      sailing.setIslandEnabled(islandRevealed);
      sailing.controlCompanion(pet.selected && pet.deployed && sailing.character.active && !sailing.state.transit?pet:null);
      dummy.update(islandRevealed && navigating,combatActive()?dt:0);
      let approach=null,surface=null;
      const groundCombatStats=combatStats(combat);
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
        const enemy=targets.get(attackTarget);
        if(dragon){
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
      if (pendingDestination && navigating && !o.suspended && o.playing && sailing.navigateTo(pendingDestination)) pendingDestination = null;
      orbVisual.update(sailing.orb.state, t, navigating, sailing.state.position);
      const boatState = sailing.state;
      const vesselState = sailing.character.vessel, onFoot=sailing.character.active;
      const hero=onFoot&&combat.hp>0?boatState.position:null;
      if(combatActive()) necromancerEffects?.update(dt);
      if(combatActive()) dragon?.advance(dt);
      let petTarget=targets.get(attackTarget)?.hp>0?attackTarget:null;
      if(!petTarget && combat.petAuto && pet.deployed && hero && combatActive()){
        let closest=groundCombatStats.range**2;
        for(const [object,enemy] of targets){
          if(enemy.hp<=0 || enemy.training)continue;
          const distance=object.getWorldPosition(targetPosition).distanceToSquared(pet.state.position);
          if(distance<=closest){closest=distance;petTarget=object;}
        }
      }
      const petOnDeck=!onFoot || !islandRevealed || !!boatState.transit ||
        groundHeight(boatState.position.x,boatState.position.z)===null;
      const petParent=petOnDeck?boat.group:scene;
      if(pet.group.parent!==petParent)petParent.add(pet.group);
      pet.update(combatActive()?dt:0,navigating,boatState.position,groundCombatStats,petTarget,
        object=>targets.get(object)?.hp>0?targets.get(object):null,waterLotuses,islandRevealed,petOnDeck);
      const skeletonLeader=navigating && islandRevealed && !boatState.transit ? hero : null;
      skeletons?.update(skeletonLeader,combat.ranks.raise,targets,attackTarget,combatActive()?dt:0,Date.now()/1000,groundCombatStats);
      if(necromancerVisuals) {
        necromancerVisuals.group.visible=navigating;
        if(navigating) necromancerVisuals.update(actorTime,skeletons.positions,necromancerEffects.buffBadges,targets,necromancerEffects,skeletons);
      }
      encounter.update(islandRevealed&&navigating,combatActive(),dt,hero,chooseVictim);
      wolves.update(islandRevealed&&navigating,combatActive(),dt,hero,groundCombatStats.range,chooseVictim);
      golems.update(islandRevealed&&navigating,combatActive(),dt,hero,undefined,chooseVictim);
      obsidianGolems.update(islandRevealed&&navigating,combatActive(),dt,hero,undefined,chooseVictim);
      dragons.update(islandRevealed&&navigating,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,skeletons?.positions);
      lunarDragons.update(islandRevealed&&navigating,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,skeletons?.positions);
      const echoAwake=combat.story.chapter>=ALBA.length-1;
      if(echoAwake && !echo && navigating && islandRevealed){
        echo=createBaphomet(combat,registerCombatTarget,damagePlayer,saveCombat,renderer);
        scene.add(echo.group);
      }
      echo?.update(echoAwake&&islandRevealed&&navigating,combatActive(),dt,hero,chooseVictim,pet.deployed?pet.state.position:null,skeletons?.positions,camera);
      let startSwing=false;
      if (combatActive()) {
        const stats=combatStatsNow();
        stepCombat(combat,dt,stats);
        archery?.advance(dt);
        let canAim=false;
        if (attackTarget && !(targets.get(attackTarget)?.hp>0)) attackTarget=null;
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
            if(hitTarget(attackTarget,damage,'physical',critical) && !targets.get(attackTarget)?.training) practice(stats.attackSkill);
            combat.attackTimer=stats.interval;
          }
        } else if(archery.prepare(dt,canAim?attackTarget:null,stats,combat.attackTimer===0 && character.wandReady,targets.get(attackTarget)?.centerY??0))
          combat.attackTimer=stats.interval;
      }
      boat.group.position.x = vesselState.position.x; boat.group.position.z = vesselState.position.z;
      boat.group.rotation.y = vesselState.heading;
      const activeSeconds = o.playing && !o.suspended ? Math.max(0, elapsed) : 0;
      stepEnergy(resonance, waterLotuses, boatState.position, activeSeconds);
      if(navigating&&activeSeconds>0){
        const great=waterLotuses.find(l=>l.id==='zone-1-taker-1');
        const next=advanceTutorial(tutorial,{charge:resonance.energy/boatStats(resonance).capacity,greatEnergy:great?.energy??0,greatCapacity:great?.capacity??160,
          sailed:boatState.distance,
          nearSource:waterLotuses.some(l=>l.id.startsWith('zone-1-giver')&&Math.hypot(l.x-boatState.position.x,l.z-boatState.position.z)<=l.range),
          orb:sailing.orb.state,grounded:sailing.character.grounded,onIsland:onFoot&&Math.hypot(boatState.position.x-ISLAND.x,boatState.position.z-ISLAND.z)<ISLAND.radius&&(Math.abs(boatState.position.x-170)>3.5||boatState.position.z<-340),
          atDock:Math.hypot(boatState.position.x-DOCK.x,boatState.position.z-DOCK.z)<18});
        if(next!==tutorial){tutorial=next;persistTutorial();if(tutorial.step>=5&&!islandRevealed){islandRevealed=true;rebuildContent();}}
      }
      if (navigating && activeSeconds > 0 && !boatState.transit) {
        const discoveryPosition=sailing.character.onLand?{...boatState.position,y:0}:boatState.position;
        const result = updateWorldProgress(exploration, worldContent.filter(p=>p.id!=='zone-1-taker-1'||tutorial.step>=4), waterLotuses, discoveryPosition);
        if (result.progress !== exploration) {
          exploration = result.progress; publishExploration();
          if (result.unlocked.length) { saveEnergy(); o.onZoneUnlocked?.(result.unlocked); }
        }
      }
      const tracking=hero&&tutorial.step===7&&tutorial.dismissed&&groundHeight(hero.x,hero.z)!==null;
      const objective=tracking?storyTarget(combat.story,hero,targets):null;
      island.update(islandRevealed||editing,actorTime,combat.story);
      const guideTarget=objective??tutorialTarget(tutorial,waterLotuses,{...boatState.position,onFoot,charge:resonance.energy/boatStats(resonance).capacity});
      route.visible=navigating&&!!guideTarget&&(!!objective||(!tutorial.dismissed&&tutorial.step<7));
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
      originLight.position.copy(lotusAnchor.position); originLight.position.y += .9 * LOTUS_SCALE;
      originLight.color.set({ ember: '#ff692b', sakura: '#f6a0a4', moon: '#d1abe7' }[currentPalette]);
      originLight.intensity = o.layout.lotus.visible ? originPower * 18 * LOTUS_SCALE ** 2 : 0;
      lotus.setSaturation(originPower);
      if (lotusAnchor.visible) lotus.update(t, opening, originPower);
      dust.material.opacity = originPower * .65;
      dust.visible = originPower > 0;
      field.update(fieldLotuses, camera, t, now, detailBudget, lotusAnchor.visible ? 'water-lotus' : null);
      const targetScale = stats.scale;
      deckLotus.group.scale.setScalar(THREE.MathUtils.damp(deckLotus.group.scale.x, targetScale, 3, dt));
      deckLotus.update(t, charge); boat.setEnergy(charge); boat.update(t, vesselState.velocity.length(), simulationDt,vesselState.position.y,wind,vesselState.velocity);
      const motion=sailing.character.motion;
      if(onFoot) {
        if(character.group.parent!==scene)scene.add(character.group);
        // Blend wave support out just above the surface, so takeoff is continuous.
        const origin=motion?.position ?? boatState.position;
        const waterSupport=oceanHeight(origin.x,origin.z,t)*Math.max(0,1-Math.abs(origin.y)/2);
        characterLift=journey?0:motion?.offset ?? THREE.MathUtils.damp(characterLift,sailing.character.flying?CHARACTER_HOVER_CLEARANCE:0,8,dt);
        character.group.position.set(origin.x,origin.y+(sailing.character.flying?waterSupport:0)+characterLift,origin.z);
        character.group.rotation.set(0,motion?.heading??boatState.heading,0);
        sailing.setSurfaceHeight(character.group.position.y-(motion?.heave??0));
      } else {
        if(character.group.parent!==boat.group)boat.group.add(character.group);
        character.group.position.set(-.27,.37,1.40);character.group.rotation.set(0,0,0);
        sailing.setSurfaceHeight(boat.group.position.y);deckLotus.getLinkPosition(linkTarget);
      }
      if(attackTarget) {
        attackTarget.getWorldPosition(attackAim);
        attackAim.y+=targets.get(attackTarget)?.centerY??0;
      }
      if(journey?.mode==='climb')journey.fitTrunk(island.sakuraParts);
      const pose={motion,camera,mindfocus,journey,seated:!onFoot,grounded:onFoot&&(sailing.character.grounded||!!journey?.walking),staffStowed:onFoot&&!attacking,
        possession:combat.possession,fusion:combat.fusion,firePhase:combat.firePhase,
        groundSpeedMultiplier:groundCombatStats.groundSpeedMultiplier,weapon:combat.gear.equipped.main ?? null,
        jumping:onFoot&&!journey&&!sailing.character.flying&&!sailing.character.grounded,
        attacking:onFoot&&attacking,shooting:archery?.shooting,secondShot:archery?.secondShot,castVariant:archery?.castVariant,
        focusPower:(combat.ranks.focus??0)/SKILLS.focus.maxRank,
        aimPoint:attackTarget?attackAim:null,tension:archery?.tension,recoil:archery?.recoil,
        velocity:boatState.velocity,speed:boatState.velocity.length(),heading:motion?.heading??boatState.heading,
        verticalSpeed:sailing.character.verticalSpeed,fastFlight:sailing.fastFlight || sailing.character.returning,
        parkourRoll:boatState.transit ? null : sailing.character.roll};
      let impact=null;
      if(melee && !journey && combatActive() && onFoot && !pose.parkourRoll && combat.hp>0){
        const target=attackTarget, enemy=targets.get(target), stats=combatStatsNow();
        const result=melee.update(dt,actorTime,character,pose,target,enemy,stats,startSwing);
        if(result?.started) combat.attackTimer=result.interval??stats.interval;
        if(result?.point) {
          if(!enemy.training)applyImpulse(enemy,result);
          const {damage,critical,magic}=rollAttack(stats.damage,stats);
          impact=result;
          if(hitTarget(target,damage*result.damageFactor,'physical',critical,impact.point,impact)){
            if(magic) hitTarget(target,magic,'magic',null,impact.point,null,true);
            if(!enemy.training)practice(stats.attackSkill);
          }
        }
      }else{
        if(!navigating || !onFoot || pose.parkourRoll || combat.hp<=0) melee?.cancel();
        character.update(actorTime,{...pose,swing:melee?.swing});
      }
      shamanShadow?.update(navigating && islandRevealed && !!motion && (!mindfocus||!!dragon));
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
        const combo=(activeSpot?'Mindfull Spot · ':'')+(streak?'Racha '+streak+' · ':'')+'Perfecta +'+nextPerfect;
        if(focusCombo.current.textContent!==combo)focusCombo.current.textContent=combo;
        panel.classList.toggle('on-sakura',!!activeSpot);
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
      if(onFoot)character.getLinkPosition(linkTarget);
      const previousSource = resonance.linkPosition;
      if (previousSource) {
        const linked = waterLotuses.find(item => item.id === resonance.linkId);
        const sourceWave = previousSource.y === 0 ? oceanHeight(previousSource.x, previousSource.z, t) : 0;
        linkSource.set(previousSource.x, previousSource.y + sourceWave + .72 * (linked ? linked.diameter / LOTUS_REFERENCE_DIAMETER : LOTUS_SCALE), previousSource.z);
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
      guides.update(o, camera);
      renderer.info.reset(); renderer.render(scene, camera);
      updateHover(now,o,!navigating || boatState.position.y===0);
      if (now - lastHud > 250) {
        if (editing) o.onCameraPosition({ x: camera.position.x, y: camera.position.y, z: camera.position.z }); lastHud = now;
        if (navigating) o.onBoatState({ x: boatState.position.x, y:boatState.position.y, levelY:layerY, z: boatState.position.z, heading: boatState.heading,
          tutorial,
          story:tracking?{...combat.story,near:atVestige(combat.story,hero,sailing.character.grounded),
            notice:chapterNotice?.until>actorTime?chapterNotice.text:null,
            distance:objective?Math.round(Math.hypot(hero.x-objective.x,hero.z-objective.z)):0}:null,
          character:{active:onFoot,mindfocus,sakura:journey?.mode,climbed:journey?.progress,spot:spot?.id,
            autoSteps:journey?.automatic?journey.steps:null,
            autoAttack:autoAttack.enabled,attacking:onFoot&&attacking,flying:sailing.character.flying,grounded:sailing.character.grounded,running:sailing.running,returning:sailing.character.returning,onLand:sailing.character.onLand,distanceToBoat:sailing.character.distanceToBoat,boat:{x:vesselState.position.x,y:vesselState.position.y,z:vesselState.position.z}},
          combat:{...combat,hunt:undefined,jadeHunt:undefined,necromancy:undefined,
            dragonCooldowns:dragon?{...combat.dragonCooldowns}:undefined,dragonEffects:dragon?.targetBadges(targets.get(attackTarget)),
            summons:skeletons?{count:combat.necromancy.warriors.length,cap:skeletonBonuses(combat.ranks.raise).capacity,
              body:skeletons.group.visible?nearestRemains(combat.necromancy,hero,Date.now()/1000)?.name:null}:null,...combatStatsNow(),ranks:{...combat.ranks},allocations:{...combat.allocations},inventory:{...combat.inventory},proficiencies:{...combat.proficiencies},gear:{bag:{...combat.gear.bag},equipped:{...combat.gear.equipped}},
            nearbyCorpse:!!encounter.nearest&&onFoot,
            pet:combat.ranks.companion?pet.snapshot:null,
            target:attackTarget===dummy.group?{name:dummy.group.name,training:dummy.summary}:
              attackTarget?{name:attackTarget.name,hp:targets.get(attackTarget)?.hp,maxHp:targets.get(attackTarget)?.maxHp}:null},
          transition:boatState.transit?{from:boatState.transit.from.y,to:boatState.transit.to.y,progress:boatState.transit.elapsed/boatState.transit.duration}:null,
          passages:boatState.transit?[]:nearbyPassages(worldContent,boatState.position),
          speed: o.playing && navigating ? boatState.velocity.length() : 0, distance: boatState.distance, maxSpeed: effectiveSpeed,
          orb: sailing.orb.snapshot(),
          energy: { charge, units: resonance.energy, capacity: stats.capacity, level: resonance.level,
            delivered: resonance.delivered, restored: resonance.restored, nextThreshold: BOAT_LEVELS[resonance.level]?.threshold,
            connected: !!resonance.linkId, role: resonance.linkRole, name: resonance.linkName,
            secondsRemaining: resonance.energy / (stats.capacity/stats.autonomy), autonomy: stats.autonomy,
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
      persistTutorial();dummy.dispose();island.dispose();encounter.dispose();wolves.dispose();golems.dispose();obsidianGolems.dispose();dragons.dispose();lunarDragons.dispose();echo?.dispose();pet.dispose();skeletons?.dispose();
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
      disposeMeshes(scene); textureCache.dispose(); renderer.dispose(); el.removeChild(renderer.domElement); props.sceneRef.current = null;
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
