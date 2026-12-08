import * as THREE from 'three';
import { necromancerUV } from './necromancer-atlas.js';
import { createVeilWings } from './necromancer-wings.js';
import { tessellateRelief } from './elf-relief.js';
import contours from './assets/elf-contours.json' with { type: 'json' };

// Authoring space is the front elevation of the supplied turnaround. Z is
// depth in the same units. The soles are at world Y=0 and forward is -Z.
const SCALE = .0042;
const point = (x, y, z) => new THREE.Vector3((256-x)*SCALE, (440-y)*SCALE, z*SCALE);
const mix = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;

export function createElfMesh(texture, necromancer = false) {
  let chart = 'torso';
  const positions = [], uv = [], profileUV = [], indices = [], joints = [], weights = [];
  const bones = [], origins = [], rig = {};

  function bone(name, parent, x, y, z) {
    const joint = new THREE.Bone(), origin = point(x,y,z);
    joint.name = name;
    joint.position.copy(origin);
    if (parent) {
      joint.position.sub(origins[parent.userData.index]);
      parent.add(joint);
    }
    joint.userData.index = bones.length;
    bones.push(joint);
    origins.push(origin);
    rig[name] = joint;
    return joint;
  }

  function vertex(x,y,z,u,v,a,b=a,blend=0) {
    positions.push((256-x)*SCALE,(440-y)*SCALE,z*SCALE);
    uv.push((u+.5)/1536,1-(v+.5)/447);
    profileUV.push((u+.5)/1536,1-(v+.5)/447,0);
    joints.push(a.userData.index,b.userData.index,0,0);
    weights.push(1-blend,blend,0,0);
  }
  function quad(a,b,c,d) { indices.push(a,b,d,b,c,d); }
  const rigid = joint => () => [joint];
  // Rows describe horizontal cross sections as [height, centre X, X radius,
  // depth radius, centre Z, optional girth multiplier]. The original radii
  // locate the paint on the atlas, even where we add muscle to the silhouette.
  // Independent front/back UV charts avoid stretching
  // one face of the drawing around the back of a limb.
  function loft(rows, skin, paint, shapeDepth, profile) {
    const segments = 20;
    for (const back of [false,true]) {
      const start = positions.length/3;
      for (const [rowIndex,[y,cx,rx,rz,cz=0,girth=1]] of rows.entries()) {
        for (let i=0;i<=segments;i++) {
          const angle = Math.PI*(i/segments-.5);
          const s = Math.sin(angle), c = Math.cos(angle);
          const x = cx+rx*s, z = cz+(back?1:-1)*rz*c + (shapeDepth?.(s,c,y,back) || 0);
          const [u,v] = paint(x,y,back,s,c,z);
          vertex(cx+(x-cx)*girth,y,cz+(z-cz)*girth,u,v,...skin(y,x,z));
          if (necromancer) {
            const mapped=necromancerUV(chart,y,s,back);
            uv.splice(uv.length-2,2,...mapped);
          } else if(profile) {
            const [left,right]=profile(rowIndex,y);
            const k=profileUV.length-3;
            profileUV[k]=(mix(left,right,(1+(back?c:-c))*.5)+.5)/1536;
            profileUV[k+1]=1-(y+.5)/447;
            profileUV[k+2]=smooth(Math.abs(s),.62,.99);
          }
          if (rowIndex && i) {
            const k=start+rowIndex*(segments+1)+i, prev=k-segments-1;
            if (back) quad(prev-1,prev,k,k-1);
            else quad(prev,prev-1,k-1,k);
          }
        }
      }
    }
  }
  const front = (x,y) => [x,y];
  // In the rear elevation the handed equipment swaps sides.
  const rear = (x,y,back) => [back?1265-(x-256)*.97:x,y];
  const hips=bone('Hips',null,256,194,0);
  const spine=bone('Spine',hips,256,157,0);
  const chest=bone('Chest',spine,256,126,0);
  const head=bone('Head',chest,256,84,0);
  const torsoSkin = y => y<133 ? [chest,spine,smooth(y,118,133)] : [spine,hips,smooth(y,147,178)];
  const torsoPaint = (x,y,back) => {
    if (!back) return [x,y];
    // The braid has its own volume; pick unobscured cloth/skin beneath it.
    const dx=256-x;
    return [1265+(dx<0?-1:1)*(10+Math.abs(dx)*.63),y];
  };
  loft([[76,256,8,8],[80,256,9,9],[89,256,10,10],[93,256,24,13,0,1.04],[99,256,33,16,0,1.08],
    [105,256,34,19,0,1.09],[115,256,31,23,-2,1.06],[124,256,28,23,-2,1.04],[135,256,24,17,0,1.03],
    [146,256,21,15],[155,256,20,15,1],[165,256,23,17,1],[175,256,28,19,1],
    [185,256,33,21,1],[196,256,35,21,1],[204,256,32,18,1],[213,256,21,13],[216,256,1,2]],
    torsoSkin,torsoPaint);

  // Cranial vault, cheekbones, jaw and chin. A compact bridge protrudes
  // from the face; its painted eyes and lips come from the front elevation.
  chart='head';
  loft([[24,256,2,4,1],[28,256,12,13,1],[34,256,18,17,1],[42,256,20,19,1],
    [49,256,19.5,19,0],[53,256,18,18,0],[57,256,17.5,18.5,0],[61,256,17,18.5,0],
    [65,256,15.5,17,0],[69,256,13,16,-1],[73,256,9,12,-3],[76,256,4,7,-4],[77,256,.5,2,-4]],
    rigid(head),(x,y,back)=>[back?1265+(256-x)*.88:x,y],
    (s,c,y,back)=>back?0:-5*Math.exp(-s*s*35-(y-59)**2/30)*c,
    i=>[[706,713],[691,721],[686,725],[681,727],[683,730],[683,730],
      [679,729],[678,728],[683,726],[684,722],[686,716],[687,706],[687,704]][i]);

  // A rounded wedge, swept along the outline of a pointed ear. The same
  // construction gives the wing membrane its curved section and thin edge.
  function blade(rows, sample, skin, depth) {
    const lanes=12;
    for (const back of [false,true]) {
      const start=positions.length/3;
      rows.forEach(([x,top,bottom],row) => {
        for(let i=0;i<=lanes;i++) {
          const f=i/lanes, y=mix(top,bottom,f);
          const [px,z,thickness]=depth(x,y,f);
          const [u,v]=sample(x,y,back);
          vertex(px,y,z+(back?1:-1)*Math.sin(Math.PI*f)*thickness,u,v,...skin(x,y));
          if(necromancer) uv.splice(uv.length-2,2,...necromancerUV('ear',y,f*2-1,back));
          if(row && i) {
            const k=start+row*(lanes+1)+i,p=k-lanes-1;
            if(back) quad(p-1,k-1,k,p); else quad(p,k,k-1,p-1);
          }
        }
      });
    }
  }
  for(const sign of [-1,1]) {
    blade([[218,41.5,42],[224,44,47],[230,46,52],[237,48,58],[240,49,58]],
      (x,y)=>[x+.5,y],rigid(head),(x,y,f)=>[256+sign*(256-x),1+(238-x)*.28,2.5]);
    // Two face-framing locks stay in front of the ears.
    chart='lock';
    const strand=[[27,252,2,3,-9],[31,248,4,5,-12],[39,242,4,4,-14],
      [52,238,3,4,-13],[68,236,2.7,3,-12],[80,235,2.6,2.5,-13],[91,238,.5,.7,-16]];
    loft(strand.map(([y,x,w,d,z])=>[y,256+sign*(256-x),w,d,z]),rigid(head),
      (x,y)=>[256-Math.abs(x-256),y]);
  }
  const plait=bone('BraidBase',head,256,24,17);
  const plaitMid=bone('BraidMiddle',plait,256,81,28);
  const plaitEnd=bone('BraidEnd',plaitMid,256,137,27);
  const braidRows=[[9,3,15],[12,10,16],[20,14,17],[28,15,18],[36,13,19],[43,16,21],
    [53,16,23],[64,14,25],[72,13,26],[81,13,27],[92,11,28],[101,12,29],
    [111,9,30],[121,10,30],[133,8,31],[145,7,31],[155,6,31],[165,4,30],
    [173,5,30],[181,8,30],[189,5,29],[197,.7,28]];
  chart='hair';
  loft(braidRows.map(([y,r,z])=>[y,256,r,r*.83,z]),y=>y<104 ?
    [plait,plaitMid,smooth(y,66,97)] : [plaitMid,plaitEnd,smooth(y,124,150)],
    (x,y)=>[1265+(x-256)*.9,y]);

  for(const sign of [-1,1]) {
    const handBow=sign===1, side=handBow?'L':'R';
    const mirror = x => 256+sign*(x-256);
    const thigh=bone('Thigh'+side,hips,mirror(274),200,0);
    const shin=bone('Shin'+side,thigh,mirror(275),296,-2);
    const foot=bone('Foot'+side,shin,mirror(275),397,3);
    const legRows=[[191,273,14,15,0,1.04],[201,273,17,18,0,1.09],[216,274,17,17,0,1.14],
      [230,275,16,16,0,1.16],[251,275,14.7,15,0,1.13],[269,275,13.6,13.5,-1,1.07],
      [282,275,11,11,-2],[290,275,10.4,11.6,-3],[297,275,10.6,11.7,-3],
      [304,275,9.3,10,-1],[315,275,10.4,13,1,1.08],[324,275,13.2,15,2,1.13],
      [338,275,11.6,15.5,3,1.12],[355,275,8.2,12,4,1.05],[376,275,6.3,9.2,3],
      [385,275,6.2,8.2,3],[393,275,8.4,9.4,3],[400,275,6.6,8.2,4],
      [411,275,7.4,9.8,2],[419,275,8,13,-1],[427,276,10.5,19,-6],
      [435,276,12,21,-8],[439.5,276,11.7,20,-8],[440,276,.1,.5,-8]];
    chart='leg'+side;
    loft(legRows.map(([y,x,w,d,z,girth])=>[y,mirror(x),w,d,z,girth]),y=>{
      if (y<218) return [hips,thigh,smooth(y,190,210)];
      if (y<330) return [thigh,shin,smooth(y,282,307)];
      return [shin,foot,smooth(y,384,409)];
    },rear);
    const arm=bone('UpperArm'+side,chest,mirror(287),104,0);
    const elbow=bone('Forearm'+side,arm,handBow?301:206,155,1);
    const hand=bone('Hand'+side,elbow,handBow?331:179,handBow?179:206,handBow?-13:-4);
    const armRows=handBow?
      [[94,284,4,5,0,1.04],[99,286,9,10,0,1.14],[108,288,10,11,0,1.19],[122,291,8,9,0,1.21],
        [135,294,7.5,8,0,1.17],[149,299,7.5,7.5,1,1.04],[158,303,8,7,0,1.07],[164,310,10,8,-3,1.13],
        [171,318,9,7,-8,1.08],[177,327,8,6,-12],[181,335,8,6,-15],[185,341,7,7,-17],
        [190,341,5,6,-17],[192,340,3,4,-17]] :
      [[94,228,4,5,0,1.04],[99,225,9,10,0,1.14],[109,223,10,11,0,1.19],[122,219,8,9,0,1.21],
        [137,214,7.5,8,0,1.17],[150,208,7,7.5,1,1.04],[157,204,7,7,0,1.07],[166,198,8.3,8,-1,1.13],
        [177,193,7.8,7,-2,1.10],[190,186,6,5.7,-3,1.04],[201,180,5.7,5,-4],
        [208,178,5,4,-4],[219,174,6,4,-5],[228,171,5,3,-5],[237,168,3,2,-5],[244,165,.8,1,-5]];
    chart='arm'+side;
    loft(armRows,y=>{
      if(y<113)return [chest,arm,smooth(y,93,109)];
      if(y<170)return [arm,elbow,smooth(y,147,163)];
      return [elbow,hand,smooth(y,handBow?171:196,handBow?183:212)];
    },(x,y,back)=>[back?x+1011:x,y]);

    const cloth=bone('Skirt'+side,hips,mirror(286),193,3);
    // Open tabard: wraps the outside of the hip, with separate front and back hems.
    const fabric=[[185,279,8,19],[197,285,9,22],[213,289,9,23],[238,294,8,23],
      [263,298,8,22],[285,300,8,21],[300,302,8,18],[313,302,5,16],
      [330,301,4,12],[349,302,3.1,8],[365,304,.5,1]];
    chart='cloth';
    loft(fabric.map(([y,x,w,d])=>[y,mirror(x),w,d,3+(y-185)*.08]),
      y=>[hips,cloth,smooth(y,186,221)],rear,undefined,
      i=>[[682,708],[682,711],[684,715],[692,718],[700,721],[708,724],
        [713,727],[717,732],[720,738],[726,733],[727,729]][i]);
  }

  if (necromancer) {
    const hem=bone('Tabard',hips,256,193,-15);
    loft([[186,256,11,2.2,-17],[201,256,15,2,-21],[223,256,14,1.8,-22],
      [255,256,13,1.7,-25],[291,254,11,1.5,-28],[324,252,6,1,-31],[348,249,.4,.7,-32]],
      y=>[hips,hem,smooth(y,190,215)],front);
  } else {
    // Use the isolated profile of the bow. Its depth, bevels and string turn
    // on their own joint so the bow can move between the back and the hand.
    const grip=bone('Bow',chest,331,179,-13);
    const bowX=(x,y)=>x-275-Math.max(0,y-191)*.105;
    tessellateRelief(contours.bow,4,5,(x,y,back,edgeDistance)=>{
      const id=positions.length/3;
      const bevel=Math.min(3.8,edgeDistance*.82);
      vertex(bowX(x,y),y,-14+(back?1:-1)*bevel,x,y,grip);
      return id;
    },quad);
    const stringTop=bowX(663,23),stringBottom=bowX(636,401);
    const stringMiddle=mix(stringTop,stringBottom,(179-23)/(401-23));
    const nock=bone('BowNock',grip,stringMiddle,179,-14);
    loft([[23,stringTop,.7,.65,-14],[179,stringMiddle,.75,.65,-14],[401,stringBottom,.8,.7,-14]],
      y=>[y===179?nock:grip],()=>[383,45]);

    const quiver=bone('Quiver',hips,216,197,9);
    loft([[188,213,8,6,8],[198,215,12,9,10],[211,213,12,10,12],
      [244,211,9,8,14],[264,211,6,7,16],[269,210,3,4,16]],rigid(quiver),front);
    for(let i=0;i<5;i++) {
      const x=204+i*4.2,y=177-i*1.7;
      loft([[y,x,1,1,12+i],[y+4,x,2,1.6,12+i],[y+12,x+1,1.5,1,12+i],
        [201,x+3,1,1,12+i]],rigid(quiver),front);
    }
  }

  // Keep the painted atlas coordinates while enlarging the wings about their
  // shoulder sockets. The wrist and finger pivots follow the same transform.
  const wingStart=indices.length, wingScale=1.15, wingEdges=[];
  for(const sign of [-1,1]) {
    const side=sign===1?'R':'L';
    const wx=x=>256+sign*(237-256+(x-237)*wingScale);
    const wy=y=>101+(y-101)*wingScale, wz=z=>13+(z-13)*wingScale;
    const root=bone('WingArm'+side,chest,wx(237),wy(101),wz(13));
    const wrist=bone('WingWrist'+side,root,wx(169),wy(34),wz(17));
    const digits=bone('WingFingers'+side,wrist,wx(105),wy(109),wz(24));
    const edgePoint=(x,y,z)=>point(wx(x),wy(y),wz(z)).sub(origins[digits.userData.index]);
    root.rotation.order='YZX';
    if (necromancer) continue;
    wingEdges.push({joint:digits,outer:edgePoint(14,222,54),inner:edgePoint(37,190,51)});
    const wingSkin=(x,y)=>{
      if(x>176)return [root,wrist,1-smooth(x,177,225)];
      return [wrist,digits,smooth(Math.max((156-x)/87,(y-111)/156),.12,.98)];
    };
    // The two long fingers curve from the wrist to the painted scallops.
    // Raise their ridges and let the thinner leather billow between them.
    tessellateRelief(contours.wing,6,16,(x,y,back,edgeDistance)=>{
      const span=(235-x)/220;
      const outer=THREE.MathUtils.clamp((y-32)/265,0,1);
      const inner=THREE.MathUtils.clamp((y-32)/165,0,1);
      const outerX=mix(169,74,outer)-37*Math.sin(Math.PI*outer);
      const innerX=mix(169,146,inner)-18*Math.sin(Math.PI*inner);
      const rib=smooth(y,32,60)*Math.exp(-Math.min((x-outerX)**2,(x-innerX)**2)/48);
      const camber=5*(1-rib)*smooth(edgeDistance,0,26);
      const depth=15+span*23+(y-100)*.13+7*Math.sin(span*Math.PI)+camber;
      const thickness=Math.min(edgeDistance*.52,1.3+rib*3.6);
      const id=positions.length/3;
      vertex(wx(x),wy(y),wz(depth+(back?1:-1)*thickness),x,y,...wingSkin(x,y));
      return id;
    },sign===1?quad:(a,b,c,d)=>quad(d,c,b,a));
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('profileUV',new THREE.Float32BufferAttribute(profileUV,3));
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(joints,4));
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  geometry.setIndex(indices);
  geometry.addGroup(0,wingStart,0);
  geometry.addGroup(wingStart,indices.length-wingStart,1);
  geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({map:texture,roughness:.8,
    side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.22});
  if(texture && !necromancer)material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 profileUV; varying vec3 vProfile;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvProfile=profileUV;');
    shader.fragmentShader='varying vec3 vProfile;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'vec4 elfPaint=mix(texture2D(map,vMapUv),texture2D(map,vProfile.xy),vProfile.z); diffuseColor*=elfPaint;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=elfPaint.rgb;');
  };
  // Reuse the painted scales and veins as fine relief under the scene lights.
  const wingMaterial=new THREE.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.009,
    roughness:.66,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.22});
  const mesh=new THREE.SkinnedMesh(geometry,[material,wingMaterial]);
  mesh.name=necromancer?'Nigromante · elfa oscura':'Náyade · arquera alada';
  mesh.add(hips);
  mesh.bind(new THREE.Skeleton(bones));
  // Include the raised wingtips during the upstroke and bank.
  mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.08,0),1.8);
  if(necromancer) createVeilWings(mesh,rig,wingEdges);
  return {mesh,rig,wingEdges};
}
