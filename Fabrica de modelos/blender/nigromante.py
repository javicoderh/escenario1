"""Actualizar el equipo y las acciones sobre el original editable de la nigromante."""
import json
from math import pi

import bpy
import bmesh
from mathutils import Matrix


def guarniciones(mesh):
    # Aros de latón alrededor de las dos presillas dorsales. Eje Z en Blender.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    color = bm.verts.layers.float_color.get('Color')
    for centro in (.32, .51):
        for lado in (-1,1):
            marco = Matrix.Translation((0, 0, centro + lado * .02))
            aro = bmesh.ops.create_cone(bm, cap_ends=True, segments=16,
                radius1=.023, radius2=.023, depth=.005, matrix=marco)
            for vert in aro['verts']:
                vert[color] = (.79,.39,.093,1)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()


def integrar(fuente, archivo, *, malla, orientar, animar):
    datos = json.loads(archivo.read_text(encoding='utf-8'))
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    escena = bpy.context.scene
    actual = escena.frame_current
    marcas = {nombre:f for f,nombre in datos['marcas']}
    for nombre,f in marcas.items():
        if nombre not in escena.timeline_markers:
            escena.timeline_markers.new(nombre, frame=f)
    escena.frame_end = max(escena.frame_end, datos['fin'])

    objetos, equipo = [], set()
    raices = {'Hombrera de marfil','Varita de ánimas','Escudo de hueso',
              'Soporte de la varita','Soporte del escudo','Espíritu oscuro'}
    for p in datos['piezas']:
        nombre = p['nombre']
        padre = objetos[p['padre']] if 'padre' in p else None
        if nombre in raices or (padre and padre.name in equipo):
            equipo.add(nombre)
        obj = escena.objects.get(nombre)
        nuevo = obj is None
        geo = None
        if 'indices' in p and (nuevo or nombre in equipo or nombre == 'Head · ornamentos'):
            geo = malla(p, None)
            if nombre == 'Soporte de la varita · ornamentos':
                guarniciones(geo)
        if nuevo:
            obj = bpy.data.objects.new(nombre,geo)
            escena.collection.objects.link(obj)
        elif geo:
            obj.data = geo
        if nuevo or nombre in equipo:
            obj.parent = padre
            obj.rotation_mode = 'QUATERNION'
            if obj.type == 'EMPTY':
                obj.empty_display_size = .023
            orientar(obj,p['posicion'],p['rotacion'],p['escala'])
        if geo:
            obj['pieza'],obj['atlas'],obj['luz'] = nombre,p['atlas'],p['luz']
        objetos.append(obj)
        # Mantener los canales ajenos al encargo durante las secuencias previas.
        if p['claves']:
            if nombre not in equipo and not nombre.startswith(('UpperArm','Forearm','Hand',
                'Nudillos','Falanges','Yemas','Pulgar','YemaPulgar','Mirada')):
                p['claves'] = [k for k in p['claves'] if marcas['ánima'] <= k[0] < marcas['alzar']
                               or k[0] >= marcas['ánima lateral']]
            animar(obj,p)

    # Láminas externas del taller, ocultas al abrir y excluidas del GLB.
    ficha = json.loads(fuente.with_name('ficha.json').read_text(encoding='utf-8'))
    for i,(nombre,ruta) in enumerate(ficha['laminas'].items()):
        nombre = 'Lámina · '+nombre
        if nombre in escena.objects:
            continue
        carpeta = fuente.parents[2]/'referencias'
        archivo = carpeta/ruta
        if not archivo.is_file():
            archivo = carpeta/'Referencias ya usadas'/ruta
        imagen = bpy.data.images.load(str(archivo), check_existing=True)
        imagen.filepath = bpy.path.relpath(imagen.filepath)
        hoja = bpy.data.objects.new(nombre,None)
        escena.collection.objects.link(hoja)
        hoja.empty_display_type = 'IMAGE'
        hoja.data = imagen
        hoja.empty_display_size = 2.6
        hoja.location = (-2.7, .35+i*.01, 1.18)
        hoja.rotation_euler.x = pi/2
        hoja.hide_render = True
        hoja['solo_taller'] = True
        hoja.hide_set(True)
    escena.frame_set(actual)
    bpy.context.preferences.filepaths.save_version = 2
    bpy.ops.wm.save_as_mainfile(filepath=str(fuente), compress=True)
