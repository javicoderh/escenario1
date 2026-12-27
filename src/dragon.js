export const TONGUE_RANGE=8, BREATH_RANGE=16, BREATH_TARGETS=4;
export const STOMP_RADIUS=7, STOMP_SPEED=15, STOMP_SLOW_DURATION=3;
export const stompDamage=(rank,int=0)=>36+13*rank+int;
export const stompSlow=rank=>34+rank;
export const CLAW_STUN=2, SLOW_DURATION=4, STORM_DURATION=10*60;
// Tolerancia en segundos para los relojes de pose, ataque y descarga.
export const DRAGON_TIME_EPSILON=1e-9;
export const BREATH_DURATION=1.6, BREATH_STAGGER=.05;
export const BREATH_PULSES=[.3,.45,.6,.75];
export const stunChance=rank=>rank>0?5+rank-1:0;
export const tongueSlow=rank=>29+rank;
export const tongueDamage=(rank,int)=>26+12*rank+2*int;
export const clawDamage=(rank,int)=>5+3*rank+Math.floor(int*.4);
export const breathDamage=(rank,int)=>100+30*rank+4*int;
export const stormBonus=rank=>({speed:25+2*rank,move:24+rank,evasion:11+rank,armor:18+2*rank});
export const DRAGON_SKILLS={
  languetazo:{name:'Languetazo',minLevel:2,maxRank:10,cost:14,cooldown:6,range:TONGUE_RANGE,
    description:'Golpea al objetivo seleccionado a 8 m. Sin objetivo, pulsa el atajo y haz clic en un enemigo. Reduce movimiento y velocidad de ataque durante 4 s.',
    effect:'Impacto',power:(rank,int)=>tongueDamage(rank,int)+' físico · −'+tongueSlow(rank)+' % a ambas velocidades'},
  stomp:{name:'Stomp',minLevel:2,maxRank:20,cost:18,cooldown:7,range:STOMP_RADIUS,
    description:'Golpea el suelo y genera una onda de 7 m. Cada enemigo recibe un impacto que lo empuja hacia fuera, lo eleva y reduce su velocidad de movimiento y ataque durante 3 s. Los enemigos pesados se desplazan menos.',
    effect:'Onda de choque',power:(rank,int)=>stompDamage(rank,int)+' físico · −'+stompSlow(rank)+' % de velocidad'},
  aliento:{name:'Aliento de tormenta',minLevel:6,maxRank:10,cost:32,cooldown:9,range:BREATH_RANGE,
    description:'Cuatro pulsos en un radio de 16 m. Cada pulso golpea a un máximo de cuatro enemigos, uno por uno y en orden aleatorio. Los rayos recorren todos los blancos disponibles antes de repetir.',
    effect:'Daño mágico por los cuatro pulsos',power:breathDamage},
  garras:{name:'Garras eléctricas',minLevel:6,maxRank:10,passive:true,bindable:false,
    description:'Añade daño mágico de rayo a cada zarpazo. Una descarga puede aturdir durante 2 s. Cada rango suma un punto porcentual.',
    effect:'Por impacto',power:(rank,int)=>'+'+clawDamage(rank,int)+' mágico · '+stunChance(rank)+' % de aturdimiento'},
  tormenta:{name:'Cuerpo de tormenta',minLevel:10,maxRank:10,cost:40,cooldown:25,
    description:`Electrifica el cuerpo durante ${STORM_DURATION/60} minutos. Aumenta la velocidad de ataque, el movimiento, la evasión y la armadura.`,
    effect:'Bonos',power:rank=>{
      const b=stormBonus(rank);
      return '+'+b.speed+' % ataque · +'+b.move+' % movimiento · +'+b.evasion+' % evasión · +'+b.armor+' armadura';
    }},
};
export const DRAGON_SLOTS=Object.fromEntries(Object.entries(DRAGON_SKILLS).filter(([,skill])=>!skill.passive));
export function learnDragonSkills(state){
  for(const [id,skill] of Object.entries(DRAGON_SKILLS)){
    if(state.level>=skill.minLevel && !state.ranks[id])state.ranks[id]=1;
  }
}

// Descartar el residuo del último cuadro, igual que en el reloj de ataque.
function remaining(seconds,dt){
  const left=seconds-dt;
  return left<DRAGON_TIME_EPSILON?0:left;
}

export function stepDragon(state,dt){
  for(const key of Object.keys(state.dragonCooldowns))
    state.dragonCooldowns[key]=remaining(state.dragonCooldowns[key],dt);
  state.stormTime=state.hp>0?remaining(state.stormTime,dt):0;
}
