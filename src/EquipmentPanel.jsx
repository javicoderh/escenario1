import React, {useState} from 'react';
import {Apple, Coins, Diamond, Feather, Footprints, Hand, HardHat, Shield, Shirt, Sword, Swords, WandSparkles} from 'lucide-react';
import {EQUIPMENT_SLOTS, ITEMS} from './equipment.js';
import {SWORD_VALUE} from './ruby-hunt.js';

function Pants({size}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 3h12l2 18h-6l-2-10-2 10H4L6 3Zm0 4h12"/>
  </svg>;
}

function Bow({size}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 4c15-1 17 1 16 16L4 4Zm0 16L18 6m-5 0h5v5"/>
  </svg>;
}

const icons={head:HardHat,chest:Shirt,legs:Pants,feet:Footprints,hands:Hand,weapon:Sword,
  shield:Shield,neck:Diamond,ring:Diamond,wings:Feather,main:Sword,off:Shield,ring1:Diamond,ring2:Diamond};
const labels={damage:'daño',armor:'armadura',resistance:'resistencia mágica',agi:'agilidad',
  str:'fuerza',int:'inteligencia',range:'m de alcance',manaRegen:'maná/s'};
const dragType='application/x-lottus-item';
function iconFor(item,slot,id) {
  if(id==='bow') return Bow;
  if(id==='wand'||id==='staff') return WandSparkles;
  if(item?.twoHanded) return Swords;
  return icons[item?.kind ?? slot];
}
function describe(item) {
  return [item.name,item.rarity,item.twoHanded?'Dos manos':null,
    ...Object.entries(labels).flatMap(([stat,label])=>item[stat]?['+'+item[stat]+' '+label]:[]),
    item.damageMultiplier?'+'+Math.round((item.damageMultiplier-1)*100)+' % daño':null].filter(Boolean).join('\n');
}

export function EquipmentPanel({combat,sceneRef}) {
  const [selected,setSelected]=useState(null), [message,setMessage]=useState('');
  const {bag,equipped}=combat.gear;
  const {gp,apples,swords}=combat.inventory;
  const locked=combat.engaged>0 || combat.hp<=0;
  function equip(slot,id) {
    if(sceneRef.current?.equipCombatItem(slot,id)) {
      setSelected(null);
      setMessage('');
    } else setMessage('El objeto no se puede colocar en esa ranura.');
  }
  return <div className="sheet-body">
    <div className="equipment-columns">
      <section aria-label="Inventario">
        <h3>Inventario</h3>
        <div className="equipment-grid">
          <span title={'Oro · '+gp}><Coins size={20}/> {gp}</span>
          <span title={'Manzanas · '+apples}><Apple size={20}/> {apples}</span>
          {!!combat.inventory.wingPrisms&&<span title="Prismas de ala"><Diamond size={20}/> {combat.inventory.wingPrisms}</span>}
          {Object.entries({...bag,sword:swords}).filter(([,count])=>count>0).map(([id,count])=>{
            const item=ITEMS[id], Icon=iconFor(item,null,id);
            return <button type="button" key={id} draggable={!locked} disabled={locked}
              aria-label={item.name} title={describe(item)} aria-pressed={selected===id}
              onClick={()=>{setSelected(selected===id?null:id);setMessage('');}}
              onDragStart={event=>{event.dataTransfer.setData(dragType,id);event.dataTransfer.effectAllowed='move';}}>
              <Icon size={22} aria-hidden="true"/><small>{count}</small>
            </button>;
          })}
        </div>
        {swords>0 && <button className="sheet-action" disabled={combat.hp<=0}
          onClick={()=>sceneRef.current?.sellSword()}>Vender espada gastada · {SWORD_VALUE} GP</button>}
      </section>
      <section aria-label="Equipo">
        <h3>Equipo</h3>
        <div className="equipment-grid">
          {Object.entries(EQUIPMENT_SLOTS).map(([slot,label])=>{
            if(combat.classId==='dragon' && (slot==='main'||slot==='off'))
              return <button key={slot} type="button" disabled data-equipped="true" title="Garras naturales">
                <Hand size={20}/><small>Garras</small>
              </button>;
            const id=equipped[slot], item=ITEMS[id], Icon=iconFor(item,slot,id);
            const twoHands=slot==='off'&&ITEMS[equipped.main]?.twoHanded;
            const title=item?describe(item):twoHands?'Ocupada por el arma de dos manos':label;
            return <button type="button" key={slot} disabled={locked} title={title}
              aria-label={label+' · '+(item?.name ?? (twoHands?'Ocupada':'Vacía'))}
              data-equipped={!!item} data-possessed={slot==='main' && !!combat.imbuement}
              onDragOver={event=>{if(event.dataTransfer.types.includes(dragType))event.preventDefault();}}
              onDrop={event=>{event.preventDefault();const id=event.dataTransfer.getData(dragType);if(id)equip(slot,id);}}
              onClick={()=>{if(selected || item)equip(slot,selected);}}>
              <Icon size={20} aria-hidden="true"/><small>{label}</small>
            </button>;
          })}
        </div>
        <p>Armadura {combat.armor} · Resistencia mágica {combat.resistance}</p>
        {combat.classId==='shaman' && <p>{ITEMS[equipped.main]?.name ?? 'Mano principal vacía'}
          {combat.imbuement && <strong> · +{combat.imbuement.physical} físico · +{combat.imbuement.magicPercent} % mágico</strong>}</p>}
      </section>
    </div>
    <p role="status">{locked?'El equipo se puede cambiar fuera de combate.':message || 'Arrastra un objeto a su ranura o selecciónalo y pulsa la ranura. Pulsa un objeto equipado para guardarlo.'}</p>
  </div>;
}
