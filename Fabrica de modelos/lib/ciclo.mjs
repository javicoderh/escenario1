import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import path from 'node:path';

const fases=Array.from({length:8},(_,i)=>'C'+(i+1));

function repertorio(ficha){
  return new Set([...Object.keys(ficha?.poses??{}),...Object.keys(ficha?.estandar?.estudios??{})]);
}

export function avanceCiclo(texto,ficha){
  const tareas=[...texto.matchAll(/^- \[([ xX])\] \*\*(C\d+)\*\* (.+)$/gm)];
  if(tareas.map(t=>t[2]).join()!==fases.join())throw Error('Se necesitan las ocho tareas C1–C8 en orden');
  const pendientes=tareas.filter(t=>t[1]===' ');
  if(pendientes.length && tareas.at(-1)[1]!==' ')throw Error('Reabre C8 mientras haya tareas pendientes');
  const matriz=texto.split('## Acciones y variantes')[1]?.split(/^## /m)[0]??'';
  const filas=matriz.split(/\r?\n/).filter(f=>f.startsWith('| ')).slice(1);
  if(tareas[0][1]!==' '){
    const faltan=[...repertorio(ficha)].filter(nombre=>{
      const celda='| '+nombre.replaceAll('|','\\|')+' |';
      return !filas.some(f=>f.startsWith(celda));
    });
    if(faltan.length)throw Error('Reabre C1 · faltan acciones en el registro · '+faltan.join(', '));
  }
  for(const [fase,columna] of [['C6',-2],['C7',-1]]){
    if(pendientes.some(t=>t[2]===fase))continue;
    if(!filas.length)throw Error(fase+' · falta la matriz de acciones');
    for(const fila of filas){
      const celdas=fila.slice(1,-1).split(/(?<!\\)\|/).map(c=>c.trim());
      if(celdas.length!==6 || !/^(conforme|no aplica) · \S/i.test(celdas.at(columna)))
        throw Error(fase+' · falta evidencia o justificación en '+celdas[0]);
    }
  }
  const siguiente=pendientes[0];
  return {
    completas:tareas.length-pendientes.length,
    fase:siguiente?.[2]??'Cerrado',
    tarea:siguiente?.[3]??'Pasar al siguiente modelo.',
    reanudar:texto.match(/^\*\*Reanudación\*\* · (.+)$/m)?.[1],
  };
}

async function leerSiExiste(archivo){
  try{return await readFile(archivo,'utf8');}
  catch(error){if(error.code!=='ENOENT')throw error;}
}

// Las hojas de trabajo se guardan aparte de las mallas y de los datos de partida.
// El coordinador lee las decisiones registradas por el equipo, sin aprobar poses.
export async function ciclo(base,id,modo){
  const registros=path.join(base,'ciclos'),modelos=path.join(base,'modelos');
  async function leerFicha(nombre){
    const archivo=await leerSiExiste(path.join(modelos,nombre,'ficha.json'));
    return archivo===undefined?null:JSON.parse(archivo);
  }
  if(!id){
    const catalogo=await readdir(modelos,{withFileTypes:true});
    const ids=new Set(catalogo.filter(d=>d.isDirectory()).map(d=>d.name));
    const hojas=await readdir(registros).catch(error=>{
      if(error.code==='ENOENT')return [];
      throw error;
    });
    for(const nombre of hojas)if(nombre.endsWith('.md'))ids.add(nombre.slice(0,-3));
    const filas=[];
    for(const nombre of [...ids].sort()){
      const texto=await leerSiExiste(path.join(registros,nombre+'.md'));
      // El directorio también contiene estudios compartidos entre modelos.
      // Las criaturas generadas por código tienen tareas aunque no tengan ficha.
      if(texto && !catalogo.some(d=>d.isDirectory()&&d.name===nombre) &&
        !/^## Tareas del modelo|^- \[[ xX]\] \*\*C\d/m.test(texto))continue;
      if(texto===undefined){
        filas.push({modelo:nombre,fase:'C1',avance:'Sin iniciar'});
        continue;
      }
      try{
        const {fase,completas}=avanceCiclo(texto,await leerFicha(nombre));
        filas.push({modelo:nombre,fase,avance:completas+'/8'});
      }catch(error){
        filas.push({modelo:nombre,fase:'Revisar',avance:error.message});
      }
    }
    console.table(filas);
    return;
  }
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||modo&&modo!=='iniciar')
    throw Error('Uso · ciclo <id> [iniciar]');
  const archivo=path.join(registros,id+'.md');
  const ficha=await leerFicha(id);
  let texto=await leerSiExiste(archivo);
  if(texto===undefined){
    if(!ficha)throw Error('No se encontró ficha ni ciclo para '+id);
    if(!modo){console.log('Pendiente de inventario · ciclo '+id+' iniciar');return;}
    const acciones=repertorio(ficha);
    const plantilla=await readFile(path.join(base,'plantillas','ciclo.md'),'utf8');
    const fila=plantilla.match(/^\| <acción> .+$/m)?.[0];
    if(!fila)throw Error('Falta la fila de acciones en plantillas/ciclo.md');
    texto=plantilla.replace('<modelo>',id)
      .replace('<ruta a ficha o módulo, integración y lámina>', '[Ficha](../modelos/'+id+'/ficha.json) · [Lámina](../modelos/'+id+'/'+encodeURIComponent(ficha.referencia)+')')
      .replace(fila,()=>[...acciones].map(nombre=>fila.replace('<acción>',()=>nombre.replaceAll('|','\\|'))).join('\n')||fila);
    avanceCiclo(texto);
    await mkdir(registros,{recursive:true});
    await writeFile(archivo,texto,{flag:'wx'});
  }
  const estado=avanceCiclo(texto,ficha);
  console.log(archivo);
  console.log(estado.completas+'/8 · '+estado.fase+' · '+estado.tarea);
  if(estado.reanudar && estado.completas<8)console.log(estado.reanudar);
}
