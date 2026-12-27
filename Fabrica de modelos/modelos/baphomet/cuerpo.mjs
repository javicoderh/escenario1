import {Bone,Vector3,Quaternion,Matrix4,MathUtils} from 'three';

import {bordeGuadana,ventanas} from './filo.mjs';

const lados=[['L',-1],['R',1]];
const v=(x,y,z)=>new Vector3(x,y,z);
const arriba=v(0,1,0),abajo=v(0,-1,0);
const suave=MathUtils.smoothstep;

// En Blender los pivotes del taller se animan como controles rígidos.
// Las superficies las construye blender/baphomet.py sobre este armazón.
export function construir(grupo){
  function hueso(padre,nombre,x=0,y=0,z=0){
    const b=new Bone();b.name=nombre;b.position.set(x,y,z);padre.add(b);return b;
  }
  const raiz=hueso(grupo,'Base'),cadera=hueso(raiz,'Cadera',0,1.99,0);
  const torso=hueso(cadera,'Espina',0,.06,0);
  const cuello=hueso(torso,'Cuello',0,.93*1.09,-.12);
  const cabeza=hueso(cuello,'Cabeza',0,.155,-.215);
  const boca=hueso(cabeza,'Quijada',0,-.112,-.122);
  hueso(boca,'Barba',0,-.16,-.235);
  hueso(cabeza,'Corona',0,.264,-.09);
  hueso(torso,'Nuca',0,.99*1.09,.24);
  hueso(cadera,'Faldon',0,.05,-.292);
  hueso(cadera,'ColaTela',0,.05,.303);

  const asta=hueso(torso,'Asta'),cabezal=hueso(asta,'Engaste',0,2.04,0);
  hueso(cabezal,'Punto de impacto',...bordeGuadana[6].toArray());
  hueso(cabezal,'Ascua',0,.146,0);
  hueso(asta,'Jirones',0,1.47,0);
  hueso(asta,'Punta',1.072,1.22,0);
  for(const [l,s] of lados){
    hueso(cabeza,'Oreja'+l,s*.224,.034,.016);
    hueso(cabeza,'Ceja'+l,s*.142,.079,-.253);
    hueso(cabeza,'Parpado'+l,s*.139,.022,-.282);
    hueso(boca,'Comisura'+l,s*.126,-.035,-.162);
    hueso(torso,'Crin'+l,s*.385,.935*1.09,-.055);
    const muslo=hueso(raiz,'Muslo'+l);
    const pata=hueso(muslo,'Rodilla'+l,0,-.78,0);
    hueso(pata,'Corvejon'+l,0,-.66,0);
    hueso(raiz,'Casco'+l,s*.57,0,-s*.21);
    const brazo=hueso(torso,'Hombro'+l,s*.57,.738*1.09,0);
    hueso(brazo,'Codo'+l,0,-.716,0);
    const mano=hueso(asta,'Mano'+l,0,s*.37,0);
    hueso(asta,'Agarre'+l,0,s*.37,0);
    for(let i=0;i<5;i++){
      const d=hueso(mano,'Dedo'+l+i,-.089,i===4?s*.126:(i-1.5)*.058,i===4?-.067:.072);
      const falange=hueso(d,'Falange'+l+i,.095,0,0);
      hueso(falange,'Garra'+l+i,.09,0,0);
    }
  }
}

