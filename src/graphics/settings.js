// Las cifras del panel son porcentajes. Desactivar conserva el último ajuste.
export const groups=[
  ['Luz y color',[
    ['shadows','Sombras suaves',80],
    ['fresnel','Borde Fresnel',70],
    ['aces','Tonos ACES',85],
  ]],
  ['Materiales',[
    ['noise','Ruido procedural',65],
    ['normals','Mapa de normales',70],
    ['roughness','Rugosidad',75],
    ['ao','Oclusión ambiental',50],
  ]],
  ['Luz en los materiales',[
    ['scatter','Dispersión subsuperficial',62],
    ['glow','Resplandor emisivo',48],
  ]],
  ['Agua y atmósfera',[
    ['reflection','Reflejo planar',88],
    ['caustics','Cáusticas',75],
    ['mist','Niebla volumétrica',52],
  ]],
  ['Acabado anime',[
    ['ink','Delineado',100,160],
    ['cel','Bandas de sombra',85],
  ]],
];
export const layers=groups.flatMap(([,items])=>items);
export const profiles={
  low:   {label:'Baja', shadowSize:512, shadowHz:12,aoSamples:4,glowDivisor:4,mirror:160,mirrorHz:10,fogSteps:4},
  medium:{label:'Media',shadowSize:1024,shadowHz:24,aoSamples:8,glowDivisor:3,mirror:320,mirrorHz:16,fogSteps:7},
  high:  {label:'Alta', shadowSize:2048,shadowHz:60,aoSamples:12,glowDivisor:2,mirror:512,mirrorHz:24,fogSteps:12},
};
const key='flamming-lottus.graphics.experimental.v1';
export function graphicsSettings(input){
  const quality=Object.hasOwn(profiles,input?.quality)?input.quality:'medium';
  const values={},enabled={};
  for(const [id,,initial,max=100] of layers){
    const value=input?.values?.[id];
    values[id]=Number.isFinite(value)?Math.max(0,Math.min(max,value)):initial;
    enabled[id]=input?.enabled?.[id]!==false;
  }
  return {active:input?.active!==false,metrics:input?.metrics===true,quality,values,enabled};
}
export function readGraphics(){
  try{return graphicsSettings(JSON.parse(localStorage.getItem(key)));}catch{return graphicsSettings();}
}
export function saveGraphics(settings){
  try{localStorage.setItem(key,JSON.stringify(settings));}catch{/* La sesión sigue en memoria. */}
}
export function strength(settings,id){
  return settings.active&&settings.enabled[id]?settings.values[id]/100:0;
}
