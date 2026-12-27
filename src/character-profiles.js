import { readCombat, experienceProgress } from './combat.js';

export const CHARACTER_CLASSES = {
  dragon: { name: 'Guerrero iguana dragón', weapon: 'garras', description: 'Boxeo ágil y pisotones de sumo. Languetazo y Stomp al nivel 2, aliento y garras eléctricas al 6 y Cuerpo de tormenta al 10.' },
  archer: { name: 'Blood Elf Hunter', weapon: 'arco', description: 'Cazadora de alas granate. Combate a distancia junto a su wargo de sombras.' },
  necromancer: { name: 'Nigromante', weapon: 'varita', description: 'Elfa oscura con varita y escudo de hueso. Invoca espíritus para atacar a distancia.' },
  shaman: { name: 'Chamán orco', weapon: 'bastón', description: 'El zorro de fuego posee las sandalias desde el nivel 2 y las alas desde el 4. El guardián de jade se fusiona con el chamán desde el nivel 6 y posee el bastón desde el 10.' },
};

const ROSTER_KEY = 'flamming-lottus-characters-v1';
const LEGACY_CHARACTER = { id: 'legacy', name: 'Náyade', classId: 'archer' };
const PROGRESS_KEYS = new Set([
  'flamming-lottus-combat-v1',
  'flamming-lottus-energy-v1',
  'flamming-lottus-exploration-v1',
  'flamming-lottus-tutorial-v1',
]);

export function characterStorage(id, storage = globalThis.localStorage) {
  const prefix = id === LEGACY_CHARACTER.id ? '' : `character:${id}:`;
  // La rama experimental hereda cada partida al leerla y guarda su propio progreso.
  const keyFor = key => prefix + (PROGRESS_KEYS.has(key) ? 'progress-alba-test-1:' : '') + key;
  return {
    getItem: key => storage.getItem(keyFor(key)) ??
      (PROGRESS_KEYS.has(key) ? storage.getItem(prefix+'progress-v2:'+key) : null),
    setItem: (key, value) => storage.setItem(keyFor(key), value),
  };
}

// La práctica hereda el perfil actual. Las escrituras viven hasta salir al menú.
export function practiceStorage(profile) {
  const changes=new Map();
  return {
    caldera:true,
    getItem:key=>changes.has(key)?changes.get(key):profile.getItem(key),
    setItem:(key,value)=>changes.set(key,String(value)),
  };
}

export function readCharacters() {
  try {
    const saved = JSON.parse(localStorage.getItem(ROSTER_KEY));
    if (Array.isArray(saved)) return saved;
  } catch {}
  return [LEGACY_CHARACTER];
}

export function saveCharacters(characters) {
  localStorage.setItem(ROSTER_KEY, JSON.stringify(characters));
}

export function characterLevel(id) {
  try { return experienceProgress(readCombat(characterStorage(id)).xp).level; }
  catch { return 1; }
}
