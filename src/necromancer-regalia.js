import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ivory = 0xcdbba6, shadow = 0x241b30, silver = 0x9d889c, plum = 0x482143;
const vector = point => new THREE.Vector3(...point);

// A tapered sweep keeps the tip of each horn, rib and claw sharp.
function sweep(points, radii, sides = 9) {
  const curve = new THREE.CatmullRomCurve3(points.map(vector));
  const steps = (points.length-1)*5;
  const frames = curve.computeFrenetFrames(steps, false);
  const positions = [], indices = [];
  for (let i=0; i<=steps; i++) {
    const t = i/steps, k = Math.min(radii.length-2, Math.floor(t*(radii.length-1)));
    const radius = THREE.MathUtils.lerp(radii[k], radii[k+1], t*(radii.length-1)-k);
    const middle = curve.getPointAt(t);
    for (let j=0; j<sides; j++) {
      const angle = j*2*Math.PI/sides;
      positions.push(...middle.clone().addScaledVector(frames.normals[i], radius*Math.cos(angle))
        .addScaledVector(frames.binormals[i], radius*Math.sin(angle)).toArray());
      if (i) {
        const a = (i-1)*sides+j, b = (i-1)*sides+(j+1)%sides;
        indices.push(a,b,a+sides,b,b+sides,a+sides);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// All ornaments that move with one bone share a draw call per material.
function ornaments(parent, material) {
  const pieces = [];
  function piece(shape, color) {
    const geometry = shape.index ? shape.toNonIndexed() : shape;
    if (geometry !== shape) shape.dispose();
    geometry.deleteAttribute('uv');
    const rgb = new THREE.Color(color), count = geometry.attributes.position.count;
    const colors = new Float32Array(count*3);
    for (let i=0; i<count; i++) rgb.toArray(colors,i*3);
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    pieces.push(geometry);
  }
  return {
    line(points, radii, color) { piece(sweep(points,radii),color); },
    oval(position, scale, color) {
      piece(new THREE.SphereGeometry(1,16,12).scale(...scale).translate(...position),color);
    },
    finish() {
      const geometry = mergeGeometries(pieces);
      pieces.forEach(piece => piece.dispose());
      parent.add(new THREE.Mesh(geometry,material));
    },
  };
}

function skull(parts, x, y, z, size) {
  function oval(dx,dy,dz,rx,ry,rz,color) {
    parts.oval([x+dx*size,y+dy*size,z+dz*size],[rx*size,ry*size,rz*size],color);
  }
  oval(0,.10,0,.66,.65,.48,ivory);
  oval(0,-.28,-.14,.43,.37,.30,ivory);
  for (const side of [-1,1]) {
    oval(side*.29,.03,-.432,.209,.192,.068,shadow);
    oval(side*.30,.045,-.491,.056,.068,.019,0x67c7a1);
    oval(side*.49,-.17,-.29,.165,.10,.14,ivory);
    parts.line([[x+side*.08*size,y+.08*size,z-.45*size],
      [x+side*.27*size,y+.21*size,z-.47*size],
      [x+side*.53*size,y+.19*size,z-.31*size]], [.045*size,.07*size,.035*size],ivory);
    for (let i=0;i<3;i++) oval(side*(.064+i*.104),-.51,-.32,.042,.11-i*.015,.074,ivory);
  }
  oval(0,-.215,-.433,.094,.105,.033,shadow);
}

function addSplitMantle(rig, texture) {
  const material = new THREE.MeshStandardMaterial({
    map:texture, color:texture?0xffffff:0x542647, roughness:.84, side:THREE.DoubleSide,
  });
  for(const [side,sign] of [['L',-1],['R',1]]) {
    const positions=[], uv=[], indices=[];
    const rows=20, lanes=12;
    for(let row=0;row<=rows;row++) for(let lane=0;lane<=lanes;lane++) {
      const u=lane/lanes, t=row/rows;
      const hem=.66+.14*Math.sin(Math.PI*u)-.085*u;
      const sweep=t*t, fold=Math.sin(3*Math.PI*u+.55*t);
      positions.push(sign*(.005+.095*u+.19*sweep+.042*t*fold),
        .015-hem*t, -.022+.14*u+sweep*(.13+.23*u)+.031*t*fold);
      // Brocade from the lower left panel of the rear view, traced from
      // its belt down into the embellished, pointed hem.
      const x=THREE.MathUtils.lerp(166+20*u,152+41*u,t);
      const y=THREE.MathUtils.lerp(527+3*u,604+36*u,t);
      uv.push(x/1100,1-y/733.333333);
      if(row&&lane) {
        const k=row*(lanes+1)+lane;
        indices.push(k-lanes-2,k-1,k,k-lanes-2,k,k-lanes-1);
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const panel=new THREE.Mesh(geometry,material);
    panel.name='Faldón bordado '+side;
    rig['Skirt'+side].add(panel);
  }
}

export function createNecromancerRegalia(rig, texture) {
  addSplitMantle(rig, texture);
  const surface = new THREE.MeshStandardMaterial({vertexColors:true, roughness:.58, metalness:.22, side:THREE.DoubleSide});
  const wand = new THREE.Group();
  wand.name = 'Varita de ánimas';
  rig.HandL.add(wand);
  const staff = ornaments(wand,surface);
  staff.line([[0,-.14,0],[.012,.03,0],[-.013,.19,0],[0,.33,0]],[.008,.022,.017,.023],shadow);
  for (let i=0;i<8;i++) {
    const y = -.07+i*.033;
    staff.oval([0,y,0],[.022,.007,.022],i%3===0?ivory:silver);
  }
  skull(staff,0,.295,0,.058);
  for (const side of [-1,1]) {
    staff.line([[0,.28,0],[side*.058,.33,0],[side*.074,.405,.006],[side*.048,.465,0],[side*.017,.495,0]],
      [.022,.016,.012,.007,.0006],ivory);
  }
  staff.finish();
  const tip = new THREE.Object3D();
  tip.name = 'Foco de la varita';
  tip.position.y=.405;
  wand.add(tip);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.043),new THREE.MeshStandardMaterial({
    color:0x78efaf, emissive:0x42e5a0, emissiveIntensity:1.25, roughness:.18, metalness:.4,
  }));
  gem.scale.set(.72,1.5,.72);
  tip.add(gem);
  const sigil=new THREE.Mesh(new THREE.TorusGeometry(.057,.002,6,32),new THREE.MeshBasicMaterial({color:0x8ce7c7}));
  sigil.rotation.set(.6,.52,.2);
  tip.add(sigil);

  const shield = new THREE.Group();
  shield.name = 'Escudo de hueso';
  rig.HandR.add(shield);
  const guard = ornaments(shield,surface);
  guard.oval([0,.01,-.03],[.128,.204,.038],0x38263c);
  guard.line([[0,-.253,-.06],[0,-.09,-.077],[0,.08,-.084],[0,.222,-.055]],
    [.001,.023,.026,.013],ivory);
  for (const side of [-1,1]) {
    guard.line([[0,-.235,-.055],[side*.078,-.15,-.053],[side*.145,.035,-.042],[side*.13,.155,-.043],[side*.094,.245,-.038]],
      [.004,.011,.021,.013,.001],silver);
    for(let i=0;i<5;i++) {
      const y=.103-i*.059, width=.145-i*.017;
      guard.line([[0,y-.04,-.082],[side*width*.6,y-.025,-.079],[side*width,y+.017,-.051],[side*(width+.015),y+.081,-.036]],
        [.014,.018,.012,.001],ivory);
    }
  }
  skull(guard,0,.111,-.083,.086);
  guard.finish();

  const socket=new THREE.Group();
  socket.position.copy(rig.UpperArmR.position);
  rig.Chest.add(socket);
  const mantle = ornaments(socket,surface);
  skull(mantle,.015,.041,-.021,.13);
  for (let i=0;i<3;i++) {
    const z=-.04+i*.044;
    mantle.line([[.056,.067,z],[.102,.133,z],[.092,.212,z+.01],[.052,.255-i*.015,z+.026]],
      [.027,.023,.012,.0006],ivory);
  }
  mantle.finish();
  const brow=new THREE.Group();
  brow.position.y=.046;
  rig.Head.add(brow);
  const tiara = ornaments(brow,surface);
  tiara.line([[-.075,.12,-.05],[-.044,.137,-.075],[0,.119,-.084],[.044,.137,-.075],[.075,.12,-.05]],
    [.003,.006,.008,.006,.003],silver);
  tiara.oval([0,.122,-.086],[.012,.020,.006],0x53d097);
  tiara.finish();
  return {wand,shield,tip,gem};
}

export function createDarkSpirit() {
  const spirit=new THREE.Group();
  spirit.name='Espíritu oscuro';
  const robe=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.5, emissive:0x30133f,
    emissiveIntensity:.7, side:THREE.DoubleSide});
  const spectre=ornaments(spirit,robe);
  spectre.oval([0,0,-.025],[.104,.119,.137],0x412345);
  for (let i=0;i<7;i++) {
    const a=i*2*Math.PI/7, x=Math.cos(a), y=Math.sin(a);
    spectre.line([[x*.071,y*.083,0],[x*.095,y*.076,-.12],[x*.043+.015,y*.072,-.26],
      [x*.06-.025,y*.053+.035,-.37-i*.019]], [.043,.034,.017,.001],i%2?0x6d427d:0x342039);
  }
  spectre.finish();
  const face = new THREE.Group();
  face.rotation.y=Math.PI;
  spirit.add(face);
  const mask=ornaments(face,robe);
  skull(mask,0,.012,-.068,.118);
  mask.finish();
  const eyes=new THREE.MeshBasicMaterial({color:0x92ffd2});
  for(const sign of [-1,1]) {
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.015,8,6),eyes);
    eye.position.set(sign*.034,.018,-.13);
    face.add(eye);
  }
  return spirit;
}
