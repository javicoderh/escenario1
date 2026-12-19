export const FOCUS_RADIUS=.085, PERFECT_RADIUS=.032;
export const MINDFULL_SPOT='mindfull-spot';

export function createSpiritFocus() {
  let phase=0, cooldown=0, lastPass=-1, feedbackTime=0;
  let spot=false;
  const state={
    position:0,
    direction:1,
    reward:0,
    result:'ready',
    streak:0,
    get nextPerfect(){return Math.min(spot?7:4,(spot?4:2)+state.streak);},
    get cooldown(){return cooldown;},
    reset(place=null) {
      spot=place?.type===MINDFULL_SPOT;
      state.streak=0;
      if(cooldown>0) return;
      restart();
    },
    update(dt,level,active) {
      if(cooldown>0) {
        cooldown=Math.max(0,cooldown-dt);
        if(cooldown>0) return;
        restart();
      }
      if(!active) return;
      phase+=dt*.8*(1+level*.003);
      const sweep=phase%2;
      state.position=sweep<1?sweep:2-sweep;
      state.direction=sweep<1?1:-1;
      feedbackTime=Math.max(0,feedbackTime-dt);
      if(!feedbackTime){state.reward=0;state.result='ready';}
    },
    attempt() {
      if(cooldown) return 0;
      const pass=Math.floor(phase);
      const distance=Math.abs(state.position-.5);
      if(pass===lastPass || distance>FOCUS_RADIUS){
        state.result='miss';
        state.streak=state.reward=0;
        cooldown=10;
        return 0;
      }
      const perfect=distance<=PERFECT_RADIUS;
      state.result=perfect?'perfect':'near';
      state.reward=perfect?state.nextPerfect:spot?2:1;
      state.streak=perfect?state.streak+1:0;
      lastPass=pass;
      feedbackTime=.84;
      return state.reward;
    },
  };
  function restart(){
    phase=0;
    lastPass=-1;
    state.position=0;
    state.direction=1;
    feedbackTime=0;
    state.reward=0;
    state.result='ready';
  }
  return state;
}
