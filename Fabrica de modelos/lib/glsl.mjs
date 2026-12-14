import {ShaderMaterial} from 'three';

// Cada expediente proporciona su propio import.meta.glob estático para Vite.
// En Node el mismo par se lee junto al módulo que lo declara.
export function fuentesGLSL(url,fuentes) {
  const cache=new Map();
  return function leer(archivo) {
    const ruta='./shaders/'+archivo+'.glsl';
    if(!cache.has(ruta)){
      const texto=fuentes ? fuentes[ruta] :
        process.getBuiltinModule('node:fs').readFileSync(new URL(ruta,url),'utf8');
      if(!texto?.trim())throw Error('Shader ausente o vacío · '+ruta);
      cache.set(ruta,texto);
    }
    return cache.get(ruta);
  };
}

export function materialesGLSL(url,fuentes) {
  const leer=fuentesGLSL(url,fuentes);
  return (nombre,opciones={})=>new ShaderMaterial({
    name:nombre,toneMapped:false,vertexShader:leer(nombre+'.vert'),fragmentShader:leer(nombre+'.frag'),...opciones,
  });
}
