// Frente -Z. Cada estación da centro y radio en metros. El juego toma
// de estas mismas horquillas la forma sólida de la madera y las copas.
export const altura=21.5;
export const madera=[],copas=[];
const rama=(zona,...nudos)=>madera.push({zona,nudos});
const flor=(x,y,z,r)=>copas.push([x,y,z,r]);

// Arco del espinazo, pecho en contrafuerte y morro de madera continua.
rama('Lomo',[0,10.1,-9,2.1],[0,12.6,-7,3.6],[.15,13.3,-3.7,3.3],
  [0,13.7,-.3,2.65],[0,13.4,3,2.68],[0,12.8,5,3.05],[0,11.3,7.3,2.82]);
rama('Cuello',[0,7,-8,1],[0,10,-8,2.86],[0,12.6,-9.2,3],[0,13.3,-11.7,2.29],[0,13.84,-13.7,1.97]);
rama('Testa',[0,14,-11.7,1.45],[0,14.72,-13.35,2.06],[0,14.3,-14.94,1.77],
  [0,13.93,-16.15,1.12],[0,13.57,-17.88,.76],[0,13.65,-18.41,.37]);
for(const s of [-1,1]){
  // Dos bifurcaciones fendidas arriba. No hay cuencas ni rasgos animales pintados.
  rama('Testa',[s*.68,14.68,-13.3,1],[s*1.22,16.28,-13.37,.87],[s*1.94,17.84,-12.78,.62],
    [s*2.03,18.71,-12.1,.35],[s*2.81,20.09+(s>0?.24:0),-11.33,.035]);
  rama('Testa',[s*.97,15.3,-13.95,.54],[s*1.73,17.24,-13.62,.42],[s*2.1,18.24,-13.27,.24],[s*2.21,19.39,-12.25,.04]);
  rama('Cuello',[s*1.1,13.88,-14.1,.8],[s*1.8,13.59,-12.44,.77],[s*2.48,12.3,-10.6,.5],[s*2.86,10.37,-9.45,.035]);
  rama('Cuello',[s*1.24,14.48,-13.22,.6],[s*2.2,14.36,-12.04,.57],[s*2.78,14.7,-10.7,.26],[s*3.58,15.55,-10.05,.025]);
  rama('Lomo',[s*1.62,9.9,-8.3,1.12],[s*2.21,12.1,-6.5,1.43],[s*2.16,13,-3.6,1.25],
    [s*2.33,13.76,-1,.8],[s*2.7,14.15,1.9,.48],[s*3.42,15.36,4,.06]);
  rama('Lomo',[s*.68,11.38,-6,.8],[s*1.11,10.87,-4.7,1.02],[s*1.24,11.45,-1,.86],
    [s*1.41,11.38,2.1,.72],[s*2.28,10.2,5.56,.22]);
  // Los cuatro apoyos difieren en el recodo, desplante y dirección de sus raíces.
  for(const delante of [true,false]){
    const zona=delante?'Raíces delanteras':'Raíces traseras';
    const z=(delante?-10.7:8.34)+s*(delante?.34:-.72),x=s*(delante?4.06:3.52);
    const nudos=delante?
      [[s*1.25,14.02,-6.3,1.7],[s*2.82,12.26,-7.2,2.12],[s*3.15,9.38,-8.23,1.88],
       [s*3.22,7,-8.18,1.27],[x,4.34,z+1.2,1.19],[x,.95,z,1.48],[x,-1.22,z,2.21]]:
      [[s*.9,13.25,4.25,1.59],[s*2.02,11.4,5.07,2.34],[s*2.49,8.74,5.49,2.04],
       [s*2.48,6.36,7.69,1.38],[s*3.16,5.43,z+1.42,1.09],[x,3.71,z+1.35,.94],
       [x,.67,z,1.51],[x,-1.3,z,2.03]];
    rama(zona,...nudos);
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7+.27*s,dx=Math.sin(a),dz=Math.cos(a);
      const l=3.7+1.83*(.5+.5*Math.sin(i*3.15+s+.24*z));
      rama(zona,[x+dx*.53,2.35+i%3*.45,z+dz*.4+.71,.65],
        [x+dx*1.34,.88,z+dz*1.32,.82],[x+dx*2.51,.43,z+dz*2.4,.58],
        [x+dx*(l-.75)+dz*.44,.07,z+dz*(l-.75)-dx*.44,.36],[x+l*dx,-.74,z+l*dz,.032]);
    }
  }
}

