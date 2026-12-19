import {articulacion,volumen} from './construccion.mjs';
import {taller} from './taller.mjs';
import {crearMano,cerrarMano} from './manos.mjs';
import {construirRostro,interpretar} from './expresion.mjs';
import {crearLocomocion,crearBraceo,fotogramas} from './locomocion.mjs';

// Maniquí a escala de trabajo. Esculpir el rostro, adaptar proporciones y
// vestir en Blender según la identidad y las láminas de este expediente.
export function construirManiqui(grupo){
  const t=taller(null);
  const piel=0xeadac0,medio=0xb9a384,luz=0xffefd6,tejido=0x24575c,union=0x172e38,oro=0xc98a40;
  const rig={};
  const eje=(padre,nombre,x,y,z=0)=>rig[nombre]=articulacion(padre,nombre,x,y,z);
  const masa=(p,c,filas)=>t.pieza(p,volumen(filas,{segmentos:10}),c);
  const hips=eje(grupo,'Hips',0,1),spine=eje(hips,'Spine',0,.196),chest=eje(spine,'Chest',0,.321);
  const cabeza=eje(chest,'Head',0,.262,-.03);
  t.ovalo(hips,union,0,0,0,.182,.13,.126);
  masa(hips,oro,[[.06,.169,.114],[.105,.156,.108]]);
  masa(spine,tejido,[[-.105,.152,.102],[-.02,.14,.098],[.13,.168,.114],[.23,.187,.13]]);
  masa(chest,tejido,[[-.16,.17,.118],[-.068,.211,.147],[.023,.226,.14],[.082,.18,.111],[.115,.089,.08]]);
  t.ovalo(chest,medio,0,.15,0,.075,.112,.071);
  masa(chest,union,[[.092,.125,.103],[.122,.117,.092],[.147,.085,.083]]);
  masa(cabeza,piel,[[-.109,.041,.053,0,-.042],[-.074,.084,.087,0,-.02],
    [.005,.102,.116],[.083,.097,.103],[.125,.063,.079],[.139,.025,.035]]);
  t.ovalo(cabeza,medio,0,-.017,-.113,.018,.025,.019);
  construirRostro(t,eje,cabeza,{piel,medio,union,oro});
  for(const [id,s] of [['L',-1],['R',1]]){
    t.ovalo(cabeza,piel,s*.102,-.012,.002,.017,.036,.022);
    const brazo=eje(chest,'UpperArm'+id,s*.219,.025);
    const codo=eje(brazo,'Forearm'+id,0,-.279);
    const mano=eje(codo,'Hand'+id,0,-.31);
    t.ovalo(brazo,tejido,0,-.009,0,.088,.089,.087);
    masa(brazo,piel,[[-.274,.048,.05],[-.155,.072,.078],[-.062,.068,.074]]);
    masa(brazo,oro,[[-.089,.074,.08],[-.071,.08,.083]]);
    t.ovalo(codo,medio,0,0,0,.05,.049,.05);
    masa(codo,piel,[[-.316,.033,.04],[-.19,.045,.056],[-.078,.064,.069],[-.004,.048,.052]]);
    masa(codo,union,[[-.28,.039,.049],[-.238,.045,.055]]);
    crearMano(t,rig,mano,s,id,{piel,medio,luz,independientes:true});
    const muslo=eje(hips,'Thigh'+id,s*.112,-.009);
    const rodilla=eje(muslo,'Shin'+id,0,-.404);
    const pie=eje(rodilla,'Foot'+id,0,-.424);
    const faldon=eje(hips,'Skirt'+id,s*.161,.072);
    masa(faldon,tejido,[[-.285,.009,.099,s*.049],[-.19,.013,.12,s*.053],[-.08,.014,.104,s*.042],[0,.009,.078]]);
    masa(faldon,oro,[[-.28,.011,.102,s*.049],[-.264,.012,.106,s*.05]]);
    masa(muslo,tejido,[[-.395,.071,.078],[-.18,.094,.11],[-.075,.1,.117],[.028,.081,.094]]);
    t.ovalo(rodilla,union,0,0,0,.073,.078,.08);
    masa(rodilla,tejido,[[-.435,.046,.052],[-.31,.053,.062],[-.14,.077,.095,0,.016],[-.01,.066,.072]]);
    masa(rodilla,oro,[[-.357,.057,.065],[-.336,.059,.068]]);
    masa(pie,union,[[-.163,.076,.1415,0,-.0705],[-.11,.081,.136,0,-.069],[-.053,.069,.095,0,-.028],[.026,.047,.055]]);
  }
  t.unir();
}

// El visor publica únicamente las poses registradas tras estudiar el gesto.
// Ajustar los recorridos de la base al calzado, peso y actitud del personaje.
export function prepararManiqui(rig){
  const reposo=Object.values(rig).map(n=>[n,n.position.clone(),n.quaternion.clone(),n.scale.clone()]);
  const avanzar=crearLocomocion(rig),bracear=crearBraceo(rig,cerrarMano);
  return (accion,fase,{tiempo=fase,estado,gesto}={})=>{
    for(const [n,p,q,escala] of reposo){n.position.copy(p);n.quaternion.copy(q);n.scale.copy(escala);}
    const ritmo=Math.sin(fase*2*Math.PI);
    rig.Spine.rotation.x=-.025-.014*ritmo;
    const marcha=Object.hasOwn(fotogramas,accion)
      ? {fase:fase%1,sprint:Number(accion==='sprint'),peso:1,frente:1,largo:1} : null;
    for(const [id,s] of [['L',-1],['R',1]]){
      rig['Thigh'+id].rotation.z=s*.087;
      rig['UpperArm'+id].rotation.set(-.09+.017*ritmo,0,s*.24);
      rig['Forearm'+id].rotation.set(.23,0,-s*.09);
      cerrarMano(rig,id,s,.12);
      if(marcha)bracear(id,s,marcha,1);
    }
    if(marcha)avanzar(marcha);
    interpretar(rig,tiempo,{...estado?.gesto,...gesto});
  };
}
