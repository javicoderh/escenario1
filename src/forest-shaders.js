// Las herramientas de Node y Vite leen los mismos archivos fuente.
const sources=import.meta.env?import.meta.glob('./graphics/*.glsl',
  {eager:true,query:'?raw',import:'default'}):null;
const base=import.meta.url;
export function forestShader(name){
  const path='./graphics/'+name+'.glsl';
  const source=sources?sources[path]:process.getBuiltinModule('node:fs').readFileSync(new URL(path,base),'utf8');
  if(!source?.trim())throw Error('Falta el shader '+path);
  return source;
}