// Ángulo horizontal, elevación, giro de filo, giro del pecho, altura,
// desplazamiento lateral, avance, altura de las manos, extensión, inclinación.
const guardia=[.12,.57,.17,.0,1.72,0,.0,.36,.91,-.055];
// El final de una descarga es la carga de la siguiente. En los acentos
// la cadera ya cruza el centro mientras la cabeza del arma aún va detrás.
const reves=[2.39,-.10,-.12,1.34,1.51,-.235,.12,.19,.96,-.18];
const alta=[.31,.98,.28,-.06,1.8,.14,-.03,.94,1,.08];
const claves={
  siega:[
    [0,...guardia],[.29,-1.03,.31,-.61,-.93,1.43,.285,-.14,.22,.86,-.21],
    [.42,-.31,-.02,-.41,.12,1.57,.16,.06,.24,1,-.11],
    [.55,1.19,-.21,-.21,.78,1.61,-.068,.18,.17,1.11,-.19],
    [.74,2.66,-.08,-.19,1.53,1.4,-.298,.145,.19,1.03,-.24],[1,...reves]],
  retorno:[
    [0,...reves],[.27,2.58,-.26,-.78,1.45,1.37,-.26,.14,.12,.98,-.21],
    [.49,1.24,-.18,-.37,.36,1.59,.012,.205,.26,1.09,-.21],
    [.72,-.48,.47,.34,-.64,1.73,.218,.025,.69,.99,-.045],[1,...alta]],
  verdugo:[
    [0,...alta],[.33,.58,1.48,-.64,-.12,1.84,.106,-.159,1.26,.94,.18],
    [.42,.91,1.18,-.98,.15,1.8,.094,.005,1.09,1.03,.012],
    [.50,1.22,.24,-1.23,.44,1.68,.035,.175,.51,1.13,-.24],
    [.59,1.45,-.31,-1.43,.56,1.26,-.098,.315,.13,1.07,-.48],
    [.74,1.46,-.32,-1.41,.55,1.32,-.074,.264,.16,1.04,-.39],[1,...guardia]],
  'media luna':[
    [0,...guardia],[.32,-.71,.09,-.82,-.94,1.48,.28,-.154,.18,.91,-.18],
    [.48,-1.05,-.12,-.62,-.8,1.33,.305,-.12,.16,.91,-.24],
    [.62,1.12,-.14,-.25,.65,1.65,.008,.15,.24,1.06,-.13],
    [.76,2.61,.47,.35,1.46,1.71,-.205,.05,.66,.96,-.04],
    [.88,1.53,.91,.1,.68,1.76,-.096,0,.64,.9,.04],[1,...guardia]],
};

// Cúbica monótona. Una inversión se frena, un cruce conserva velocidad.
function leer(curva,t){
  if(!curva)return guardia;
  let i=0;
  while(i<curva.length-2&&t>curva[i+1][0])i++;
  const a=curva[i],b=curva[i+1],d=b[0]-a[0],u=(t-a[0])/d;
  function pendiente(k,j){
    if(!k||k===curva.length-1)return 0;
    const x=curva[k-1],y=curva[k],z=curva[k+1];
    const m=(y[j]-x[j])/(y[0]-x[0]),n=(z[j]-y[j])/(z[0]-y[0]);
    return m*n>0?2*m*n/(m+n):0;
  }
  return guardia.map((_,k)=>{
    const j=k+1;
    return MathUtils.lerp(a[j],b[j],u*u*(3-2*u))+
      d*u*(1-u)*((1-u)*pendiente(i,j)-u*pendiente(i+1,j));
  });
}

// Dos eslabones y un polo. El segundo pivote recibe el giro relativo.
function resolver(a,b,meta,polo,l1,l2){
  const eje=meta.clone().sub(a.position),d=Math.max(.001,eje.length());
  eje.divideScalar(d);
  const x=MathUtils.clamp((d*d+l1*l1-l2*l2)/(2*d),-l1,l1);
  const codo=polo.addScaledVector(eje,-polo.dot(eje)).normalize()
    .multiplyScalar(Math.sqrt(Math.max(0,l1*l1-x*x))).addScaledVector(eje,x);
  a.quaternion.setFromUnitVectors(abajo,codo.clone().normalize());
  const resto=meta.clone().sub(a.position).sub(codo).applyQuaternion(a.quaternion.clone().invert());
  b.quaternion.setFromUnitVectors(abajo,resto.normalize());
}

// Dos apoyos por zancada. La isla desplaza el origen con la misma curva.
export function avancePaso(t){
  return .5*(suave(t,0,.5)+suave(t,.5,1));
}

