import * as THREE from 'three';

// Las secciones se dibujan sobre el perfil de la lámina: s va de nariz a cola,
// v de orejas a suelo y x es la distancia al plano de simetría del animal.
const METRO_POR_PIXEL = .0029;
const SUELO = 437;
const VUELTA = Math.PI * 2;
const punto = (x, s, v) => new THREE.Vector3(x, SUELO-v, s-741).multiplyScalar(METRO_POR_PIXEL);
const {clamp, lerp, smoothstep} = THREE.MathUtils;

function materialDePelaje(textura) {
  const material = new THREE.MeshStandardMaterial({
    map:textura, color:textura ? 0xffffff : 0x302e38, roughness:.94,
  });
  if (!textura) return material;
  // Una segunda proyección recupera el dibujo frontal de la cara, el pecho y
  // las orejas. La mezcla sigue a la piel al mover la cabeza o abrir la boca.
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 atlasAxial; varying vec3 vAtlasAxial;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvAtlasAxial = atlasAxial;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAtlasAxial;')
      .replace('#include <map_fragment>', `
        vec3 perfil = texture2D(map, vMapUv).rgb;
        vec3 axial = texture2D(map, vAtlasAxial.xy).rgb;
        // El papel claro en los bordes del dibujo toma el tono del pelo adyacente.
        vec3 borde = vec3(0.020, 0.018, 0.024);
        perfil = mix(perfil, borde, smoothstep(0.22, 0.40, min(perfil.g, perfil.b)) * smoothstep(0.26, 0.50, perfil.r));
        axial = mix(axial, borde, smoothstep(0.22, 0.40, min(axial.g, axial.b)) * smoothstep(0.26, 0.50, axial.r));
        diffuseColor.rgb *= mix(perfil, axial, vAtlasAxial.z);
      `);
  };
  return material;
}

