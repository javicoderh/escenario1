import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const boneColor=0xcab7a6, jointColor=0xa39184, iron=0x534952, silver=0xafa1a4;
const leather=0x443038, cloth=0x572741, jewel=0x59d2a1;
const vector=p=>new THREE.Vector3(...p);

// Rigid skinning lets the entire troop share the geometry and the six-view
// painting while each warrior has its own animated skeleton.
export function createWarriorModels(renderer) {
  const atlas=renderer ? new THREE.TextureLoader().load(new URL('./assets/skeleton-warrior.jpg',import.meta.url).href) : null;
  if(atlas) {atlas.colorSpace=THREE.SRGBColorSpace; atlas.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());}
  const materials=[new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.18,side:THREE.DoubleSide}),
    new THREE.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.72,side:THREE.DoubleSide})];
  const parts=[[],[]], layout=[];
  function joint(name,parent,offset) {
    const origin=vector(offset);
    if(parent) origin.add(parent.origin);
    const spec={name,parent,offset,origin,index:layout.length};
    layout.push(spec);
    return spec;
  }
  function piece(joint,geometry,color,painted=false) {
    const shape=geometry.index?geometry.toNonIndexed():geometry;
    if(shape!==geometry) geometry.dispose();
    shape.translate(...joint.origin.toArray());
    const count=shape.attributes.position.count;
    const colors=new Float32Array(count*3), ids=new Uint16Array(count*4), weights=new Float32Array(count*4);
    const rgb=new THREE.Color(color);
    for(let i=0;i<count;i++) {rgb.toArray(colors,i*3); ids[4*i]=joint.index; weights[4*i]=1;}
    shape.setAttribute('color',new THREE.BufferAttribute(colors,3));
    shape.setAttribute('skinIndex',new THREE.BufferAttribute(ids,4));
    shape.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));
    parts[Number(painted)].push(shape);
  }
  function oval(j,p,scale,color) {
    piece(j,new THREE.SphereGeometry(1,12,9).scale(...scale).translate(...p),color);
  }
  function rod(j,a,b,r1,r2,color,sides=9) {
    const direction=vector(b).sub(vector(a));
    const g=new THREE.CylinderGeometry(r2,r1,direction.length(),sides);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(THREE.Object3D.DEFAULT_UP,direction.normalize()));
    piece(j,g.translate(...vector(a).lerp(vector(b),.5).toArray()),color);
  }
  function longBone(j,a,b,r) {
    const middle=vector(a).lerp(vector(b),.46);
    middle.z-=r*.3;
    rod(j,a,middle.toArray(),r*.82,r*.53,boneColor);
    rod(j,middle.toArray(),b,r*.53,r*.89,boneColor);
    for(const p of [a,b]) oval(j,p,[r*1.18,r*.85,r],boneColor);
  }
  function plate(j,points,texels,indices) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(texels.flatMap(([x,y])=>[x/1000,1-y/(2000/3)]),2));
    g.setIndex(indices); g.computeVertexNormals();
    piece(j,g,0xffffff,true);
  }
  const hips=joint('Pelvis',null,[0,.82,0]), chest=joint('Costillas',hips,[0,.15,0]);
  const head=joint('Cráneo',chest,[0,.42,0]);
  for(let i=0;i<10;i++) oval(hips,[0,.012+i*.042,-.03],[.033,.025,.037],boneColor);
  for(let i=0;i<4;i++) oval(chest,[0,.35+i*.029,-.003],[.032,.02,.03],boneColor);
  for(const side of [-1,1]) {
    oval(hips,[side*.078,.006,0],[.07,.048,.066],jointColor);
    rod(chest,[0,.30,.024],[side*.18,.32,0],.026,.032,boneColor);
    for(let i=0;i<6;i++) {
      const y=.29-i*.040, width=.119+.027*Math.sin(i*.75)-.006*i;
      const curve=new THREE.CatmullRomCurve3([[.012,y,-.055],[width*.69,y+.014,-.067],
        [width,y-.008,.004],[width*.78,y-.043,.077],[.017+i*.006,y-.048,.082]]
        .map(([x,h,z])=>new THREE.Vector3(side*x,h,z)));
      piece(chest,new THREE.TubeGeometry(curve,12,.009+(5-i)*.0006,6,false),boneColor);
    }
  }
  rod(chest,[0,.3,.073],[0,.085,.084],.025,.01,boneColor);
  rod(chest,[-.145,.35,.031],[.109,.018,.064],.029,.025,leather);
  piece(chest,new THREE.OctahedronGeometry(.041).scale(.85,1.3,.55).translate(.017,.27,.105),jewel);
  oval(chest,[0,.369,0],[.138,.059,.093],cloth);
  plate(chest,[[-.13,.394,.018],[-.087,.378,.081],[.005,.346,.106],[.10,.379,.069],[.135,.402,.016],
    [-.097,.33,.057],[-.014,.293,.092],[.069,.332,.068]],
    [[141,55],[152,67],[174,76],[193,68],[201,60],[148,72],[170,87],[188,75]],
    [0,1,5,1,2,6,1,6,5,2,3,7,2,7,6,3,4,7]);
  for(const side of [-1,1]) {
    plate(chest,[[0,.39,-.04],[side*.11,.40,-.035],[side*.22,.34,-.16],[side*.31,.24,-.24],[side*.19,.29,-.19]],
      [[165,74],[142,60],[108,58],[74,82],[111,69]],[0,1,2,0,2,4,2,3,4]);
  }
  // Continuous skull sections sample the front, cheek and occiput of the sheet.
  const skullRows=[[.247,.012,.019,10,337],[.235,.068,.067,14,340],[.207,.109,.094,22,346],
    [.162,.122,.105,36,357],[.126,.108,.1,45,365],[.092,.094,.091,53,370],
    [.063,.073,.085,61,377],[.031,.059,.066,68,381],[.02,.025,.041,71,383]];
  const skullPoints=[],skullUV=[],skullIndices=[];
  for(const back of [false,true]) {
    const base=skullPoints.length;
    skullRows.forEach(([y,rx,rz,frontY,backY],row)=>{
      for(let i=0;i<=24;i++) {
        const a=Math.PI*(i/24-.5), s=Math.sin(a), c=Math.cos(a);
        skullPoints.push([rx*s,y,(back?-1:1)*rz*c]);
        skullUV.push([(back?169:170)+(back?-1:1)*s*rx*184,back?backY:frontY]);
        if(row&&i) {const k=base+row*25+i;skullIndices.push(k-26,k-1,k,k-26,k,k-25);}
      }
    });
  }
  plate(head,skullPoints,skullUV,skullIndices);
  piece(head,new THREE.OctahedronGeometry(.018).scale(.64,1.4,.32).translate(0,.17,.105),jewel);
  oval(hips,[0,-.012,0],[.153,.049,.094],leather);
  plate(hips,[[-.07,0,.097],[.075,0,.095],[-.059,-.25,.11],[.068,-.24,.12],
    [-.046,-.32,.105],[.011,-.47,.126],[.042,-.31,.107]],
    [[146,159],[190,159],[150,206],[185,205],[151,219],[159,254],[178,220]],
    [0,1,3,0,3,2,2,3,6,2,6,4,4,6,5]);
  for(const [side,sign] of [['R',-1],['L',1]]) {
    const arm=joint('Brazo'+side,chest,[sign*.183,.308,0]);
    const elbow=joint('Codo'+side,arm,[sign*.087,-.212,.017]);
    const hand=joint('Mano'+side,elbow,[sign*.047,-.195,.073]);
    longBone(arm,[0,0,0],elbow.offset,.027);
    if(side==='R') {
      oval(arm,[0,.012,0],[.107,.085,.092],iron);
      plate(arm,[[-.102,.009,.011],[-.087,.055,.045],[-.026,.081,.062],[.041,.073,.049],
        [.087,.043,.035],[.092,-.002,.027],[.008,-.048,.060],[-.077,-.026,.039],[0,.018,.099]],
        [[106,80],[114,66],[126,56],[135,58],[142,66],[145,76],[129,89],[112,85],[127,72]],
        [0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);
      for(let i=0;i<5;i++) oval(arm,[.087*Math.cos(i*.8),.011,.084*Math.sin(i*.8)],[.009,.009,.009],silver);
    }
    longBone(elbow,[.012,0,0],[hand.offset[0]+.009,-.195,.069],.016);
    longBone(elbow,[-.013,0,0],[hand.offset[0]-.01,-.195,.065],.014);
    rod(elbow,[sign*.031,-.105,.043],hand.offset,.041,.033,iron);
    oval(hand,[0,0,0],[.03,.041,.027],boneColor);
    for(let i=0;i<4;i++) rod(hand,[(i-1.5)*.012,-.018,.014],[(i-1.5)*.012,-.052,.029],.005,.004,boneColor);
    const leg=joint('Muslo'+side,hips,[sign*.108,-.046,0]);
    const knee=joint('Rodilla'+side,leg,[sign*.105,-.334,.047]);
    const foot=joint('Pie'+side,knee,[sign*.056,-.345,-.047]);
    longBone(leg,[0,0,0],knee.offset,.039);
    longBone(knee,[0,0,0],foot.offset,.032);
    longBone(knee,[sign*.023,-.024,-.005],[foot.offset[0]+sign*.018,-.322,-.043],.013);
    rod(knee,[sign*.017,-.086,-.012],[sign*.052,-.305,-.041],.060,.034,iron);
    plate(knee,[[sign*.017-.048,-.104,.017],[sign*.017,-.092,.046],[sign*.017+.048,-.104,.017],
      [sign*.05-.027,-.282,-.017],[sign*.05,-.303,.002],[sign*.05+.027,-.282,-.017]],
      [[89,238],[99,245],[104,238],[77,278],[84,283],[88,276]],
      [0,1,4,0,4,3,1,2,5,1,5,4]);
    for(const t of [.32,.76]) {
      const p=vector(foot.offset).multiplyScalar(t);
      rod(knee,p.toArray(),p.add(new THREE.Vector3(0,-.017,0)).toArray(),.060-.033*t,.059-.033*t,silver);
    }
    for(let i=0;i<5;i++) {
      longBone(foot,[0,.006,0],[(i-2)*.015,-.057,.083],.012);
      rod(foot,[(i-2)*.015,-.057,.083],[(i-2)*.018,-.066,.143-Math.abs(i-1)*.009],.010,.006,boneColor);
    }
    if(side==='R') {
      const sword=joint('Espada',hand,[0,-.012,.012]);
      rod(sword,[0,.071,0],[0,-.083,0],.016,.017,leather);
      rod(sword,[-.071,-.08,0],[.071,-.08,0],.015,.013,silver);
      // Four bevels converge along the raised centre of the blade.
      for(const z of [-.013,.013]) for(const x of [-.04,.04]) {
        const vertices=[[0,-.08,z],[x,-.083,0],[x*.75,-.443,0],[0,-.55,0],[0,-.443,z]];
        plate(sword,vertices,[[67,190],[63,189],[29,258],[25,267],[33,256]],[0,1,2,0,2,4,4,2,3]);
      }
    } else {
      const shield=joint('Escudo',hand,[0,.035,.052]);
      oval(shield,[0,0,0],[.169,.235,.044],iron);
      const points=[[0,0,.058]], texels=[[247,148]], triangles=[];
      for(let i=0;i<=32;i++) {
        const a=i*Math.PI/16;
        points.push([.164*Math.cos(a),.227*Math.sin(a),.018]);
        texels.push([247+26*Math.cos(a),148-43*Math.sin(a)]);
        if(i) triangles.push(0,i,i+1);
      }
      plate(shield,points,texels,triangles);
    }
  }
  const batches=parts.map(batch=>mergeGeometries(batch));
  const geometry=mergeGeometries(batches,true);
  [...parts.flat(),...batches].forEach(g=>g.dispose());
  return {
    spawn() {
      const bones=[],rig={};
      for(const spec of layout) {
        const b=new THREE.Bone(); b.position.fromArray(spec.offset); b.name=spec.name;
        if(spec.parent) bones[spec.parent.index].add(b);
        bones.push(b); rig[spec.name]=b;
      }
      const mesh=new THREE.SkinnedMesh(geometry,materials);
      mesh.name='Guerrero esquelético'; mesh.add(bones[0]); mesh.bind(new THREE.Skeleton(bones));
      mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.85,0),1.35);
      // Shoulder pitch, chest turn and wrist roll at preparation, contact and follow-through.
      const cuts=[
        [[.68,-.65,-.28],[-.13,-.04,.03],[-1.56,.66,.46]],
        [[-1.87,-.48,.36],[-.14,0,.03],[.72,.46,-.28]],
        [[-.22,-1.16,-.74],[-.14,0,-.24],[-.27,1.12,.58]]
      ];
      const bladePoint=new THREE.Vector3();
      function impactPoint() {
        return rig.Espada.localToWorld(bladePoint.set(0,-.48,0));
      }
      function pose(time,stride,swing,rising,guard=0,style=0) {
        const step=Math.sin(time*8.3)*stride;
        const keys=cuts[style];
        const times=[0,.34,.56,.72,1];
        const segment=swing<.34?0:swing<.56?1:swing<.72?2:3;
        const blend=THREE.MathUtils.smoothstep(swing,times[segment],times[segment+1]);
        const component=i=>THREE.MathUtils.lerp(keys[segment-1]?.[i]??0,keys[segment]?.[i]??0,blend);
        rig.Pelvis.position.y=.82+.024*Math.abs(step)-.70*rising;
        rig.Pelvis.position.y-=.075*guard;
        rig.Pelvis.rotation.y=.07*step-.22*guard;
        rig.Costillas.rotation.set(.09+.20*rising+.12*guard,.17+component(1),.025*step);
        rig['Cráneo'].rotation.y=-rig.Costillas.rotation.y*.56;
        rig.BrazoR.rotation.set(-.23+.6*step-.49*guard+component(0),-.12,-.13-.12*guard);
        rig.CodoR.rotation.x=-.24-.44*guard;
        rig.ManoR.rotation.z=-.38+.32*guard+component(2);
        rig.BrazoL.rotation.set(-.43-.40*step-.46*guard,.18-.38*guard,.12);
        rig.CodoL.rotation.x=-.6+.14*step-.25*guard;
        rig.Escudo.rotation.x=.98+.64*guard;
        for(const [side,sign] of [['L',1],['R',-1]]) {
          rig['Muslo'+side].rotation.x=sign*.52*step-.13-(.38+sign*.3)*guard;
          rig['Rodilla'+side].rotation.x=.16+.45*Math.max(0,-sign*step)+.66*guard;
          rig['Pie'+side].rotation.x=-.1-.22*sign*step-(.28-sign*.3)*guard;
        }
        mesh.scale.setScalar(1-.23*rising);
      }
      return {mesh,pose,impactPoint,dispose(){mesh.removeFromParent();mesh.skeleton.dispose();}};
    },
    dispose(){geometry.dispose();materials.forEach(m=>m.dispose());atlas?.dispose();},
  };
}
