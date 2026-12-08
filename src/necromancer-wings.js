import * as THREE from 'three';

// Finger paths run from the raised wrist to the free edge. The membrane
// shares these paths and their skin weights with its bony frame.
export function createVeilWings(body, rig, edges) {
  const positions=[], colors=[], indices=[], joints=[], weights=[];
  const skeleton=body.skeleton;
  const ivory=new THREE.Color(0xc5b4bb), rim=new THREE.Color(0x886187);
  const wine=new THREE.Color(0x542947), violet=new THREE.Color(0x975989);
  const root=new THREE.Vector3(.073,1.424,.079), wrist=new THREE.Vector3(.341,1.755,.102);
  const paths=[
    [[.16,1.58,.12],[.10,1.38,.17],[.12,1.19,.18]],
    [[.36,1.51,.16],[.30,1.29,.23],[.26,.98,.22]],
    [[.52,1.57,.18],[.59,1.30,.26],[.48,.90,.28]],
    [[.68,1.62,.17],[.82,1.34,.24],[.77,1.02,.30]],
    [[.74,1.72,.16],[.99,1.56,.21],[1.14,1.27,.26]],
  ].map(points => new THREE.CatmullRomCurve3([wrist,...points.map(p=>new THREE.Vector3(...p))]));
  for (const [side,sign] of [['R',1],['L',-1]]) {
    const arm=rig['WingArm'+side], hand=rig['WingWrist'+side], fingers=rig['WingFingers'+side];
    const boneIds=[arm,hand,fingers].map(b=>skeleton.bones.indexOf(b));
    function vertex(p,color,rootWeight=0) {
      const fingerWeight=(1-rootWeight)*THREE.MathUtils.smoothstep(p.x,.37,.75);
      positions.push(sign*p.x,p.y,p.z);
      colors.push(color.r,color.g,color.b);
      joints.push(...boneIds,0); weights.push(rootWeight,1-rootWeight-fingerWeight,fingerWeight,0);
      return positions.length/3-1;
    }
    function strut(curve,base,tip,shoulder=false) {
      const steps=22, sides=8, start=positions.length/3;
      const frames=curve.computeFrenetFrames(steps,false);
      for(let i=0;i<=steps;i++) {
        const t=i/steps, mid=curve.getPointAt(t);
        const radius=THREE.MathUtils.lerp(base,tip,t)*(1+.13*Math.cos(t*Math.PI*5));
        for(let j=0;j<sides;j++) {
          const a=j*2*Math.PI/sides;
          vertex(mid.clone().addScaledVector(frames.normals[i],Math.cos(a)*radius)
            .addScaledVector(frames.binormals[i],Math.sin(a)*radius),j<4?ivory:rim,shoulder?1-t:0);
          if(i) {
            const k=start+(i-1)*sides+j, l=start+(i-1)*sides+(j+1)%sides;
            indices.push(k,l,k+sides,l,l+sides,k+sides);
          }
        }
      }
    }
    const shoulder=new THREE.CatmullRomCurve3([root,new THREE.Vector3(.19,1.51,.11),wrist]);
    strut(shoulder,.028,.018,true);
    strut(new THREE.CatmullRomCurve3([wrist,new THREE.Vector3(.37,1.84,.12),new THREE.Vector3(.346,1.91,.13)]),.022,.0007);
    for(let panel=0;panel<paths.length-1;panel++) {
      const start=positions.length/3, rows=20, columns=18;
      for(let row=0;row<=rows;row++) for(let col=0;col<=columns;col++) {
        const u=col/columns, across=Math.sin(Math.PI*u), height=row/rows;
        const tear=Math.max(0,1-Math.abs(u-.70)*12)*.18;
        const t=.015+height*(.985-.235*across-tear);
        const p=paths[panel].getPointAt(t).lerp(paths[panel+1].getPointAt(t),u);
        p.z+=.065*across*Math.sin(t*Math.PI);
        const veins=Math.cos(u*Math.PI*10 + Math.sin(t*5)*.38);
        vertex(p,wine.clone().lerp(violet,.16+.40*t+.22*across+.14*veins));
        if(row&&col) {
          if(row>12 && row<16 && col===6+row%2 && panel%2===0) continue;
          const k=start+row*(columns+1)+col;
          indices.push(k-columns-2,k-1,k,k-columns-2,k,k-columns-1);
        }
      }
    }
    paths.forEach(path=>strut(path,.015,.001));
    const origin=fingers.getWorldPosition(new THREE.Vector3());
    const localEdge=t=>{
      const p=paths.at(-1).getPointAt(t);
      p.x*=sign;
      return p.sub(origin);
    };
    edges.push({joint:fingers,outer:localEdge(1),inner:localEdge(.91)});
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(joints,4));
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const wings=new THREE.SkinnedMesh(geometry,new THREE.MeshStandardMaterial({
    vertexColors:true, side:THREE.DoubleSide, metalness:.19, roughness:.56,
    emissive:0x28152f, emissiveIntensity:.36,
  }));
  wings.name='Alas de velo fúnebre';
  wings.bind(skeleton,body.bindMatrix);
  wings.boundingSphere=body.boundingSphere.clone();
  body.add(wings);
}