export function crearModelo({textura=null}={}) {
  const grupo = new THREE.Group();
  grupo.name = 'Lobo espíritu negro';
  const huesos = [], origenes = [];
  function hueso(nombre, padre, x, s, v) {
    const b = new THREE.Bone(), origen = punto(x,s,v);
    b.name = nombre;
    b.position.copy(origen);
    if (padre) {
      b.position.sub(origenes[padre.userData.indice]);
      padre.add(b);
    }
    b.userData.indice = huesos.length;
    huesos.push(b);
    origenes.push(origen);
    return b;
  }
  function hito(nombre, padre, x, s, v) {
    const nodo = new THREE.Object3D();
    nodo.name = nombre;
    nodo.position.copy(punto(x,s,v)).sub(origenes[padre.userData.indice]);
    padre.add(nodo);
  }
  const tronco = hueso('Tronco',null,0,741,208);
  const cuello = hueso('Cuello',tronco,0,628,195);
  const cabeza = hueso('Cabeza',cuello,0,555,107);
  const quijada = hueso('Mandíbula',cabeza,0,513,116);
  const cola = hueso('Raíz de la cola',tronco,0,927,167);
  const penacho = hueso('Penacho',cola,0,1008,262);
  hito('Nariz',cabeza,0,454,120);
  hito('Mentón',quijada,0,467,130);
  hito('Colmillo superior',cabeza,11,482,135);
  hito('Colmillo inferior',quijada,0,474,126);
  hito('Punta de la cola',penacho,0,1041,403);

  const vertices = [], uvs = [], axiales = [], indices = [], articulaciones = [], pesos = [];
  const fijo = b => [b,b,0];
  const transicion = (a,b,t) => [a,b,clamp(t,0,1)];
  const perfil = () => [241,86,0];
  const frente = (x,s,v) => [241+x,v,1];
  const colorPlano = (u,v) => () => [u,v,1];
  const cara = (x,s,v,coseno) => [241+x,v,
    Math.max(1-smoothstep(Math.abs(coseno),.36,.86), 1-smoothstep(s,469,505))];
  const dorsal = (x,s,v,coseno,seno) => {
    const sobreLomo = s<630 ? lerp(963,803,(s-454)/176) : lerp(803,596,(s-630)/300);
    return [241+.76*x,sobreLomo,seno<0 ? 1-smoothstep(Math.abs(coseno),.32,.75) : 0];
  };
  const gorguera = (x,s,v,coseno,seno) => [241+x,v,
    seno>0 ? (1-smoothstep(Math.abs(coseno),.35,.89)) : 0];

  // Una fila guarda estación, límites del perfil, semiancho y centro lateral.
  // Los anillos comparten vértices para que la luz cruce las costuras del atlas.
  function superficie(vertical, filas, piel, axial=perfil, segmentos=24) {
    const base = vertices.length/3;
    for (const [estacion,desde,hasta,radio,centro=0] of filas) {
      const mitad = (desde+hasta)/2, amplitud = (hasta-desde)/2;
      const [a,b,influencia] = typeof piel==='function' ? piel(estacion) : fijo(piel);
      for (let i=0; i<segmentos; i++) {
        const angulo = VUELTA*i/segmentos, coseno = Math.cos(angulo), seno = Math.sin(angulo);
        const x = centro+radio*coseno;
        const s = vertical ? mitad-amplitud*seno : estacion;
        const v = vertical ? estacion : mitad+amplitud*seno;
        vertices.push(x*METRO_POR_PIXEL,(SUELO-v)*METRO_POR_PIXEL,(s-741)*METRO_POR_PIXEL);
        // Mantener el filtrado dentro del trazo de tinta del perfil.
        const uPerfil = vertical ? lerp(s,mitad,.055) : s;
        const vPerfil = vertical ? v : lerp(v,mitad,.055);
        uvs.push((uPerfil+.5)/1536,1-(vPerfil+.5)/1024);
        const [u2,v2,mezcla] = axial(x,s,v,coseno,seno);
        axiales.push((u2+.5)/1536,1-(v2+.5)/1024,mezcla);
        articulaciones.push(a.userData.indice,b.userData.indice,0,0);
        pesos.push(1-influencia,influencia,0,0);
      }
    }
    for (let j=0; j<filas.length-1; j++) {
      for (let i=0; i<segmentos; i++) {
        const a = base+j*segmentos+i, b = base+j*segmentos+(i+1)%segmentos;
        indices.push(a,a+segmentos,b,b,a+segmentos,b+segmentos);
      }
    }
    const fin = base+(filas.length-1)*segmentos;
    for (let i=1; i<segmentos-1; i++) indices.push(base,base+i,base+i+1,fin,fin+i+1,fin+i);
  }
  const lomo = (filas,piel,axial,n) => superficie(false,filas,piel,axial,n);
  const vertical = (filas,piel,axial,n) => superficie(true,filas,piel,axial,n);

  // Tórax profundo, vientre recogido y grupa alta del perfil.
  lomo([[560,172,220,16],[581,137,259,41],[613,114,282,58],[653,120,290,67],
    [696,138,282,58],[743,148,270,49],[785,147,252,41],[821,142,243,44],
    [859,136,252,50],[890,138,264,56],[916,146,258,50],[942,161,237,37],
    [953,181,213,16]].map(([s,arriba,abajo,r])=>[s,arriba,abajo,r*1.18]),tronco,dorsal);
  vertical([[83,523,570,30],[102,519,605,48],[128,515,638,57],[157,520,668,63],
    [183,525,678,66],[205,535,673,58],[227,548,653,50],[249,560,637,33],
    [272,579,623,16],[285,592,608,4]],
  v=>transicion(cuello,tronco,smoothstep(v,133,252)),gorguera);
  lomo([[454,117,123,5],[461,113,127,10],[474,107,128,14],[488,98,125,18],
    [503,83,124,25],[515,64,126,35],[530,48,133,45],[549,41,140,49],
    [567,48,145,47],[583,65,139,39],[594,88,128,27]],cabeza,cara,32);
  lomo([[464,125,128,6],[473,125,134,12],[488,122,135,16],[505,120,132,19],
    [521,114,133,23],[530,117,128,15]],quijada,cara);
  // Paladar oscuro y dos colmillos cortos que asoman al abrir el hocico.
  lomo([[466,124,126,7],[480,123,128,12],[514,118,126,17]],cabeza,colorPlano(242,119));
  for (const lado of [-1,1]) {
    vertical([[125,478,484,2.3,12*lado],[129,479,484,1.9,12*lado],
      [135,482,483,.4,11*lado]],cabeza,colorPlano(1017,289),10);
  }

  const orejas = [];
  for (const lado of [-1,1]) {
    const nombre = lado===1 ? 'D' : 'I';
    const oreja = hueso('Oreja '+nombre,cabeza,30*lado,548,58);
    orejas.push(oreja);
    vertical([[11,538,540,1.2,33*lado],[19,536,545,4,33*lado],[32,535,552,8,32*lado],
      [48,532,562,12,30*lado],[61,532,567,15,28*lado],[69,537,565,12,27*lado]],
    oreja,(x,s,v,c,seno)=>seno>=0 ? frente(x,s,v) : [1296+x,v,1]);
    // Mechones sólidos: punta desplazada hacia atrás, raíz enterrada en la crin.
    const mecha = (filas,piel,uv=gorguera) =>
      vertical(filas.map(([v,s1,s2,r,x])=>[v,s1,s2,r,x*lado]),piel,uv,16);
    mecha([[75,547,563,5,36],[87,537,582,10,40],[103,546,604,10,48],
      [122,571,607,6,55],[143,604,610,1,61]],cabeza);
    mecha([[94,541,564,6,38],[113,534,582,12,43],[137,534,590,13,49],
      [160,541,575,8,55],[183,556,562,1,58]],cuello);
    mecha([[135,563,592,8,44],[156,549,603,12,50],[179,544,593,11,55],
      [205,546,574,6,57],[224,552,556,1,59]],cuello);
    mecha([[169,575,602,8,43],[196,566,611,10,50],[218,567,599,8,52],
      [242,572,583,3,53],[252,577,580,1,53]],cuello);
  }
  // La cresta escalonada dibuja el borde superior del cuello visto de perfil.
  for (const [s,v,largo] of [[558,50,62],[578,64,69],[599,82,68],[626,101,82],[652,119,85]]) {
    lomo([[s,v+4,v+27,21],[s+16,v-1,v+22,22],[s+38,v+4,v+18,15],
      [s+largo,v+8,v+10,1.2]],cuello,perfil,16);
  }

  vertical([[146,904,926,17],[160,902,951,31],[183,923,980,39],[208,940,1008,42],
    [235,951,1028,43],[261,962,1044,42],[285,974,1056,41],[307,985,1063,39],
    [332,994,1066,35],[357,1005,1064,29],[377,1017,1058,21],
    [393,1030,1051,11],[405,1039,1043,2]],
  v=>transicion(cola,penacho,smoothstep(v,232,293)),(x,s,v,c,seno)=>{
    const vDorso = v+31*Math.sin(Math.PI*clamp((v-146)/310,0,1));
    return [1295+x,vDorso,seno<0 ? 1-smoothstep(Math.abs(c),.28,.83) : 0];
  });

  const patas = [];
  for (const trasera of [false,true]) for (const lado of [-1,1]) {
    const nombre = (trasera?'trasera ':'delantera ')+(lado===1?'D':'I');
    const x = lado*(trasera?46:51);
    const centros = trasera ? [[889,196],[865,272],[964,349],[973,402]]
                            : [[618,195],[642,279],[622,398]];
    let padre = tronco;
    const cadena = centros.map(([s,v],i)=>{
      padre = hueso(['Inserción ','Flexión ','Apoyo ','Pie '][i]+nombre,padre,x,s,v);
      return padre;
    });
    const filas = trasera ?
      [[159,860,910,20],[179,841,929,29],[204,831,946,32],[234,831,943,31],
        [260,837,918,26],[279,846,910,23],[301,865,924,20],[325,899,950,15],
        [345,929,972,12],[358,946,975,11],[380,951,978,10],[403,951,981,11],
        [417,947,983,14]] :
      [[159,603,646,19],[178,590,660,28],[203,589,665,30],[228,595,661,28],
        [252,603,657,23],[276,611,654,18],[302,615,649,14],[333,614,644,12],
        [366,611,639,10],[395,608,635,11],[414,603,637,14]];
    const piel = v => {
      if (v<209) return transicion(tronco,cadena[0],lerp(.18,1,smoothstep(v,158,209)));
      for (let i=1;i<cadena.length;i++) {
        const union = centros[i][1];
        if (v<union+16) return transicion(cadena[i-1],cadena[i],smoothstep(v,union-16,union+16));
      }
      return fijo(cadena.at(-1));
    };
    // Aumentar la masa del muslo, el hombro y la caña sin alargar los huesos.
    vertical(filas.map(([v,desde,hasta,r])=>{
      const extra=(hasta-desde)*.11;
      return [v,desde-extra,hasta+extra,r*1.52,x];
    }),piel);
    const pie = cadena.at(-1), tobillo = centros.at(-1)[0];
    vertical([[400,tobillo-11,tobillo+12,11,x],[411,tobillo-18,tobillo+13,15,x],
      [423,tobillo-26,tobillo+11,17,x],[432,tobillo-28,tobillo+9,17,x],
      [435,tobillo-26,tobillo+6,15,x]].map(([v,a,b,r,c])=>[v,a-4,b+2,r*1.36,c]),pie);
    for (const dedo of [-1,0,1]) {
      const cx=x+dedo*12.5, avance=2*Math.abs(dedo);
      vertical([[418,tobillo-20+avance,tobillo-10,5,cx],
        [426,tobillo-31+avance,tobillo-12,6,cx],[433,tobillo-34+avance,tobillo-13,6,cx],
        [437,tobillo-31+avance,tobillo-15,4.6,cx]].map(([v,a,b,r,c])=>[v,a-4,b,r*1.30,c]),pie,perfil,12);
      if(!trasera)hito((lado===1?'Garra ':'Garra I ')+dedo,pie,cx,tobillo-38+avance,432);
    }
    hito('Huella '+nombre,pie,x,tobillo-22,437);
    const [[s0,v0],[s1,v1],[s2,v2]] = centros;
    patas.push({cadena,trasera,lado,xInicial:cadena[0].position.x,zInicial:cadena[0].position.z,ds:s2-s0,dv:v2-v0,
      l1:Math.hypot(s1-s0,v1-v0),l2:Math.hypot(s2-s1,v2-v1),
      a1:Math.atan2(s1-s0,v1-v0),a2:Math.atan2(s2-s1,v2-v1)});
  }

  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometria.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometria.setAttribute('atlasAxial',new THREE.Float32BufferAttribute(axiales,3));
  geometria.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(articulaciones,4));
  geometria.setAttribute('skinWeight',new THREE.Float32BufferAttribute(pesos,4));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  const material = materialDePelaje(textura);
  const malla = new THREE.SkinnedMesh(geometria,material);
  malla.name = 'Pelaje';
  malla.castShadow = malla.receiveShadow = true;
  grupo.add(malla);
  malla.add(tronco);
  const esqueleto = new THREE.Skeleton(huesos);
  malla.bind(esqueleto);
  malla.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,.62,0),1.38);

  function flexionar(pata,z,y,apertura=0,giroApoyo=0) {
    const distancia = Math.hypot(z,y);
    const d = clamp(distancia,Math.abs(pata.l1-pata.l2)+.001,pata.l1+pata.l2-.001);
    const direccion = Math.atan2(z,y);
    const desfase = Math.acos(clamp((pata.l1**2+d*d-pata.l2**2)/(2*pata.l1*d),-1,1));
    const superior = direccion+(pata.trasera?-desfase:desfase);
    const inferior = Math.atan2(d*Math.sin(direccion)-pata.l1*Math.sin(superior),
      d*Math.cos(direccion)-pata.l1*Math.cos(superior));
    const [raiz,bisagra,apoyo,pie] = pata.cadena;
    raiz.rotation.set(pata.a1-superior,0,apertura,'ZXY');
    bisagra.rotation.x = pata.a2-inferior-raiz.rotation.x;
    apoyo.rotation.x = giroApoyo-raiz.rotation.x-bisagra.rotation.x;
    if (pie) pie.rotation.x = -giroApoyo;
  }

  const ejeX=new THREE.Vector3(1,0,0), contragiro=new THREE.Quaternion();
  function posar(accion,fase,{mezcla=accion==='trote'||accion==='galope'?1:0,impulso=1,
    longitud=accion==='galope'?2.3:lerp(.90,1.32,mezcla),acecho=accion==='acecho'?1:accion==='caminata'?.55:0,ladoAtaque=1}={}) {
    const galope=accion==='galope';
    const t = fase*VUELTA, mueve = galope||accion==='trote'||accion==='caminata'||accion==='acecho';
    const muerde = accion==='mordida', rasga = accion==='arañazo', carga = accion==='dash';
    const echado = accion==='echado';
    const pulso = (a,b,c) => smoothstep(fase,a,b)*(1-smoothstep(fase,b,c));
    const recoge = muerde ? pulso(0,.25,.54) : 0;
    const lanza = muerde ? pulso(.29,.55,1) : 0;
    const abre = muerde ? pulso(.07,.34,.62) : 0;
    const alzaGarra = rasga ? pulso(0,.30,.54) : 0, barre = rasga ? pulso(.30,.54,.92) : 0;
    const sigueGarra = rasga ? pulso(.54,.70,1) : 0;
    const agacha = carga ? pulso(0,.25,.48) : 0, salta = carga ? pulso(.25,.51,.80) : 0;
    const aterriza = carga ? pulso(.55,.75,1) : 0;
    const descanso = accion==='reposo'||echado ? Math.sin(t) : 0;
    const paso = mueve ? impulso : 0;
    const erguido=rasga?smoothstep(fase,.015,.29)*(1-smoothstep(fase,.36,.62)):0;
    const vuelo=muerde?pulso(.22,.49,.83):0;
    const inclinacion=.94*erguido+vuelo*.14+(galope?.19*paso*Math.sin(t):0);
    const baja = galope ? paso*(8+24*Math.cos(2*t-2.1)) : echado ? 145-1.5*descanso : 26*acecho+paso*(lerp(7,18,mezcla)+lerp(2,5,mezcla)*Math.cos(2*t))
      +6*recoge+3*lanza+12*alzaGarra+8*barre+32*agacha-11*salta+17*aterriza;
    const avanza = 13*recoge-23*lanza+8*alzaGarra-16*barre+12*agacha-27*salta;
    tronco.position.copy(origenes[0]);
    tronco.position.x += METRO_POR_PIXEL*(paso*lerp(2,4,mezcla)*Math.sin(t)-ladoAtaque*(12*alzaGarra+6*barre));
    tronco.position.y -= baja*METRO_POR_PIXEL;
    tronco.position.z += avanza*METRO_POR_PIXEL;
    tronco.rotation.x=inclinacion;
    contragiro.setFromAxisAngle(ejeX,-inclinacion);
    // Girar alrededor de las caderas conserva el apoyo trasero al erguirse.
    const cadera=patas[2].cadena[0].position;
    const seno=Math.sin(inclinacion), coseno=Math.cos(inclinacion);
    tronco.position.y+=cadera.y*(1-coseno)+patas[2].zInicial*seno+.25*vuelo;
    tronco.position.z+=patas[2].zInicial*(1-coseno)-cadera.y*seno-.29*lanza;
    cuello.rotation.set((echado?-.76:0)-.28*acecho+.025*descanso+paso*.025*Math.cos(2*t)+.12*recoge-.25*lanza-.27*salta,
      ladoAtaque*(.13*alzaGarra-.19*barre),0);
    cabeza.rotation.set(echado?.27:-.4*cuello.rotation.x+.09*recoge-.64*erguido-.45*vuelo,.035*descanso+ladoAtaque*(.10*alzaGarra-.14*barre),0);
    quijada.rotation.x = -.62*abre;
    orejas.forEach((b,i)=>{b.rotation.x=.022*Math.sin(t+i)+.29*recoge+.35*salta+(echado?.14:0);});
    cola.rotation.set((echado?-.68:0)+(echado?.006:.04)*Math.sin(t)+.10*lanza-.30*salta-.18*agacha,
      (echado?-.95:0)+(echado?.018:lerp(.12,.045,acecho))*Math.sin(t),0,'YXZ');
    penacho.rotation.set(echado?-.13:0,(echado?-1.2:0)+(echado?.025:lerp(.12,.05,acecho))*Math.sin(t-.48),0,'YXZ');
    for (const pata of patas) {
      // En el paso avanza primero la trasera de cada lado. Al acelerar se
      // sincroniza con la delantera contraria. Durante el apoyo, la huella
      // retrocede la misma distancia que avanza el animal por el escenario.
      const desfase=galope?(pata.trasera?0:.50)+(pata.lado<0?.045:0):
        (pata.lado<0?.5:0)+(pata.trasera?0:lerp(.76,.5,mezcla));
      const p = (fase+desfase)%1;
      const apoyo = galope?.32:lerp(.76,.5,mezcla);
      const u = clamp((p-apoyo)/(1-apoyo),0,1);
      const trazo = p<apoyo ? p/apoyo-.5 :
        .5-smoothstep(u,0,1)+(1-apoyo)/apoyo*u*(1-u)*(1-2*u);
      const eleva = Math.sin(Math.PI*u)**2;
      const avancePie = paso*longitud*apoyo*trazo;
      // La escápula acompaña la zancada larga antes de que se estire la rodilla.
      const avanceRaiz = avancePie*(pata.trasera?.32:.22);
      pata.cadena[0].position.x = pata.xInicial-paso*(1-eleva)*tronco.position.x;
      pata.cadena[0].position.z = pata.zInicial+avanceRaiz;
      let z = pata.ds-avanza+(avancePie-avanceRaiz)/METRO_POR_PIXEL;
      let y = pata.dv-baja-paso*lerp(18,43,mezcla)*eleva;
      let apertura = 0, giro = 0;
      if(galope){
        const raiz=pata.cadena[0].position;
        const alturaRaiz=tronco.position.y-origenes[0].y+raiz.y*(coseno-1)-raiz.z*seno;
        const avanceReal=tronco.position.z+raiz.y*seno+raiz.z*coseno-pata.zInicial;
        y=pata.dv+alturaRaiz/METRO_POR_PIXEL-paso*lerp(62,103,mezcla)*eleva;
        z=pata.ds+(avancePie-avanceReal)/METRO_POR_PIXEL;
      } else if (echado) {
        z += pata.trasera ? -8 : -104;
        apertura = pata.lado*(pata.trasera?.39:.09);
        if (pata.trasera) {
          // Recoger el metatarso hacia delante deja el corvejón sobre cubierta.
          giro = 1.12;
          y += 53*(1-Math.cos(giro))-9*Math.sin(giro);
        }
      } else if (rasga && !pata.trasera && pata.lado===ladoAtaque) {
        z -= 112*alzaGarra+200*barre+97*sigueGarra;
        y -= 120*alzaGarra+53*barre+32*sigueGarra;
        apertura = ladoAtaque*(1.23*alzaGarra-.40*barre-.90*sigueGarra);
        giro = -.24*alzaGarra+.22*barre;
      } else if(rasga && !pata.trasera){
        z-=72*erguido;
        y-=87*erguido;
      } else if(muerde){
        z+=(pata.trasera?71:-88)*vuelo;
        y-=(pata.trasera?62:47)*vuelo;
      } else if (carga) {
        z += (pata.trasera?72:-85)*salta;
        y -= (pata.trasera?51:43)*salta;
      }
      flexionar(pata,z,y,apertura,giro);
      if(galope || (rasga && pata.trasera))pata.cadena[0].quaternion.premultiply(contragiro);
    }
  }
  posar('reposo',0);
  return {grupo,posar,liberar(){esqueleto.dispose();geometria.dispose();material.dispose();}};
}