function plantar(r,cad,accion,fase,estado,terreno,dx,h,av,twist,aire,dolor){
  const camino=accion==='paso de acecho'?(estado?.camino??{x:0,z:-.96,giro:0,primero:1}):null;
  const cambio=camino?camino.giro:accion==='orientar guardia'?(estado?.giro??.88):0;
  const avance=camino?avancePaso(fase):suave(fase,0,1);
  const giro=cambio*avance,cos=Math.cos(giro),sin=Math.sin(giro);
  r.Base.position.set(0,0,0);
  r.Base.rotation.y=giro;
  const suelo=(x,z)=>terreno(x*cos+z*sin,z*cos-x*sin);
  const viaje=camino?v(camino.x,0,camino.z):v(0,0,0);
  const primero=camino?camino.primero:Math.sign(cambio);
  const balance=primero*Math.sin(fase*2*Math.PI);
  const piernas=[];
  let piso=0,limite=Infinity;
  cad.rotation.set(0,twist*.43+.115*balance,-dx*.32-.045*balance);
  for(const [l,s] of lados){
    const casco=r['Casco'+l],muslo=r['Muslo'+l];
    const t=primero?MathUtils.clamp(2*fase-(s===primero?0:1),0,1):0;
    const f=suave(t,0,1),alza=Math.sin(Math.PI*t)**2;
    // Interpolar en el marco del apoyo inicial y deshacer el movimiento
    // de la base. La pezuña que sostiene el peso se queda en el mundo.
    const p=casco.position.set(s*.57,0,-s*.21);
    p.lerp(p.clone().applyAxisAngle(arriba,cambio).add(viaje),f)
      .addScaledVector(viaje,-avance).applyAxisAngle(arriba,-giro);
    p.y=suelo(p.x,p.z);
    piso+=p.y*.5;
    p.y+=(camino?.18:.105)*alza;
    const pendiente=(x,z)=>(suelo(p.x+x,p.z+z)-suelo(p.x-x,p.z-z))/.24;
    casco.rotation.set(-Math.atan(pendiente(0,.12))+.21*alza*(1-2*t),
      cambio*f-giro-s*.21,Math.atan(pendiente(.12,0)),'ZXY');
    const talon=v(0,.218,0).applyQuaternion(casco.quaternion).add(p);
    const corvejon=talon.clone().add(v(-s*.045,.47-.04*Math.abs(dx),.19+.08*s*dx));
    muslo.position.set(s*.258,-.02,0).applyQuaternion(cad.quaternion);
    piernas.push({l,s,muslo,talon,corvejon});
  }
  cad.position.set(dx-.095*balance,1.99+(h-1.72)*.62+piso+.012*aire-.05*dolor,-av);
  if(primero)cad.position.y-=.07*Math.sin(fase*Math.PI)+.052*balance**2;
  for(const {muslo,corvejon} of piernas){
    const d=corvejon.clone().sub(muslo.position).sub(cad.position);
    limite=Math.min(limite,corvejon.y-muslo.position.y+Math.sqrt(Math.max(0,1.435**2-d.x*d.x-d.z*d.z)));
  }
  cad.position.y=Math.min(cad.position.y,limite);
  for(const {l,s,muslo,talon,corvejon} of piernas){
    muslo.position.add(cad.position);
    resolver(muslo,r['Rodilla'+l],corvejon,v(.49*s,0,-1),.78,.66);
    const q=muslo.quaternion.clone().multiply(r['Rodilla'+l].quaternion);
    r['Corvejon'+l].quaternion.copy(q.invert()).multiply(new Quaternion().setFromUnitVectors(abajo,talon.sub(corvejon).normalize()));
  }
  return {suelo,balance};
}

// Con el asta rígida las dos muñecas deben alcanzar su objetivo a la vez.
// Los centros posibles del asta forman una circunferencia común a los brazos.
function extender(r,munecas,peso){
  const [a,b]=lados.map(([l],i)=>r['Hombro'+l].position.clone().sub(munecas[i]));
  const normal=b.clone().sub(a),radio=Math.sqrt(1.469**2-normal.lengthSq()*.25);
  normal.normalize();
  const avance=v(0,-.40,-1);
  avance.addScaledVector(normal,-avance.dot(normal)).setLength(radio);
  r.Asta.position.lerp(a.lerp(b,.5).add(avance),peso);
}

