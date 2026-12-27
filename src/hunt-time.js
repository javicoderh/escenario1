// Plazos absolutos en segundos. El tiempo fuera de la partida también cuenta.
export const RESPAWN_SECONDS=15;
export const CORPSE_SECONDS=120;
export const huntNow=()=>Date.now()/1000;

export function readDeadline(end,now,previousDuration=RESPAWN_SECONDS){
  if(!Number.isFinite(end)||end<=now)return 0;
  const adjusted=Math.min(end-previousDuration+RESPAWN_SECONDS,now+RESPAWN_SECONDS);
  return adjusted>now?adjusted:0;
}

export function readRespawns(saved,now,count,duration){
  return Array.from({length:count},(_,i)=>readDeadline(saved?.[i],now,duration));
}

// Se descartan los restos ya vencidos antes de adaptar un guardado antiguo.
export function restoreLifetime(saved,now,legacyDuration){
  if(!Number.isFinite(saved?.expires)||saved.expires<=now)return null;
  const diedAt=Number.isFinite(saved.diedAt)?saved.diedAt:saved.expires-(legacyDuration??CORPSE_SECONDS);
  if(diedAt>now)return null;
  const expires=Math.min(diedAt+CORPSE_SECONDS,legacyDuration?saved.expires+CORPSE_SECONDS-legacyDuration:saved.expires);
  return expires>now?{diedAt,expires}:null;
}

// Un impacto mortal, un identificador, dos plazos distintos.
export function deathOf(enemy,now=huntNow()){
  return enemy.death??={
    id:[enemy.species,enemy.index??0,now].join(':'),
    x:enemy.x,z:enemy.z,diedAt:now,expires:now+CORPSE_SECONDS,respawnAt:now+RESPAWN_SECONDS,
  };
}
