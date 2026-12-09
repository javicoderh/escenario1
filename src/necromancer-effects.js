const duration=300;

export const NECROMANCER_EFFECTS={
  boneWard:{
    name:'Pacto de hueso', minLevel:6, cost:150, maxRank:10, duration, startingRank:0,
    description:'Refuerza el daño físico y la armadura de todos tus esqueletos durante 5 minutos.',
    effect:'Bono a esqueletos', color:0x71f6b6,
    stats:rank=>({damage:12+4*(rank-1),armor:6+3*(rank-1)}),
    power:rank=>'+'+(12+4*(rank-1))+' daño · +'+(6+3*(rank-1))+' armadura',
  },
  graveCurse:{
    name:'Maldición sepulcral', minLevel:10, cost:50, maxRank:10, duration:30, range:24, startingRank:0,
    description:'Reduce la velocidad de ataque y la armadura del enemigo seleccionado durante 30 segundos.',
    effect:'Penalización', color:0xe576af,
    stats:rank=>({slow:(20+3*(rank-1))/100,armor:10+3*(rank-1)}),
    power:rank=>'−'+(20+3*(rank-1))+' % velocidad · −'+(10+3*(rank-1))+' armadura',
  },
  soulEdge:{
    name:'Filo espectral', minLevel:15, cost:120, maxRank:10, duration, markDuration:5, startingRank:0,
    description:'Durante 5 minutos, los golpes de tus esqueletos infligen daño mágico adicional y dejan una marca que debilita la resistencia mágica durante 5 segundos.',
    effect:'Bono a esqueletos', color:0x9897ff,
    stats:rank=>({magic:18+6*(rank-1),resistance:4+2*(rank-1)}),
    power:rank=>'+'+(18+6*(rank-1))+' daño mágico · −'+(4+2*(rank-1))+' resistencia mágica al marcar',
  },
};

export function createNecromancerEffects() {
  const buffs={}, marked=new Map();
  let time=0;
  function addMark(enemy,id,seconds,stats) {
    let effects=marked.get(enemy);
    if(!effects) marked.set(enemy,effects={});
    effects[id]={until:time+seconds,...stats};
  }
  function badges(effects) {
    return Object.entries(effects??{}).map(([id,effect])=>({
      id, rank:effect.rank, seconds:Math.ceil(effect.until-time),
    }));
  }
  return {
    cast(id,rank,enemy) {
      const skill=NECROMANCER_EFFECTS[id];
      if(!skill || !(rank>0) || (id==='graveCurse' && !(enemy?.hp>0))) return false;
      const stats={...skill.stats(rank),rank};
      if(id==='graveCurse') {
        addMark(enemy,id,skill.duration,stats);
        enemy.graveCurse=marked.get(enemy)[id];
      } else buffs[id]={...stats,until:time+skill.duration};
      return true;
    },
    get damage(){return buffs.boneWard?.damage??0;},
    get armor(){return buffs.boneWard?.armor??0;},
    get magic(){return buffs.soulEdge?.magic??0;},
    get buffBadges(){return badges(buffs);},
    targetBadges(enemy){return badges(marked.get(enemy));},
    markHit(enemy) {
      if(buffs.soulEdge && enemy?.hp>0) {
        const {rank,resistance}=buffs.soulEdge;
        addMark(enemy,'soulEdge',NECROMANCER_EFFECTS.soulEdge.markDuration,{rank,resistance});
        enemy.spectralMark=marked.get(enemy).soulEdge;
      }
    },
    forget(enemy) {
      delete enemy.graveCurse;
      delete enemy.spectralMark;
      marked.delete(enemy);
    },
    update(dt) {
      time+=dt;
      for(const [id,buff] of Object.entries(buffs)) if(buff.until<=time) delete buffs[id];
      for(const [enemy,effects] of marked) {
        if(enemy.hp<=0) {this.forget(enemy);continue;}
        for(const [id,effect] of Object.entries(effects)) {
          if(effect.until<=time) delete effects[id];
        }
        if(!effects.graveCurse) delete enemy.graveCurse;
        if(!effects.soulEdge) delete enemy.spectralMark;
        if(!Object.keys(effects).length) marked.delete(enemy);
      }
    },
  };
}
