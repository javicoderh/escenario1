// Compartir una sola importación JSON entre la física del juego y el modelo.
import ficha from './ficha.json' with {type:'json'};

export const masa = ficha.estandar.dinamica.cuerpo.masa;
export default ficha;
