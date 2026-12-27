import {CORPSE_SECONDS} from './hunt-time.js';
import * as THREE from 'three';
import { BITE_WINDUP, BITE_RECOVERY, biteLaunch } from './ruby-hunt.js';
import {terrainHeight} from './island.js';
import {createContactTracker} from './melee-contact.js';
import {bindMovingBody} from './torso-contact.js';

const {clamp,lerp,smoothstep}=THREE.MathUtils;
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

// La raíz conserva el desplazamiento del encuentro y la altura del impulso.
// Resolver sólo el apoyo de los lóbulos, en el plano local de la ladera.
function createSupport(geometry){
  const vertices=geometry.attributes.position,lower=[];
  for(let i=0;i<vertices.count;i++){
    if(vertices.getY(i)<.3)lower.push(new THREE.Vector3().fromBufferAttribute(vertices,i));
  }
  const normal=new THREE.Vector3(),inverse=new THREE.Quaternion();
  return (group,jelly)=>{
    const {x,z}=group.position;
    const ground=terrainHeight(x,z)??0;
    const dx=(terrainHeight(x+.5,z)??ground)-(terrainHeight(x-.5,z)??ground);
    const dz=(terrainHeight(x,z+.5)??ground)-(terrainHeight(x,z-.5)??ground);
    normal.set(-dx,1,-dz).applyQuaternion(inverse.copy(group.quaternion).invert());
    const shift=normal.x*jelly.position.x+normal.z*jelly.position.z;
    normal.applyQuaternion(inverse.copy(jelly.quaternion).invert()).multiply(jelly.scale);
    let lowest=Infinity;
    for(const point of lower)lowest=Math.min(lowest,normal.dot(point));
    jelly.position.y=Math.max(jelly.position.y,.005-shift-lowest);
  };
}

