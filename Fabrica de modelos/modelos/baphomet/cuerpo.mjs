import {Bone,Vector3,Quaternion,Matrix4,MathUtils} from 'three';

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
  const raiz=hueso(grupo,'Base'),cadera=hueso(raiz,'Cadera',0,1.72,0);
  const torso=hueso(cadera,'Espina',0,.06,0);
  const cuello=hueso(torso,'Cuello',0,.93,-.12);
  const cabeza=hueso(cuello,'Cabeza',0,.155,-.215);
  const boca=hueso(cabeza,'Quijada',0,-.112,-.122);
  hueso(boca,'Barba',0,-.16,-.235);
  hueso(cabeza,'Corona',0,.264,-.09);
  hueso(torso,'Nuca',0,.99,.24);
  hueso(cadera,'Faldon',0,.05,-.292);
  hueso(cadera,'ColaTela',0,.05,.303);

  const asta=hueso(torso,'Asta'),cabezal=hueso(asta,'Engaste',0,2.04,0);
  hueso(cabezal,'Ascua',0,.146,0);
  hueso(asta,'Jirones',0,1.47,0);
  hueso(asta,'Punta',1.072,1.22,0);
  for(const [l,s] of lados){
    hueso(cabeza,'Oreja'+l,s*.224,.034,.016);
    hueso(cabeza,'Ceja'+l,s*.142,.079,-.253);
    hueso(cabeza,'Parpado'+l,s*.139,.022,-.282);
    hueso(boca,'Comisura'+l,s*.126,-.035,-.162);
    hueso(torso,'Crin'+l,s*.385,.935,-.055);
    const muslo=hueso(raiz,'Muslo'+l);
    const pata=hueso(muslo,'Rodilla'+l,0,-.719,0);
    hueso(pata,'Corvejon'+l,0,-.605,0);
    hueso(raiz,'Casco'+l,s*.57,0,-s*.21);
    const brazo=hueso(torso,'Hombro'+l,s*.57,.738,0);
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

export function prepararPose(r){
  return (accion,fase,{tiempo=fase,estado={},suelo:terreno=()=>0}={})=>{
    const [yaw,elev,roll,twist,h,dx,av,hy,alc,inclinacion]=leer(claves[accion],fase);
    const aire=Math.sin(tiempo*Math.PI*2/3.2),furia=estado?.carga??0;
    const dolor=estado?.impacto??0;
    const base=r.Base,cad=r.Cadera,torso=r.Espina,arma=r.Asta;
    base.position.set(0,0,0);
    const cambio=accion==='orientar guardia'?(estado?.giro??.88):0;
    const giroBase=cambio*suave(fase,0,1);
    base.rotation.y=giroBase;
    const suelo=(x,z)=>terreno(x*Math.cos(giroBase)+z*Math.sin(giroBase),z*Math.cos(giroBase)-x*Math.sin(giroBase));
    const paso=s=>cambio?MathUtils.clamp(fase*2-(s*cambio>0?0:1),0,1):0;
    const anguloPie=s=>cambio*suave(paso(s),0,1)-giroBase;
    const pie=s=>v(s*.57,0,-s*.21).applyAxisAngle(arriba,anguloPie(s));
    const nivel=s=>{const p=pie(s);return suelo(p.x,p.z);};
    const piso=(nivel(1)+nivel(-1))*.5;
    cad.position.set(dx,h+piso+.012*aire-.05*dolor,-av);
    if(cambio){
      cad.position.x-=.084*Math.sign(cambio)*Math.sin(fase*Math.PI*2);
      cad.position.y-=.068*Math.sin(fase*Math.PI);
    }
    cad.rotation.set(0,twist*.43,-dx*.32);
    torso.rotation.set(inclinacion+.012*aire+.12*dolor,twist*.57,-dx*.34,'YXZ');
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
    const ang=yaw-twist;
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
    // Limitar la bajada usando el extremo real y la altura del terreno.
    const pecho=torso.quaternion.clone().premultiply(cad.quaternion);
    const offset=torso.position.clone().applyQuaternion(cad.quaternion).add(cad.position);
    let subir=0;
    for(const p of [v(1.072,1.22,0),v(0,2.04,0),v(0,-1.26,0)]){
      p.applyQuaternion(arma.quaternion).add(arma.position).applyQuaternion(pecho).add(offset);
      subir=Math.max(subir,suelo(p.x,p.z)+.055-p.y);
    }
    arma.position.y+=subir/Math.max(.85,arriba.clone().applyQuaternion(pecho).y);
    const cierre=1-suave(Math.abs((tiempo%3.2)-2.35),.012,.094);
    for(const [l,s] of lados){
      const casco=r['Casco'+l],muslo=r['Muslo'+l],rodilla=r['Rodilla'+l],tobillo=r['Corvejon'+l];
      const p=pie(s);p.y=nivel(s)+.098*Math.sin(paso(s)*Math.PI);casco.position.copy(p);
      const pendiente=(x,z)=>(suelo(p.x+x,p.z+z)-suelo(p.x-x,p.z-z))/.24;
      casco.rotation.set(-Math.atan(pendiente(0,.12)),anguloPie(s)-s*.21,Math.atan(pendiente(.12,0)),'ZXY');
      const talon=v(0,.218,0).applyQuaternion(casco.quaternion).add(p);
      const corvejon=talon.clone().add(v(-s*.045,.422-.08*Math.abs(dx),.205+.08*s*dx));
      muslo.position.set(s*.258,-.02,0).applyQuaternion(cad.quaternion).add(cad.position);
      resolver(muslo,rodilla,corvejon,v(.49*s,0,-1),.719,.605);
      const q=muslo.quaternion.clone().multiply(rodilla.quaternion);
      tobillo.quaternion.copy(q.invert()).multiply(new Quaternion().setFromUnitVectors(abajo,talon.sub(corvejon).normalize()));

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
