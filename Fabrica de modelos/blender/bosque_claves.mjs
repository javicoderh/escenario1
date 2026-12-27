// Escribir claves de autoría a 30 fps a partir de los pivotes de construcción.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
const preview=new URL('../../.preview/',import.meta.url);
mkdirSync(preview,{recursive:true});
for(const id of process.argv.slice(2)){
  const dir=new URL('../modelos/'+id+'/',import.meta.url);
  const ficha=JSON.parse(readFileSync(new URL('ficha.json',dir),'utf8'));
  const {crearModelo}=await import(new URL('modelo.mjs',dir));
  const modelo=crearModelo({original:true});
  await modelo.listo;
  const objetos=Object.entries(modelo.rig).filter(([,o])=>!o.isMesh||o.name==='Lomo');
  const secuencias={};
  for(const [accion,{duracion}] of Object.entries(ficha.poses)){
    const cuadros=secuencias[accion]=[],n=Math.round(duracion*30);
    for(let j=0;j<=n;j++){
      modelo.posar(accion,j/n,{tiempo:duracion*j/n});
      const cuadro={};
      for(const [name,o] of objetos){
        cuadro[name]=[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()].map(x=>+x.toFixed(6));
      }
      cuadros.push(cuadro);
    }
  }
  writeFileSync(new URL(id+'-claves.json',preview),JSON.stringify(secuencias));
  modelo.liberar();
}
