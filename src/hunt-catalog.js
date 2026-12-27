import {RESPAWN_SECONDS} from './hunt-time.js';
import {ALBA_ENEMIES} from './alba.js';

// El identificador histórico de Baphomet se mantiene para el combate y las partidas anteriores.
export const BAPHOMET={id:'echo',name:'Baphomet',level:22,scale:2,hp:58400,damage:115,
  count:1,attackRate:5,respawnSeconds:RESPAWN_SECONDS,armor:20,resistance:16,xp:33600};

export const FOREST_ENEMIES={
  M1:{count:9,hp:1450,name:'Escarabajo candil',level:13,xp:340,armor:10,resistance:6,
    mass:34,radius:.48,centerY:.38,walk:1.2,run:4.1,interval:1.65,alert:9,leash:18},
  M2:{count:7,hp:1850,name:'Mantis de bambú',level:15,xp:410,armor:12,resistance:8,
    mass:52,radius:.44,centerY:1.08,walk:1.6,run:5.5,interval:1.30,alert:12,leash:22},
  M3:{count:6,hp:2450,name:'Sapo odre',level:17,xp:600,armor:15,resistance:7,
    mass:126,radius:.63,centerY:.57,walk:.8,run:3.4,interval:2.20,alert:14,leash:22},
  M4:{count:9,hp:2150,name:'Polilla vitral',level:19,xp:480,armor:8,resistance:15,
    mass:12,radius:.43,centerY:.713,walk:2.4,run:5.8,interval:1.8,alert:15,leash:24},
  M5:{count:6,hp:3100,name:'Pantera de líquenes',level:21,xp:690,armor:14,resistance:12,
    mass:112,radius:.63,centerY:.72,walk:1.7,run:6.4,interval:1.35,alert:13,leash:25},
  M6:{count:6,hp:3550,name:'Ciervo del vaho',level:23,xp:740,armor:14,resistance:17,
    mass:148,radius:.58,centerY:1.25,walk:1.8,run:6,interval:1.9,alert:14,leash:26},
  M7:{count:5,hp:5100,name:'Custodio de laterita',level:25,xp:920,armor:23,resistance:11,
    mass:690,radius:.83,centerY:1.98,walk:.9,run:3.2,interval:2.4,alert:12,leash:20},
  M8:{count:7,hp:4700,name:'Ninfa de la muda',level:27,xp:1100,armor:16,resistance:19,
    mass:64,radius:.78,centerY:.66,walk:1.5,run:4.9,interval:1.55,alert:13,leash:24},
  J1:{count:1,hp:11500,name:'Koru',level:17,xp:1800,armor:17,resistance:10,
    mass:1180,radius:1.18,centerY:1.5,walk:1,run:4.8,interval:2.1,alert:14,leash:22},
  J2:{count:1,hp:18500,name:'Eira',level:23,xp:2400,armor:18,resistance:18,
    mass:310,radius:.81,centerY:1.57,walk:1.9,run:6.2,interval:1.7,alert:16,leash:26},
  J3:BAPHOMET,
};

export const HUNT_CATALOG={
  ...ALBA_ENEMIES,J0:ALBA_ENEMIES.bronce,...FOREST_ENEMIES,
  echo:BAPHOMET,baphomet:BAPHOMET,
};

// Entregas de historia. No se multiplican por el entrenamiento ni por el desfase de nivel.
export const FOREST_REWARDS={Q1:500,Q2:700,Q3:800,Q4:900,Q5:1000,Q6:1100,Q7:1300,Q8:1600,Q9:1200};
