import {Vector3} from 'three';

export const AUTO_ATTACK_RADIUS = 16;

export function createAutoAttack() {
  const center=new Vector3(), point=new Vector3();
  let enabled=false, pursuit=null;

  function inside(position) {
    return Math.hypot(position.x-center.x,position.z-center.z)<=AUTO_ATTACK_RADIUS;
  }
  function stop() {
    enabled=false;
    pursuit=null;
  }
  return {
    get enabled(){return enabled;},
    start(position) {
      center.copy(position);
      enabled=true;
      pursuit=null;
    },
    stop,
    order(object,melee) {
      if(enabled && !inside(object.getWorldPosition(point))) stop();
      pursuit=melee ? object : null;
    },
    select(targets,current,position,stats) {
      if(!enabled) return current;
      if(!inside(position)) { stop(); return null; }
      let nearest=null, best=Infinity;
      for(const [object,enemy] of targets) {
        if(!(enemy.hp>0) || !object.visible) continue;
        object.getWorldPosition(point);
        if(!inside(point)) continue;
        const distance=position.distanceToSquared(point);
        if(!stats.melee && distance>stats.range**2) continue;
        if(object===current) return current;
        if(distance<best) { best=distance; nearest=object; }
      }
      return nearest;
    },
    approach(target,enemy,position,stats,manual,surface=null) {
      if(manual || !stats.melee || !(enemy?.hp>0)) pursuit=null;
      if(!target || !stats.melee || manual || !(enemy?.hp>0) || (!enabled && pursuit!==target)) return null;
      target.getWorldPosition(point);
      const aim=surface?.anchor??point;
      const dx=aim.x-position.x, dz=aim.z-position.z;
      const distance=Math.hypot(dx,dz);
      // Leave room for the swing and brake before reaching the creature's pivot.
      const stopDistance=surface?.stopDistance??(stats.range*.78+Math.min(.66,(enemy.radius??0)*.37));
      const remaining=Math.max(0,distance-stopDistance);
      return {x:dx,z:dz,speed:remaining<.035?0:remaining*5,groundY:point.y};
    },
  };
}
