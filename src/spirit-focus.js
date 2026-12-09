export function createSpiritFocus() {
  let phase=0, cooldown=0, lastPass=-1, feedbackTime=0;
  const state={
    position:0,
    feedback:'',
    get cooldown(){return cooldown;},
    reset() {
      if(cooldown>0) return;
      phase=0;
      lastPass=-1;
      state.position=0;
      state.feedback='';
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
      feedbackTime=Math.max(0,feedbackTime-dt);
      if(!feedbackTime) state.feedback='';
    },
    attempt() {
      if(cooldown) return 0;
      const pass=Math.floor(phase);
      const distance=Math.abs(state.position-.5);
      const points=pass===lastPass || distance>.085 ? 0 : distance<=.032 ? 2 : 1;
      if(!points) {
        cooldown=10;
        state.feedback='Fallo';
      } else {
        lastPass=pass;
        state.feedback=points===2?'Perfecto · +2':'Semiperfecto · +1';
        feedbackTime=.7;
      }
      return points;
    },
  };
  return state;
}
