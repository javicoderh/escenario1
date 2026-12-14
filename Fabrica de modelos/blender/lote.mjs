// Sesión finita de producción. Recibe exclusivamente escenas JSON del taller.
// No reemplaza .blend ni .glb que existan antes de iniciar el lote.
import {execFileSync,spawn} from 'node:child_process';
import {existsSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';
import {localizar} from './ejecutable.mjs';

const ruta=nombre=>fileURLToPath(new URL(nombre,import.meta.url));
const base=ruta('../../.preview/escenas/'),blender=localizar();
const args=['--factory-startup','--disable-autoexec','--offline-mode'];
const ejecutar=(...opciones)=>execFileSync(blender,['--background',...args,'--python-exit-code','1',
  '--python',ruta('escena.py'),'--',...opciones],{stdio:'inherit',windowsHide:true});
const ids=process.argv.slice(2);
if(!ids.length||ids.some(id=>!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)))throw Error('Indica los expedientes del lote');
mkdirSync(base,{recursive:true});
const fin=Date.now()+90*60*1000;
const lista=ids.map(id=>{
  const dir=ruta('../modelos/'+id+'/');
  const blend=join(dir,'modelo.blend'),glb=join(dir,'modelo.glb');
  if(!existsSync(join(dir,'ficha.json'))||existsSync(blend)||existsSync(glb))throw Error('Se necesita un expediente nuevo · '+id);
  return {id,dir,blend,glb,json:join(base,id+'.json')};
});
for(const {id,dir,blend,glb,json} of lista){
  console.log('Preparado para recibir la escena · '+id);
  while(!existsSync(json)){
    if(Date.now()>fin)throw Error('Se cerró el lote a la espera de '+id);
    await esperar(1500);
  }
  ejecutar('crear',blend,json);
  const temporal=join(dir,'.pendiente.glb');
  ejecutar('exportar-taller',blend,temporal);
  if(existsSync(glb))throw Error('Ya existe '+glb);
  renameSync(temporal,glb);
  unlinkSync(json);
  console.log('Escena y geometría guardadas · '+id);
}
// Una ventana activa. Las demás escenas quedan guardadas para no saturar la GPU.
const primera=lista[0];
const ventana=spawn(blender,[...args,'--gpu-backend','opengl',primera.blend,'--python',ruta('abrir.py'),'--',primera.dir],
  {detached:true,stdio:'ignore'});
ventana.unref();
