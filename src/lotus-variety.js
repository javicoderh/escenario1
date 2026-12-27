import {Color} from 'three';

// Una variedad por identidad. Tanto el artista como el editor eligen familia,
// y una flor conserva tono, giro y silueta al cambiar de nivel de detalle.
const families={
  ember:['#f34c28','#ff853d','#dd2443','#ff635c','#e07424','#fb3f61'],
  sakura:['#f28fb4','#e94c8b','#c45bbd','#fc758f','#e69ad9','#db3064'],
  moon:['#8882f0','#68b3ee','#af6be8','#747de1','#60c5d4','#a59af7'],
};
const light={ember:'#ffd478',sakura:'#ffdbdd',moon:'#d8ecff'};

export function lotusVariety(palette,id){
  let key=2166136261;
  for(const c of String(id))key=Math.imul(key^c.charCodeAt(0),16777619)>>>0;
  const range=()=>{key=(Math.imul(key,1664525)+1013904223)>>>0;return key/4294967296;};
  const colors=families[palette]??families.ember;
  const petal=new Color(colors[key%colors.length]).offsetHSL((range()-.5)*.038,0,(range()-.5)*.06);
  const tip=petal.clone().lerp(new Color(light[palette]??light.ember),.42+range()*.36);
  return {petal,tip,angle:range()*Math.PI*2,phase:range()*Math.PI*2,width:.88+range()*.2,curl:.87+range()*.25};
}
