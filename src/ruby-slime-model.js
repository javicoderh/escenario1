import * as THREE from 'three';
import { BITE_WINDUP, BITE_RECOVERY } from './ruby-hunt.js';

// Build the rounded body in front-elevation pixels. Each half samples its
// corresponding view on the turnaround, including the rear lotus emblem.
const UNIT = .0047;
const uv = (x,y) => [x/1536, 1-y/1024];

function bodyGeometry() {
  const vertices=[], indices=[], uvs=[];
  function rings(rows, lobes) {
    for (const rear of [false,true]) {
      const start=vertices.length/3, n=32;
      for (const [row,[y,center,radius,depth]] of rows.entries()) {
        for (let i=0;i<=n;i++) {
          const a=(i/n-.5)*Math.PI, x=center+radius*Math.sin(a);
          const lobe=lobes ? THREE.MathUtils.smoothstep(y,246,355) : 0;
          const angle=rear ? Math.PI-a : a;
          const ripple=(1+Math.cos(angle*5))*.5;
          vertices.push((x-267)*UNIT, (377-y+5*lobe*ripple)*UNIT,
            (rear?-1:1)*depth*Math.cos(a)*UNIT*(1+.14*lobe*ripple));
          uvs.push(...uv(rear ? 1267-(x-267) : x,y));
          if (i && row) {
            const k=start+row*(n+1)+i;
            if(!rear) indices.push(k-n-2,k,k-1,k-n-2,k-n-1,k);
            else indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
          }
        }
      }
    }
  }
  rings([[369,266,.1,.1],[368,266,160,125],[357,266,203,149],[338,266,209,154],
    [314,266,200,145],[289,266,173,129],[267,266,139,118],[245,267,117,106],
    [218,267,102,98],[191,268,95,88],[169,268,82,77],[148,268,61,57],
    [131,268,38,37],[124,269,2,2]],true);
  rings([[142,265,48,43],[125,263,40,36],[105,264,29,28],[85,272,23,20],
    [68,284,17,16],[55,301,13,11],[47,317,9,7],[45,330,.8,.6]],false);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function wingGeometry(side) {
  const outline=new THREE.Shape();
  outline.moveTo(361,194);
  outline.bezierCurveTo(384,178,404,136,391,115);
  outline.quadraticCurveTo(402,108,430,119);
  outline.bezierCurveTo(463,124,495,154,511,185);
  outline.quadraticCurveTo(476,142,466,164);
  outline.quadraticCurveTo(470,196,483,231);
  outline.quadraticCurveTo(449,171,433,198);
  outline.quadraticCurveTo(432,214,434,238);
  outline.quadraticCurveTo(415,185,389,208);
  outline.lineTo(384,220);
  outline.quadraticCurveTo(375,199,361,211);
  outline.closePath();
  const geo=new THREE.ExtrudeGeometry(outline,{depth:3,bevelEnabled:false,curveSegments:7});
  const p=geo.attributes.position, tex=geo.attributes.uv;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), length=(x-361)/150;
    tex.setXY(i,...uv(x,y));
    p.setXYZ(i,side*(x-361)*UNIT,(194-y)*UNIT,p.getZ(i)*UNIT-.17*length*length);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createRubyModels(texture) {
  const body=bodyGeometry(), wings=[wingGeometry(-1),wingGeometry(1)];
  const ruby=new THREE.MeshStandardMaterial({ map:texture, emissiveMap:texture, emissive:0xffffff,
    emissiveIntensity:.32, roughness:.34, metalness:.11, side:THREE.DoubleSide });
  // Preserve the copper filigree from the sheet, with a wine-coloured ink
  // edge and a subtle ordered grain like the sail and the lotus petals.
  ruby.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
      float grain = mod(floor(gl_FragCoord.x) + 2.0 * floor(gl_FragCoord.y), 4.0);
      outgoingLight *= 0.982 + grain * 0.012;
      outgoingLight = mix(vec3(.065,.010,.027), outgoingLight, smoothstep(.025,.28,facing));
      #include <opaque_fragment>`);
  };
  const jade=ruby.clone();
  jade.onBeforeCompile=shader=>{
    ruby.onBeforeCompile(shader);
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight = outgoingLight.brg * vec3(0.83, 1.15, 1.0);\n#include <opaque_fragment>',
    );
  };
  return {
    create(slime, material=slime.variant==='jade'?jade:ruby) {
      const group=new THREE.Group();
      group.name=slime.variant==='jade'?'Slime jade alado':'Slime rubí alado';
      const jelly=new THREE.Group();
      group.add(jelly);
      jelly.add(new THREE.Mesh(body,material));
      const fins=wings.map((geometry,i)=>{
        const wing=new THREE.Mesh(geometry,material);
        wing.position.set((i?1:-1)*.44,.86,-.04);
        jelly.add(wing);
        return wing;
      });
      function pose(time) {
        const beat=time*5.5+slime.phase, pulse=Math.sin(beat);
        group.position.set(slime.x,slime.y,slime.z);
        group.rotation.y=slime.heading;
        const progress=1-slime.biteWindup/BITE_WINDUP;
        const launch=THREE.MathUtils.smoothstep(progress,.66,1);
        const windup=slime.biteWindup>0?THREE.MathUtils.smoothstep(progress,0,.65)*(1-launch):0;
        const lunge=slime.biteWindup>0?launch:THREE.MathUtils.smoothstep((slime.biteRecovery??0)/BITE_RECOVERY,0,1);
        jelly.position.set(0,.07+.12*(.5+.5*pulse)+.19*lunge,.65*lunge-.16*windup);
        jelly.rotation.x=-.20*windup+.32*lunge;
        const squash=.032*pulse + slime.flash*.65 + .18*windup-.12*lunge;
        jelly.scale.set(1+squash,1-squash,1+squash);
        fins.forEach((wing,i)=>{wing.rotation.z=(i?1:-1)*(.10+.25*Math.sin(beat+.4));});
      }
      pose(0);
      return {group,pose,jelly,fins};
    },
    createCorpse(drop,y,variant) {
      const base=variant==='jade'?jade:ruby;
      const material=base.clone();
      material.onBeforeCompile=base.onBeforeCompile;
      material.alphaHash=true;
      const {group,jelly,fins}=this.create({x:drop.x,y,z:drop.z,heading:drop.heading,
        phase:0,flash:0,biteWindup:0,biteRecovery:0,biteTimer:0},material);
      group.name=variant==='jade'?'Restos de slime jade':'Restos de slime rubí';
      return {group, dispose:()=>material.dispose(), pose(age,vanish){
        group.position.set(drop.x,drop.y??y,drop.z);
        const fall=THREE.MathUtils.smoothstep(age,0,.65);
        const decay=THREE.MathUtils.smoothstep(age,.6,60);
        jelly.position.y=(1-fall)*.12;
        jelly.rotation.z=.28*fall;
        jelly.scale.set((1+.18*fall)*(1-.4*vanish),1-.62*fall-.15*decay-.18*vanish,1+.12*fall);
        fins.forEach((wing,i)=>{wing.rotation.z=(i?1:-1)*(-.88*fall);});
        material.color.setRGB(1-.55*fall-.29*decay,1-.49*fall-.21*decay,1-.39*fall-.24*decay);
        material.emissiveIntensity=.32*(1-fall);
        material.roughness=.34+.53*fall;
        material.opacity=1-vanish;
      }};
    },
    dispose(){body.dispose();wings.forEach(g=>g.dispose());ruby.dispose();jade.dispose();texture?.dispose();}
  };
}
