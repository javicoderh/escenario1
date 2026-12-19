import {CubicBezierCurve3,Vector3} from 'three';

// Bisel interior de la hoja en Blender. Coordenadas relativas al engaste.
export const bordeGuadana=new CubicBezierCurve3(
  new Vector3(.104,-.109,0),new Vector3(.47,.175,0),
  new Vector3(1.224,.046,0),new Vector3(1.072,-.82,0)
).getPoints(10);

// El rig, el dibujo de la estela y el daño comparten el instante de cruce.
export const ventanas={
  siega:{from:.41,to:.68,next:'retorno',acento:.55},
  retorno:{from:.33,to:.65,next:'verdugo',acento:.49},
  verdugo:{from:.46,to:.64,acento:.59},
  'media luna':{from:.50,to:.72,acento:.62},
};
