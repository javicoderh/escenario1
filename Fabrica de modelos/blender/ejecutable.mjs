import {existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';

export function localizar(){
  if(process.env.BLENDER_PATH)return process.env.BLENDER_PATH;
  const base=join(process.env.ProgramFiles??'C:/Program Files','Blender Foundation');
  if(existsSync(base)){
    const versiones=readdirSync(base).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}));
    for(const dir of versiones){
      const exe=join(base,dir,'blender.exe');
      if(existsSync(exe))return exe;
    }
  }
  return 'blender';
}
