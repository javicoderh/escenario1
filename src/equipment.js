export const EQUIPMENT_SLOTS={
  head:'Casco', chest:'Armadura', legs:'Pantalones', feet:'Botas', hands:'Guantes',
  main:'Mano principal', off:'Mano secundaria', neck:'Amuleto', ring1:'Anillo 1',
  ring2:'Anillo 2', wings:'Alas',
};

export const ITEMS={
  helmet:{name:'Casco de cuero',kind:'head',armor:4},
  armor:{name:'Armadura de cuero',kind:'chest',armor:8},
  pants:{name:'Pantalones reforzados',kind:'legs',armor:5},
  boots:{name:'Botas de viaje',kind:'feet',armor:3},
  gloves:{name:'Guantes de cuero',kind:'hands',armor:2},
  sword:{name:'Espada gastada',kind:'weapon',damage:5},
  shield:{name:'Escudo de madera',kind:'shield',armor:9},
  greatsword:{name:'Espadón del Alba',kind:'weapon',damage:12,twoHanded:true},
  bow:{name:'Arco del loto',kind:'weapon',damage:4,twoHanded:true,ranged:true},
  wand:{name:'Varita de hueso',kind:'weapon',damage:3,ranged:true},
  staff:{name:'Bastón de jade',kind:'weapon',damage:4,twoHanded:true},
  ring:{name:'Anillo de seda',kind:'ring',rarity:'Común',agi:3,range:2},
  tideRing:{name:'Anillo de marea',kind:'ring',rarity:'Común',manaRegen:.3},
  reedRing:{name:'Anillo de junco',kind:'ring',agi:4,int:2},
  damBoots:{name:'Botas del dique',kind:'feet',armor:6,str:2},
  channelGloves:{name:'Guantes de cauce',kind:'hands',armor:4,agi:4},
  seatAmulet:{name:'Amuleto del noveno asiento',kind:'neck',str:6,int:4,resistance:14},
  charm:{name:'Amuleto del Alba',kind:'neck',rarity:'Inusual',str:2,int:4,damageMultiplier:1.1,resistance:8},
  wings:{name:'Alas del Alba',kind:'wings',manaRegen:.25},
};

function fits(slot,item,dualWield) {
  if(slot==='main') return item.kind==='weapon';
  if(slot==='off') return item.kind==='shield' || (dualWield && item.kind==='weapon' && !item.twoHanded);
  if(slot==='ring1'||slot==='ring2') return item.kind==='ring';
  return Object.hasOwn(EQUIPMENT_SLOTS,slot) && item.kind===slot;
}

export function readGear(saved,legacy,dualWield,classId,inventory) {
  const bag={}, equipped={};
  if(!saved) {
    for(const id of ['helmet','armor','pants','boots','gloves','shield','greatsword','ring','tideRing','charm','wings']) bag[id]=1;
    if(classId==='shaman') equipped.main='staff';
    else if(classId!=='dragon') bag[classId==='necromancer'?'wand':'bow']=1;
    if(legacy==='ring'||legacy==='charm') {
      equipped[legacy==='ring'?'ring1':'neck']=legacy;
      delete bag[legacy];
    }
  } else {
    for(const id of Object.keys(ITEMS)) {
      const count=saved.bag?.[id];
      if(id!=='sword' && Number.isSafeInteger(count)&&count>0) bag[id]=count;
    }
    for(const slot of Object.keys(EQUIPMENT_SLOTS)) {
      const id=saved.equipped?.[slot];
      if(!Object.hasOwn(ITEMS,id)) continue;
      if(!(classId==='dragon' && (slot==='main'||slot==='off')) &&
        !(classId==='shaman' && ITEMS[id].ranged) && fits(slot,ITEMS[id],dualWield) && !(slot==='off' && ITEMS[equipped.main]?.twoHanded)) {
        equipped[slot]=id;
      } else if(id==='sword') inventory.swords=Math.min(Number.MAX_SAFE_INTEGER,inventory.swords+1);
      else bag[id]=(bag[id]??0)+1;
    }
  }
  return {bag,equipped};
}

export function changeGear(state,slot,id=null) {
  if(state.classId==='dragon' && (slot==='main'||slot==='off')) return false;
  if(state.classId==='shaman' && ITEMS[id]?.ranged) return false;
  if(!Object.hasOwn(EQUIPMENT_SLOTS,slot)) return false;
  const {bag,equipped}=state.gear;
  const count=item=>item==='sword' ? state.inventory.swords : (bag[item]??0);
  const add=(item,amount)=>{
    if(item==='sword') state.inventory.swords+=amount;
    else bag[item]=count(item)+amount;
  };
  if(id!==null && (!Object.hasOwn(ITEMS,id)||!count(id)||!fits(slot,ITEMS[id],state.dualWield))) return false;
  if(!id&&!equipped[slot]) return false;
  if(id) add(id,-1);
  if(equipped[slot]) add(equipped[slot],1);
  delete equipped[slot];
  if(id) {
    equipped[slot]=id;
    const conflict=slot==='off' && ITEMS[equipped.main]?.twoHanded ? 'main'
      : slot==='main' && ITEMS[id].twoHanded && equipped.off ? 'off' : null;
    if(conflict) {
      add(equipped[conflict],1);
      delete equipped[conflict];
    }
  }
  if(state.possessedItem && state.possessedItem!==equipped.main) {
    state.possessedItem=null;
    state.possession=0;
  }
  return true;
}
