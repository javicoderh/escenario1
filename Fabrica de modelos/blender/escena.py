"""Puente de geometría para el chamán. Se ejecuta dentro del Python de Blender."""
import json
import sys
from pathlib import Path
import bpy
from mathutils import Quaternion


def xyz(p):
    return (p[0], -p[2], p[1])


def orientar(obj, posicion, rotacion, escala):
    obj.location = xyz(posicion)
    q = Quaternion((rotacion[3], *xyz(rotacion)))
    if q.dot(obj.rotation_quaternion) < 0:
        q.negate()
    obj.rotation_quaternion = q
    obj.scale = (escala[0], escala[2], escala[1])


def malla(p, atlas):
    datos, ids = p['atributos'], p['indices']
    mesh = bpy.data.meshes.new(p['nombre'])
    pos = datos['position']
    mesh.from_pydata([xyz(pos[i:i+3]) for i in range(0, len(pos), 3)], [],
                     [ids[i:i+3] for i in range(0, len(ids), 3)])
    mesh.update()
    for face in mesh.polygons:
        face.use_smooth = True
    normales = datos['normal']
    mesh.normals_split_custom_set_from_vertices([xyz(normales[i:i+3]) for i in range(0, len(normales), 3)])
    if p['atlas']:
        uv = mesh.uv_layers.new()
        for loop in mesh.loops:
            k = loop.vertex_index * 2
            uv.data[loop.index].uv = datos['uv'][k:k+2]
    if 'acabado' in datos:
        campo = mesh.attributes.new('_ACABADO', 'FLOAT', 'POINT')
        campo.data.foreach_set('value', datos['acabado'])
    mat = bpy.data.materials.new(p['nombre'])
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    nodos = mat.node_tree.nodes
    base = nodos.get('Principled BSDF').inputs['Base Color']
    if p['atlas']:
        nodo = nodos.new('ShaderNodeTexImage')
        nodo.image = atlas
        mat.node_tree.links.new(nodo.outputs['Color'], base)
    elif 'color' in datos:
        colores = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        for i, vert in enumerate(colores.data):
            vert.color = (*datos['color'][3*i:3*i+3], 1.0)
        nodo = nodos.new('ShaderNodeVertexColor')
        nodo.layer_name = colores.name
        mat.node_tree.links.new(nodo.outputs['Color'], base)
    elif p['nombre'] == 'Rostro':
        base.default_value = (0.51, 0.89, 1, 1)
    mesh.materials.append(mat)
    return mesh


def animar(obj, pieza):
    for frame, pos, q, escala in pieza['claves']:
        orientar(obj, pos, q, escala)
        for canal in ('location', 'rotation_quaternion', 'scale'):
            obj.keyframe_insert(data_path=canal, frame=frame)


def actualizar_poses(fuente, archivo, solo_baston=False):
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    datos = json.loads(archivo.read_text(encoding='utf-8'))
    escena = bpy.context.scene
    inicio = next(frame for frame, nombre in datos['marcas'] if nombre == 'posesión')
    for frame, nombre in datos['marcas']:
        if not escena.timeline_markers.get(nombre):
            escena.timeline_markers.new(nombre, frame=frame)
    escena.frame_end = max(escena.frame_end, datos['marcas'][-1][0] + 30)
    for pieza in datos['piezas']:
        if solo_baston:
            if 'indices' in pieza:
                obj = bpy.data.objects[pieza['nombre']]
                obj.data = malla(pieza, None)
                orientar(obj, pieza['posicion'], pieza['rotacion'], pieza['escala'])
            if pieza['nombre'] != 'Corazón de jade':
                pieza['claves'] = [k for k in pieza['claves'] if k[0] >= inicio]
        if pieza['claves']:
            animar(bpy.data.objects[pieza['nombre']], pieza)
    escena.frame_set(1)
    bpy.context.preferences.filepaths.save_version = 3 if solo_baston else 1
    bpy.ops.wm.save_as_mainfile(filepath=str(fuente), compress=True)


def crear(fuente, archivo):
    if fuente.exists():
        raise FileExistsError(fuente)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    datos = json.loads(archivo.read_text(encoding='utf-8'))
    escena = bpy.context.scene
    escena.render.fps = 30
    escena.frame_end = datos['marcas'][-1][0] + 30
    atlas = bpy.data.images.load(str(fuente.with_name('referencia.png')))
    atlas.pack()
    objetos = []
    for p in datos['piezas']:
        mesh = malla(p, atlas) if 'indices' in p else None
        obj = bpy.data.objects.new(p['nombre'], mesh)
        escena.collection.objects.link(obj)
        objetos.append(obj)
        if 'padre' in p:
            obj.parent = objetos[p['padre']]
        if mesh:
            obj['pieza'] = p['nombre']
        else:
            obj.empty_display_size = 0.04
        obj.rotation_mode = 'QUATERNION'
        orientar(obj, p['posicion'], p['rotacion'], p['escala'])
        animar(obj, p)
    for frame, accion in datos['marcas']:
        escena.timeline_markers.new(accion, frame=frame)
    for i, (centro, radio) in enumerate(datos['zonas']):
        obj = bpy.data.objects.new(f'Contacto_{i:02}', None)
        escena.collection.objects.link(obj)
        obj.parent = bpy.data.objects['Punto de impacto']
        obj.location = xyz(centro)
        obj.empty_display_type = 'SPHERE'
        obj.empty_display_size = radio
        obj['contacto'] = i
    escena.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(fuente), compress=True)


def exportar(fuente, salida):
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    bpy.context.scene.frame_set(1)
    for obj in bpy.context.scene.objects:
        if 'contacto' in obj:
            obj['radio'] = obj.empty_display_size
    resultado = bpy.ops.export_scene.gltf(
        filepath=str(salida), check_existing=False, export_format='GLB',
        use_active_scene=True, export_yup=True, export_extras=True,
        export_attributes=True, export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True, export_materials='NONE',
        export_apply=True, export_animations=False, export_lights=False, export_cameras=False)
    if 'FINISHED' not in resultado:
        raise RuntimeError('Falló la exportación glTF')


modo, *rutas = sys.argv[sys.argv.index('--') + 1:]
if modo == 'comprobar':
    print('Blender', bpy.app.version_string, '· Python', sys.version.split()[0])
    bpy.ops.export_scene.gltf.get_rna_type()
elif modo == 'crear':
    crear(*map(Path, rutas))
elif modo in ('poses', 'baston'):
    actualizar_poses(*map(Path, rutas), solo_baston=modo == 'baston')
elif modo == 'exportar':
    exportar(*map(Path, rutas))
