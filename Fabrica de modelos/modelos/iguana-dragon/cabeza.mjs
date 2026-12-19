import {lados,jade,verde,sombra,menta,turquesa,mar,marfil,oro,sol,cobre,tinta,negro} from './formas.mjs';

export function cabeza({eje,masa,oval,asta,linea,chapa},pecho){
  const p=eje(pecho,'Head',0,272,-42);
  masa(p,jade,[[-97,79,83,0,-25],[-51,132,132,0,-14],[14,154,149],[65,142,139],[113,106,101],[134,43,49]],14);
  // Perfil proyectado hacia -Z, arco de la nariz y labios separados.
  masa(p,verde,[[-60,109,101,0,-139],[-46,121,116,0,-142],[-8,110,109,0,-144],
    [14,82,92,0,-142],[43,53,53,0,-106]]);
  const boca=eje(p,'Mandíbula',0,-52,-57);
  masa(boca,menta,[[-70,65,66,0,-62],[-49,95,96,0,-67],[-24,114,114,0,-80],[-10,112,111,0,-86]]);
  oval(boca,0x502337,0,-11,-90,113,14,109);
  oval(boca,0xc64b60,0,-7,-105,77,13,78);
  const gola=eje(boca,'Gola',0,-44,-97);
  for(let j=-5;j<=5;j++){
    const u=j/5,k=1-Math.abs(u)*.45;
    asta(gola,j%2?oro:sol,[[64*u,3,15,19,15],[82*u,-77*k,5,20,12],[69*u,-146*k,17,14,10],[u*31,-217*k,41,3,5]],7);
  }
  eje(p,'Boca',0,-74,-245);
  const lengua=eje(p,'Lengua',0,-68,-194);
  for(let j=0;j<8;j++){
    const n=eje(lengua,'Tramo'+j);
    asta(n,0xd64862,[[0,0,4,17],[0,0,-104,14]]);
    linea(n,0xff8c87,3,[[0,13,0],[0,11,-101]]);
  }
  const punta=eje(lengua,'PuntaLengua');
  oval(punta,0xff6871,0,0,0,43,36,71);
  for(const [id,s] of lados){
    const comisura=eje(p,'Comisura'+id,s*96,-57,-141);
    linea(comisura,tinta,4,[[s*12,0,-47],[s*19,1,2],[s*18,6,50]]);
    asta(p,marfil,[[s*69,-45,-224,16],[s*70,-73,-228,12],[s*65,-109,-227,1]]);
    oval(p,sombra,s*55,0,-236,17,14,6,s*.46,-s*.35);
    oval(p,tinta,s*55,1,-242,11,10,4,s*.46,-s*.35);
    oval(p,menta,s*131,-39,-35,23,53,60);
    oval(p,marfil,s*150,-39,-36,10,39,37);
    for(let j=0;j<4;j++)for(let k=0;k<5;k++){
      const a=.56+.142*k+(j%2)*.054;
      const w=143+j*4;
      oval(p,(k+j)%2?verde:0x559f84,s*w*Math.sin(a),-61+20*j,-w*Math.cos(a)-8,
        12,15,6,.27*s,-s*a,false,8);
    }
    const ojo=eje(p,'Ojo'+id,s*85,38,-111);
    ojo.rotation.y=-s*.62;
    oval(ojo,tinta,0,0,0,54,28,14,s*.37);
    oval(ojo,sol,0,-2,-6,46,22,15,s*.37,0,true);
    oval(ojo,tinta,-s*5,-3,-20,7,20,3);
    oval(ojo,0xfffbd1,-s*11,4,-23,4,4,2,0,0,true,7);
    const lid=eje(ojo,'Párpado'+id,0,1,-22);
    oval(lid,jade,0,0,0,54,29,6,s*.37);
    const ceja=eje(ojo,'Ceja'+id,0,19,-15);
    asta(ceja,sombra,[[-s*51,-25,0,11],[-s*14,-1,0,23],[s*33,23,8,24],[s*82,55,28,1]]);
    asta(ceja,jade,[[-s*47,-17,-4,10],[-s*16,10,-5,22],[s*38,33,8,22],[s*82,55,28,1]]);
    chapa(ojo,sol,[[25,0],[72,41],[52,1],[69,-6],[29,-19],[38,-54],[-3,-25],[30,-23]]
      .map(([x,y])=>[s*x,y]),-6,4,true);
    asta(p,jade,[[s*116,1,28,30],[s*153,26,52,29],[s*202,74,110,2]]);
    asta(p,0xbc7370,[[s*141,9,22,14],[s*161,27,32,13],[s*190,60,81,1]],6);
    asta(p,negro,[[s*83,84,0,47],[s*119,137,21,45],[s*165,155,55,36],[s*194,164,110,28]],12);
    asta(p,oro,[[s*190,162,104,30],[s*197,192,137,22],[s*181,228,164,12],[s*146,251,185,1]]);
    asta(p,0x46596b,[[s*93,109,-32,9],[s*125,143,-17,8],[s*171,161,22,5],[s*189,168,67,1]],6);
    linea(p,sol,5,[[s*206,164,92],[s*209,191,123],[s*190,223,158]]);
    eje(p,'Cuerno'+id,s*146,251,185);
    for(let j=0;j<5;j++){
      const y=109-44*j;
      asta(p,j%2?turquesa:mar,[[s*85,y,64,33],[s*127,y+4,105,29],[s*(166+j*8),y+45-j*20,207,1]],6);
    }
  }
  for(let j=0;j<7;j++){
    const z=j*42-64,y=99-Math.max(0,j-3)*44;
    asta(p,j%2?mar:turquesa,[[0,y-21,z,38],[0,y+80-j*7,z+19,31],[0,y+162-j*12,z+j*18,1]],7);
    for(const s of [-1,1])asta(p,j%2?turquesa:jade,[[s*39,y-13,z,26],[s*57,y+48,z+27,22],[s*86,y+101,z+69,1]],6);
  }
  for(let i=0;i<6;i++)for(let k=-1;k<=1;k++){
    const y=24+i*17,x=k*(29+i*4);
    const z=-Math.sqrt(Math.max(0,153**2-x*x-y*y));
    oval(p,i%2?jade:0x317e74,x,y,z-4,19+i*2,14,10,k*.37,-k*.28,false,9);
  }
}
