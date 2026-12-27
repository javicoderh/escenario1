import {supportHeight} from './shaman-feet.js';

// Primer instante en que el disco del blanco toca el anillo durante el paso.
// El borde cercano recibe el frente. Un blanco más veloz, por detrás de la
// onda, puede alcanzarla con el borde opuesto.
export function waveContact(origin,start,end,size,before,after){
  const x=start.x-origin.x,z=start.z-origin.z;
  const gap=Math.hypot(x,z)-before;
  if(Math.abs(gap)<=size+1e-9)return 0;
  const dx=end.x-start.x,dz=end.z-start.z,dr=after-before;
  if(Math.abs(gap)>size+dr+Math.hypot(dx,dz)+1e-9)return null;
  const side=Math.sign(gap),radius=before+side*size;
  // |p + t·v|² = (radio + t·avance)². Orientar la ecuación para que
  // c sea positivo y tomar la primera raíz sin restar números casi iguales.
  const a=side*(dx*dx+dz*dz-dr*dr);
  const b=side*(x*dx+z*dz-radius*dr);
  const c=side*(x*x+z*z-radius*radius);
  const discriminant=b*b-a*c;
  if(discriminant<0)return null;
  const divisor=Math.sqrt(discriminant)-b;
  if(divisor<=0)return null;
  const t=c/divisor;
  return t<=1+1e-9?Math.min(1,t):null;
}

// El frente no puede saltar una grieta, continuar sobre agua ni trepar una pared.
// Medir la continuidad solo hasta el punto donde toca el blanco.
export function groundPath(origin,dx,dz,distance){
  let y=origin.y;
  const steps=Math.ceil(distance/.35);
  for(let i=1;i<=steps;i++){
    const d=distance*i/steps;
    const floor=supportHeight(origin.x+d*dx,origin.z+d*dz);
    if(floor==null || Math.abs(floor-y)>.65)return null;
    y=floor;
  }
  return y;
}