function trazarCorte(r,accion,tiempo,peso,suelo,rumbo=0){
  const {Cadera:cad,Espina:torso,Asta:arma,Engaste}=r;
  const hachazo=accion==='verdugo',marca=r['Punto de impacto'];
  const pecho=torso.quaternion.clone().premultiply(cad.quaternion);
  const origen=torso.position.clone().applyQuaternion(cad.quaternion).add(cad.position);
  const desdePecho=p=>p.applyQuaternion(arma.quaternion).add(arma.position).applyQuaternion(pecho);
  const punto=i=>desdePecho(bordeGuadana[i].clone().add(Engaste.position));
  const centro=hachazo?8:6;
  marca.position.copy(bordeGuadana[centro]);
  if(peso){
    // El ángulo sigue avanzando después de cruzar el frente. Sólo se busca
    // la altura del terreno, sin perseguir al blanco durante el barrido.
    const p=punto(centro),d=p.length();
    const barrido=hachazo?0:tiempo*10*(accion==='retorno'?-1:1);
    const angulo=MathUtils.clamp(rumbo+barrido,-1.24,1.24);
    const alto=hachazo?.01+Math.max(0,-tiempo)*17:.51+tiempo*(accion==='retorno'?1.65:-.85);
    const destino=v(0,0,0);
    let altura=suelo(0,-3);
    for(let i=0;i<2;i++){
      const y=MathUtils.clamp(altura+alto-origen.y,-d+.01,d-.01);
      const radio=Math.sqrt(d*d-y*y);
      const x=MathUtils.clamp(-Math.sin(angulo)*radio-origen.x,-radio,radio);
      destino.set(x,y,-Math.sqrt(Math.max(0,radio*radio-x*x)));
      altura=suelo(x+origen.x,destino.z+origen.z);
    }
    const q=new Quaternion().setFromUnitVectors(p.normalize(),destino.normalize());
    pecho.slerp(pecho.clone().premultiply(q),peso);
  }
  // Frenar en la primera arista que roza el terreno. Girar todo el bloque
  // de hombros evita soltar las manos al encontrar una pendiente.
  for(let iter=0;iter<2;iter++){
    let levantar=0,eje;
    for(let i=-1;i<bordeGuadana.length;i++){
      const p=i<0?desdePecho(v(0,-1.26,0)):punto(i);
      if(origen.y+p.y>1)continue;
      const ajuste=suelo(origen.x+p.x,origen.z+p.z)+.008-origen.y-p.y;
      if(ajuste<=levantar)continue;
      levantar=ajuste;
      eje=v(-p.z,0,p.x);
      if(hachazo&&i>=0)marca.position.copy(bordeGuadana[i]);
    }
    if(levantar<.0001)break;
    const giro=levantar/Math.max(.28,eje.length());
    pecho.premultiply(new Quaternion().setFromAxisAngle(eje.normalize(),giro));
  }
  torso.quaternion.copy(cad.quaternion).invert().multiply(pecho);
}

