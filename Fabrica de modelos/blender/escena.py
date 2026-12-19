"""Puente de geometría de la fábrica. Se ejecuta dentro del Python de Blender."""
import json
import sys
from pathlib import Path
import bpy
from mathutils import Quaternion

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
import slash_agua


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
    if p['atlas'] or (('tono' in p or p.get('taller')) and 'uv' in datos):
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
    elif 'tono' in p:
        base.default_value = (*p['tono'], 1)
        mat.diffuse_color = base.default_value
    elif p['nombre'] == 'Rostro':
        base.default_value = (0.51, 0.89, 1, 1)
    mesh.materials.append(mat)
    return mesh


def animar(obj, pieza):
    for frame, pos, q, escala in pieza['claves']:
        orientar(obj, pos, q, escala)
        for canal in ('location', 'rotation_quaternion', 'scale'):
            obj.keyframe_insert(data_path=canal, frame=frame)


def activar_clave(clave, f):
    for instante, valor in ((f-1,0), (f,1), (f+1,0)):
        clave.value = valor
        clave.keyframe_insert(data_path='value', frame=instante)


def dibujar_efectos(escena, datos):
    # Las llamas son una guía de Workbench. El agua sí se exporta al juego.
    for actual in list(escena.objects):
        if actual.get('estela_vista'):
            bpy.data.objects.remove(actual, do_unlink=True)
    aura = datos['aura']
    indices = aura['indices']
    caras = [indices[i:i+3] for i in range(0,len(indices),3)]
    m = bpy.data.meshes.new('Fuego de jade')
    m.from_pydata([(0,0,0)] * (len(aura['color'])//3), [], caras + [c[::-1] for c in caras])
    colores = m.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, vert in enumerate(colores.data):
        vert.color = (*aura['color'][i*3:i*3+3], 1.0)
    mat = bpy.data.materials.new('Jade luminoso')
    nodo = mat.node_tree.nodes.new('ShaderNodeVertexColor')
    nodo.layer_name = 'Color'
    mat.node_tree.links.new(nodo.outputs['Color'], mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    m.materials.append(mat)
    obj = bpy.data.objects.new('Llamas de posesión', m)
    escena.collection.objects.link(obj)
    obj.parent = escena.objects['Punto de impacto']
    obj['estela_vista'] = True
    obj.hide_render = True
    obj.shape_key_add(name='Reposo')
    for f, puntos in aura['muestras']:
        clave = obj.shape_key_add(name=f'Llama {f}', from_mix=False)
        for i in range(0,len(puntos),3):
            clave.data[i//3].co = xyz(puntos[i:i+3])
        activar_clave(clave,f)

    slash_agua.instalar(escena)


def actualizar_poses(fuente, archivo, solo_baston=False, combate=False):
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    datos = json.loads(archivo.read_text(encoding='utf-8'))
    escena = bpy.context.scene
    inicio = next(frame for frame, nombre in datos['marcas'] if nombre == 'posesión')
    for frame, nombre in datos['marcas']:
        if not escena.timeline_markers.get(nombre):
            escena.timeline_markers.new(nombre, frame=frame)
    escena.frame_end = max(escena.frame_end, datos['fin'])
    if combate:
        rangos = [(frame, frame + (120 if nombre == 'combo de bastón' else 30))
                  for frame, nombre in datos['marcas']
                  if nombre in slash_agua.ATAQUES or nombre == 'combo de bastón']
    for pieza in datos['piezas']:
        if combate:
            pieza['claves'] = [k for k in pieza['claves'] if any(a <= k[0] <= b for a,b in rangos)]
        if solo_baston:
            if 'indices' in pieza:
                obj = bpy.data.objects[pieza['nombre']]
                obj.data = malla(pieza, None)
                orientar(obj, pieza['posicion'], pieza['rotacion'], pieza['escala'])
            if pieza['nombre'] != 'Corazón de jade':
                pieza['claves'] = [k for k in pieza['claves'] if k[0] >= inicio]
        if pieza['claves']:
            animar(bpy.data.objects[pieza['nombre']], pieza)
    if combate:
        slash_agua.instalar(escena)
        escena.frame_set(escena.timeline_markers['combo de bastón'].frame)
        bpy.context.preferences.filepaths.save_version = 0
    else:
        dibujar_efectos(escena, datos)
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
    escena.frame_end = datos['fin']
    atlas = bpy.data.images.load(str(fuente.with_name(datos.get('referencia', 'referencia.png'))))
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
            if p.get('taller'):
                obj['atlas'] = p['atlas']
                obj['luz'] = p['luz']
            if 'grosor' in p:
                obj['grosor'] = p['grosor']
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
    if 'aura' in datos:
        dibujar_efectos(escena, datos)
    else:
        # Lámina lateral editable, fuera de la jerarquía y del GLB.
        hoja = bpy.data.objects.new('Lámina de trabajo', None)
        escena.collection.objects.link(hoja)
        hoja.empty_display_type = 'IMAGE'
        hoja.data = atlas
        hoja.empty_display_size = 3.2
        hoja.location = (2.55, 0.5, 1)
        hoja.rotation_euler.x = 1.570796327
        hoja.hide_render = True
        hoja['solo_taller'] = True
        escena.unit_settings.system = 'METRIC'
    escena.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(fuente), compress=True)


def exportar(fuente, salida, taller=False):
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    bpy.context.scene.frame_set(1)
    for obj in list(bpy.context.scene.objects):
        if obj.get('estela_vista') or obj.get('solo_taller'):
            bpy.data.objects.remove(obj, do_unlink=True)
            continue
        if obj.get('slash_agua'):
            slash_agua.exportar(bpy.context.scene, obj)
        if taller:
            obj['pieza'] = obj.name
            if obj.type == 'MESH' and obj.active_material and not obj.data.color_attributes:
                mat = obj.active_material
                base = mat.node_tree.nodes.get('Principled BSDF') if mat.node_tree else None
                color = base.inputs['Base Color'].default_value if base else mat.diffuse_color
                obj['tono'] = list(color[:3])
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
elif modo == 'slash':
    bpy.ops.wm.open_mainfile(filepath=rutas[0], load_ui=False, use_scripts=False)
    slash_agua.instalar(bpy.context.scene)
    bpy.context.preferences.filepaths.save_version = 4
    bpy.ops.wm.save_as_mainfile(filepath=rutas[0], compress=True)
elif modo == 'hunter':
    from hunter import integrar
    integrar(*map(Path, rutas), malla=malla, orientar=orientar, animar=animar)
elif modo == 'nigromante':
    from nigromante import integrar
    integrar(*map(Path, rutas), malla=malla, orientar=orientar, animar=animar)
elif modo in ('poses', 'baston', 'combate'):
    actualizar_poses(*map(Path, rutas), solo_baston=modo == 'baston', combate=modo == 'combate')
elif modo in ('exportar', 'exportar-taller'):
    exportar(*map(Path, rutas), taller=modo == 'exportar-taller')
