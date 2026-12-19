"""Actualización de la escena de la iguana desde el lote de la Fábrica."""
from pathlib import Path
import bpy
import json
import math
import runpy
import sys

base = Path(__file__).resolve().parents[1]
fuente = base / 'modelos' / 'iguana-dragon' / 'modelo.blend'
lote = base.parent / '.preview' / 'escenas' / 'iguana-dragon.json'


def acabados(obj):
    # Espesor de las vainas en el dorso de la mano y ensanche de la base
    # de la uña. En Blender Z es vertical y el índice mira hacia +Y.
    geo = obj.data
    nombre = obj.parent.name
    color = geo.color_attributes['Color'].data
    if nombre.startswith(('Hand', 'Yemas', 'DedoPie')):
        for vert in geo.vertices:
            x,y,z = vert.co
            if nombre.startswith('Hand'):
                curva = math.exp(-((z+.063)/.028)**2)
                vert.co.x *= 1+.095*curva
                vert.co.y *= 1+.048*curva
            elif nombre.startswith('Yemas'):
                vert.co.y *= 1+.14*math.exp(-((z+.03)/.012)**2)
            elif nombre.startswith('DedoPie'):
                vert.co.z = max(z,-.051)
    if nombre.startswith(('Abanico', 'Ala', 'Spine', 'Chest', 'Foot')):
        # La membrana conserva los dos frentes, con el pliegue oscuro
        # en el carpo y el rebote violeta hacia los festones.
        for vert in geo.vertices:
            x,y,z = vert.co
            r,g,b,a = color[vert.index].color
            if nombre.startswith('Abanico') and b > 1.6*g and b > r:
                u = min(1,math.hypot(x,z)/1.3)
                k = .56 + .66*u + .13*math.sin(18*math.atan2(abs(x),-z))
                color[vert.index].color = (r*k,g*k,b*(k+.08),a)
            elif nombre in ('Spine','Chest') and y > 0 and g > r and g > b:
                k = 1-.11*min(1,abs(x)/.17)
                color[vert.index].color = (r*k,g*k,b*k,a)
            elif nombre.startswith('Foot') and z < -.13:
                k = max(.62,1+(z+.13)*10)
                color[vert.index].color = (r*k,g*k,b*k,a)
    geo.update()


def actualizar():
    solo_cola = '--solo-cola' in sys.argv
    datos = json.loads(lote.read_text(encoding='utf-8'))
    sys.argv = [__file__, '--', 'edicion']
    puente = runpy.run_path(str(base / 'blender' / 'escena.py'))
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    escena = bpy.context.scene
    escena.frame_set(1)
    objetos = []
    # Reutilizar los objetos del artista. No tocar la lámina ni las piezas
    # ajenas a la revisión. Conservar los pivotes y sus relaciones.
    for p in datos['piezas']:
        nombre = p['nombre']
        padre = objetos[p['padre']] if 'padre' in p else None
        obj = escena.objects.get(nombre)
        if solo_cola and not nombre.startswith('Cola'):
            objetos.append(obj)
            continue
        geo = None
        if 'indices' in p and (obj is None or nombre.startswith((
            'Chest ', 'Spine ', 'Head ', 'Foot', 'Ala', 'Abanico', 'Hand', 'Skirt',
            'SedaDorsal', 'DedoPie', 'Falanges', 'Yemas', 'Cola'))):
            geo = puente['malla'](p,None)
        if obj is None:
            obj = bpy.data.objects.new(nombre,geo)
            escena.collection.objects.link(obj)
            obj.parent = padre
            if not geo:
                obj.empty_display_size = .012
        elif geo:
            anterior = obj.data
            obj.data = geo
            if anterior.users == 0:
                bpy.data.meshes.remove(anterior)
            geo.name = nombre
        objetos.append(obj)
        if geo:
            obj['pieza'],obj['atlas'],obj['luz'] = nombre,p['atlas'],p['luz']
            if 'grosor' in p:
                obj['grosor'] = p['grosor']
            if not p['luz']:
                acabados(obj)
        if p['claves']:
            obj.rotation_mode = 'QUATERNION'
            puente['orientar'](obj,p['posicion'],p['rotacion'],p['escala'])
            puente['animar'](obj,p)
            if nombre.startswith(('Nudillos','Falanges','Yemas','DedoPie','Pulgar','YemaPulgar')):
                obj.empty_display_type = 'PLAIN_AXES'
                obj.empty_display_size = .012
    if not solo_cola:
        for frame,nombre in datos['marcas']:
            marca = escena.timeline_markers.get(nombre) or escena.timeline_markers.new(nombre)
            marca.frame = frame
        escena.frame_end = max(escena.frame_end,datos['fin'])
        escena.render.fps = 30
    escena.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(fuente),compress=True)


if __name__ == '__main__':
    actualizar()
