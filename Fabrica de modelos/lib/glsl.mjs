import {ShaderMaterial} from 'three';

// Cada expediente proporciona su propio import.meta.glob estático para Vite.
// En Node el mismo par se lee junto al módulo que lo declara.
export function materialesGLSL(url,fuentes) {
  const cache=new Map();
  function leer(archivo) {
    const ruta='./shaders/'+archivo+'.glsl';
    if(!cache.has(ruta)){
      const texto=fuentes ? fuentes[ruta] :
        process.getBuiltinModule('node:fs').readFileSync(new URL(ruta,url),'utf8');
      if(!texto?.trim())throw Error('Shader ausente o vacío · '+ruta);
      cache.set(ruta,texto);
    }
    return cache.get(ruta);
  }
  return (nombre,opciones={})=>new ShaderMaterial({
    name:nombre,toneMapped:false,vertexShader:leer(nombre+'.vert'),fragmentShader:leer(nombre+'.frag'),...opciones,
  });
}