export function prepararPose(r,apoyo=null){
  return (accion,fase,{tiempo=fase,estado={},suelo:terreno=()=>0}={})=>{
    const [yaw,altura,giro,twist,h,dx,av,hy,alc,inclinacion]=leer(claves[accion],fase);
    const aire=Math.sin(tiempo*Math.PI*2/3.2),furia=estado?.carga??0;
    const dolor=estado?.impacto??0;
    const cad=r.Cadera,torso=r.Espina,arma=r.Asta;
    const {suelo,balance}=plantar(r,cad,accion,fase,estado,terreno,dx,h,av,twist,aire,dolor);
    // El empuje llega en ejes del jefe. El costado cede hacia el lado
    // opuesto al atacante y un golpe por la espalda invierte el cabeceo.
    const golpeX=dolor*(estado?.empuje?.x??0),golpeZ=dolor*(estado?.empuje?.z??1);
    torso.rotation.set(inclinacion+.012*aire+.12*golpeZ,twist*.57-.19*balance,-dx*.34-.11*golpeX,'YXZ');
    r.Cuello.rotation.set(-inclinacion*.4,-twist*.39,dx*.32);
    r.Cabeza.rotation.set(-.04+.015*aire-.085*furia,-twist*.45,-.04*aire);
    r.Quijada.rotation.x=-.065-.035*aire-.25*furia-.09*dolor;
    r.Corona.rotation.z=.12*Math.sin(tiempo*5);
    r.Ascua.rotation.z=.15*Math.cos(tiempo*7);
    r.Corona.scale.y=1+.15*Math.sin(tiempo*11)+.38*furia;
    r.Ascua.scale.y=1+.15*Math.sin(tiempo*9)+.61*furia;
    // La primera clave del GLB puede incluir gravedad de la mesa de Blender.
    for(const n of ['Nuca','CrinL','CrinR','Barba'])r[n].quaternion.identity();
    r.Faldon.rotation.set(.11+Math.max(0,1.72-h)*.65,0,0);
    r.ColaTela.rotation.set(-.16,0,0);
    r.Jirones.rotation.set(0,0,.24+.17*Math.sin(tiempo*4));
    const ventana=ventanas[accion],golpe=accion==='verdugo';
    const t=ventana?fase-ventana.acento:0;
    const peso=ventana?suave(fase,ventana.from-.028,ventana.acento-.03)*
      (1-suave(fase,ventana.acento+(golpe?.102:.03),ventana.to+(golpe?.22:.072))):0;
    // Si lo siguen en el retroceso, abrir el asta hacia el costado.
    // La distancia en metros del rig se toma una sola vez, al cargar.
    const distancia=estado?.distancia??3.05;
    let ataque=golpe?.90:.65;
    if(distancia<2.84){
      const d=Math.max(1.16,distancia);
      ataque=golpe?.26*(d-2)+.19*Math.max(0,d-2)**2:.35*(d-2.94);
    }
    const ang=MathUtils.lerp(yaw-twist,ataque,peso);
    const elev=MathUtils.lerp(altura,golpe?0:-.16,peso);
    const roll=MathUtils.lerp(giro,golpe?-1.50:-.23,peso);
    const eje=v(Math.cos(ang)*Math.cos(elev),Math.sin(elev),-Math.sin(ang)*Math.cos(elev));
    const filo=v(-Math.sin(ang),0,-Math.cos(ang)).applyAxisAngle(eje,roll);
    arma.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(filo,eje,filo.clone().cross(eje)));
    arma.position.set(.026,hy+.017*aire,-alc);
    // Ambas manos conservan el mismo agarre. Si una muñeca alcanza el
    // límite del brazo, se recoge el asta entera en lugar de estirar el codo.
    const munecas=lados.map(([l,s])=>{
      const mano=r['Mano'+l];
      mano.rotation.y=-roll*.65+s*.18;
      return v(-.134,0,.01).applyQuaternion(mano.quaternion).add(mano.position)
        .applyQuaternion(arma.quaternion);
    });
    for(const [i,[l]] of lados.entries()){
      const d=munecas[i].clone().add(arma.position).sub(r['Hombro'+l].position);
      const hasta=Math.sqrt(Math.max(0,1.462**2-d.x*d.x-d.y*d.y));
      arma.position.z+=Math.max(0,-d.z-hasta);
    }
    if(peso)extender(r,munecas,peso);
    trazarCorte(r,accion,t,peso,suelo,estado?.rumbo);
    if(apoyo){
      apoyo.peso=golpe?suave(fase,.49,.575)*(1-suave(fase,.74,.91)):0;
      apoyo.giro.copy(torso.quaternion);
    }
    const cierre=1-suave(Math.abs((tiempo%3.2)-2.35),.012,.094);
    for(const [l,s] of lados){
      const meta=munecas[s<0?0:1].add(arma.position);
      const apertura=Math.max(0,hy-.5)+Math.abs(dx);
      resolver(r['Hombro'+l],r['Codo'+l],meta,v(s*(.82+.74*apertura),-1,.38),.716,.753);
      r['Ceja'+l].rotation.z=s*(.09*furia+.035*aire);
      r['Parpado'+l].position.y=.022-.041*cierre;
      r['Comisura'+l].rotation.x=.09*aire+.19*furia;
      r['Oreja'+l].rotation.z=s*(.045*aire-.16*furia+.08*Math.sin(tiempo*3+s));
      for(let i=0;i<5;i++){
        const signo=i===4?-1:1;
        r['Dedo'+l+i].rotation.set(0,signo*(-.21+.03*furia),i===4?-s*.14:0);
        r['Falange'+l+i].rotation.y=signo*(.92+.06*furia);
        r['Garra'+l+i].rotation.y=signo*(1.27+.045*aire);
      }
    }
  };
}