export function createRubyModels(texture) {
  const body=bodyGeometry(), wings=[wingGeometry(-1),wingGeometry(1)];
  const support=createSupport(body);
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
    create(slime, material, remains=false) {
      const green=(slime.species??slime.variant)==='jade';
      material??=green?jade:ruby;
      const group=new THREE.Group();
      group.name=green?'Slime jade alado':'Slime rubí alado';
      const jelly=new THREE.Group();
      group.add(jelly);
      const core=new THREE.Mesh(body,material);
      jelly.add(core);
      const tracker=remains?null:createContactTracker(core);
      if(tracker)bindMovingBody(group,core,.56,tracker);
      const fins=wings.map((geometry,i)=>{
        const wing=new THREE.Mesh(geometry,material);
        wing.position.set((i?1:-1)*.44,.86,-.04);
        jelly.add(wing);
        return wing;
      });
      function pose(time,reset=false) {
        const beat=time*5.5+slime.phase, pulse=Math.sin(beat);
        group.position.set(slime.x,slime.y,slime.z);
        group.rotation.y=slime.heading;
        const progress=1-slime.biteWindup/BITE_WINDUP;
        const launch=smoothstep(progress,biteLaunch(slime),1);
        const windup=slime.biteWindup>0?smoothstep(progress,0,.62)*(1-launch):0;
        const back=slime.bitePeak?1:(slime.biteRecovery??0)/BITE_RECOVERY;
        const lunge=slime.biteWindup>0?launch:smoothstep(back,green?0:.11,1);
        const land=Math.sin(Math.PI*back)**2*(1-back);
        const miss=slime.biteLanded===false?land:0;
        const drive=(slime.drive??0)*(1-windup),bank=(slime.bank??0)*(1-windup);
        const push=slime.motion?.offset,sin=Math.sin(slime.heading),cos=Math.cos(slime.heading);
        const along=push?clamp(push.x*sin+push.z*cos,-.95,.95):0;
        const across=push?clamp(push.x*cos-push.z*sin,-.95,.95):0;
        const age=.22-(slime.flash??0);
        const recoil=smoothstep(age,0,green?.068:.052)*(1-smoothstep(age,.075,.22));
        jelly.position.set(0,.13+.06*pulse*(1-windup)-.09*windup+(green?.29:.19)*lunge-.08*land,
          .65*lunge-(green?.21:.16)*windup+.14*miss);
        jelly.rotation.x=-.20*windup+.32*lunge-.13*land+.16*miss+.32*along+(green?.09:.13)*drive;
        jelly.rotation.z=-.32*across-.16*bank;
        const squash=.032*pulse+(green?.16:.14)*recoil+(green?.24:.18)*windup-.12*lunge+.2*land;
        const spread=1/Math.sqrt(1-squash);
        jelly.scale.set(spread,1-squash,spread);
        fins.forEach((wing,i)=>{
          const side=i?1:-1;
          wing.rotation.z=side*(.10+(.25+.14*drive)*Math.sin(beat+.4)-.45*windup+
            .38*lunge+.54*land+.28*miss+.14*recoil)-.24*across-.23*bank;
          wing.rotation.y=side*(.56*lunge-.3*land+.24*drive-.16*recoil);
        });
        support(group,jelly);
        // Tras reaparecer, descartar la transformación del lugar de muerte.
        tracker?.frame(reset);
      }
      function snapshot(){
        return {position:jelly.position.clone(),rotation:jelly.rotation.clone(),scale:jelly.scale.clone(),
          wings:fins.map(wing=>wing.rotation.clone())};
      }
      pose(0);
      const crest=new THREE.Vector3();
      return {group,pose,jelly,fins,snapshot,
        get barHeight(){
          // Extremo de la gota superior en la fila 45 de la lámina.
          crest.set((330-267)*UNIT,(377-45)*UNIT,0).applyMatrix4(jelly.matrix);
          return Math.max(1.93,crest.y+.21);
        },
        mouth(out){return jelly.localToWorld(out.set(0,.55,.53));}};
    },
    createCorpse(drop,y,variant,initial) {
      const base=variant==='jade'?jade:ruby;
      const material=base.clone();
      material.onBeforeCompile=base.onBeforeCompile;
      material.alphaHash=true;
      const {group,jelly,fins,snapshot}=this.create({x:drop.x,y,z:drop.z,heading:drop.heading,
        variant,phase:0,flash:0,biteWindup:0,biteRecovery:0,biteTimer:0},material,true);
      const start=initial??snapshot();
      group.name=variant==='jade'?'Restos de slime jade':'Restos de slime rubí';
      return {group, dispose:()=>material.dispose(), pose(age,vanish){
        group.position.set(drop.x,drop.y??y,drop.z);
        const fall=smoothstep(age,0,.65),fold=smoothstep(age,.09,.62);
        const decay=smoothstep(age,.6,CORPSE_SECONDS);
        jelly.position.copy(start.position).multiplyScalar(1-fall);
        jelly.position.y-=.05*fall;
        jelly.rotation.set(start.rotation.x*(1-fall),0,start.rotation.z*(1-fall)+.16*Math.sin(Math.PI*fall));
        jelly.scale.set(lerp(start.scale.x,1.18,fall)*(1-.4*vanish),
          lerp(start.scale.y,.38,fall)-.15*decay-.18*vanish,lerp(start.scale.z,1.12,fall));
        fins.forEach((wing,i)=>{
          const side=i?1:-1;
          wing.rotation.y=lerp(start.wings[i].y,side*.65,fold);
          wing.rotation.z=lerp(start.wings[i].z,-side*.32,fold);
        });
        support(group,jelly);
        material.color.setRGB(1-.55*fall-.29*decay,1-.49*fall-.21*decay,1-.39*fall-.24*decay);
        material.emissiveIntensity=.32*(1-fall);
        material.roughness=.34+.53*fall;
        material.opacity=1-vanish;
      }};
    },
    dispose(){body.dispose();wings.forEach(g=>g.dispose());ruby.dispose();jade.dispose();texture?.dispose();}
  };
}