// Pisos desiguales de ramas. Cada guía se abre en varias ramillas con su propio racimo.
for(let i=0;i<10;i++){
  const z=-10.4+2.21*i;
  const y=14.3+1.6*Math.sin(i*.43);
  const alto=18.55+1.43*Math.sin(i*.57-.15)-Math.max(0,i-6)*.77;
  const tx=Math.sin(i*4)*1.55;
  rama('Ramaje',[0,y-2,z,1.07],[tx*.48,y+.78,z+.32,.78],[tx,alto-1.5,z+1.46,.39],[tx*.68,alto,z+.83,.115]);
  flor(tx*.68,alto,z+.83,1.78);
  for(const s of [-1,1]){
    const w=(6.25+1.33*Math.sin(1.92*i+s))*(i===0?.7:1),a=z+.83*s;
    const h=alto-1.7+.84*Math.cos(i*2+s);
    rama('Ramaje',[s*.4,y-1.94,z,1.13],[s*1.99,y-.55,a,.86],[s*3.4,h-1.35,a+.29,.58],
      [s*w*.73,h-.07,a+1.24,.41],[s*w,h-.32,a+1.77,.24],[s*(w+1.65),h-1.48,a+1.4,.071]);
    rama('Ramaje',[s*2.08,y-.51,a,.49],[s*3.65,h-1.86,a-1,.39],
      [s*4.43,h-.74,a-1.49,.23],[s*5.45,h+.02,a-1,.057]);
    rama('Ramaje',[s*w*.73,h-.08,a+1.2,.28],[s*(w+.14),h+.76,a+1.1,.19],[s*(w+.59),h+1.11,a+.14,.04]);
    flor(s*3.53,h+.57,a-1,1.58);
    flor(s*(w+.32),h+.6,a+.62,1.39);
    flor(s*(w+1.43),h-1.38,a+1.43,1.17);
    if(i%3===1){
      rama('Ramaje',[s*3.42,h-1.35,a+.29,.4],[s*4.8,h-2.2,a-.5,.21],
        [s*5.77,h-3.22,a-1,.14],[s*6,h-5.36,a-.56,.045]);
      flor(s*5.69,h-3.35,a-.88,1.05);
      flor(s*6,h-5.16,a-.56,.78);
    }
  }
}
// Cola de sauce llorón con un núcleo retorcido y abanico de ramillas.
rama('Cola',[0,12.8,5.5,1.97],[.19,13.7,8.3,1.58],[-.52,13.26,11.59,1.25],
  [-1.2,13.56,14.92,.86],[-1.47,12.04,18.01,.53],[-1.19,9.34,20.75,.18]);
for(let i=-3;i<=3;i++){
  const x=i*1.03-.78,h=13.2+Math.sin(i*3.8),z=22.8-Math.abs(i)*1.03;
  rama('Cola',[0,13.48,8.4,.73],[x*.48,h,12.68,.57],[x*.78,h-1.08,15.48,.41],
    [x,h-3,z-2.8,.33],[x-.33,h-5.83,z-.35,.24],[x+.43,h-8.51,z+.19,.11],[x+.59,h-10,z-.61,.044]);
  for(let j=0;j<6;j++){
    const u=j/5;
    flor(x*(.62+.38*u)+.46*Math.sin(i+j*2),h+1.04-10.27*u,12.53+(z-12.53)*Math.sin(u*1.63),1.41-.49*u);
  }
}
