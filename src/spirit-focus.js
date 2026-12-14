export const FOCUS_RADIUS=.085, PERFECT_RADIUS=.032;

export function createSpiritFocus() {
  let phase=0, cooldown=0, lastPass=-1, feedbackTime=0;
  const state={
    position:0,
    direction:1,
    reward:0,
    get cooldown(){return cooldown;},
    reset() {
      if(cooldown>0) return;
      phase=0;
      lastPass=-1;
      state.position=0;
      state.direction=1;
      feedbackTime=0;
      state.reward=0;
    },
    update(dt,level,active) {
      if(cooldown>0) {
        cooldown=Math.max(0,cooldown-dt);
        if(cooldown>0) return;
        state.reset();
      }
      if(!active) return;
      phase+=dt*.8*(1+level*.003);
      const sweep=phase%2;
      state.position=sweep<1?sweep:2-sweep;
      state.direction=sweep<1?1:-1;
      feedbackTime=Math.max(0,feedbackTime-dt);
      if(!feedbackTime) state.reward=0;
    },
    attempt() {
      if(cooldown) return 0;
      const pass=Math.floor(phase);
      const distance=Math.abs(state.position-.5);
      const points=pass===lastPass || distance>FOCUS_RADIUS ? 0 : distance<=PERFECT_RADIUS ? 2 : 1;
      state.reward=points;
      if(!points) {
        cooldown=10;
      } else {
        lastPass=pass;
        feedbackTime=.84;
      }
      return points;
    },
  };
  return state;
}
