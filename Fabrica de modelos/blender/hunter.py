"""Aplicar equipo, pelaje y movimientos sobre las dos escenas editables."""
import bpy
import json
from math import pi


def integrar(fuente, archivo, *, malla, orientar, animar):
    datos = json.loads(archivo.read_text(encoding='utf-8'))
    bpy.ops.wm.open_mainfile(filepath=str(fuente), load_ui=False, use_scripts=False)
    escena = bpy.context.scene
    actual = escena.frame_current
    lobo = fuente.parent.name == 'wargo'
    objetos = []
    for frame, nombre in datos['marcas']:
        if nombre not in escena.timeline_markers:
            escena.timeline_markers.new(nombre, frame=frame)
    escena.frame_end = max(datos['fin'], escena.frame_end)
    for p in datos['piezas']:
        nombre = p['nombre']
        padre = objetos[p['padre']] if 'padre' in p else None
        obj = escena.objects.get(nombre)
        actualizar = lobo or obj is None or nombre.startswith((
            'Quiver', 'Bow', 'Hilo solar', 'Plumas del carcaj', 'Destello solar',
            'Estela de agua', 'Ola ·', 'UpperArmR', 'ForearmR', 'HandR'))
        if actualizar:
            geo = malla(p, None) if 'indices' in p else None
            if obj is None:
                obj = bpy.data.objects.new(nombre, geo)
                escena.collection.objects.link(obj)
            elif geo:
                obj.data = geo
            obj.parent = padre
            obj.rotation_mode = 'QUATERNION'
            orientar(obj,p['posicion'],p['rotacion'],p['escala'])
            if geo:
                obj['pieza'],obj['atlas'],obj['luz'] = nombre,p['atlas'],p['luz']
                if lobo and padre.name in ('Pecho','Grupa','Lomo','Gorguera','Penacho'):
                    # Subpelo oscuro y luz fría sobre las crestas en el eje Z de Blender.
                    colores = geo.color_attributes['Color'].data
                    for vert in geo.vertices:
                        k = max(-.26,min(.27,vert.co.z))
                        r,g,b,a = colores[vert.index].color
                        colores[vert.index].color = (r*(1+k),g*(1+k),b*(1.04+k),a)
            else:
                obj.empty_display_size = .023
            animar(obj,p)
        objetos.append(obj)
    if lobo:
        for lado in ('D','I'):
            resto = escena.objects.get('Raíz delantera '+lado+' · luz')
            if resto:
                resto['solo_taller'] = True
                resto.hide_render = True
                resto.hide_set(True)
        hoja = escena.objects.get('Lámina de trabajo')
        if hoja:
            imagen = bpy.data.images.load(str(fuente.with_name('referencia.png')))
            imagen.pack()
            hoja.data = imagen
    ficha = json.loads(fuente.with_name('ficha.json').read_text(encoding='utf-8'))
    for i,(nombre,ruta) in enumerate(ficha['laminas'].items()):
        if nombre == 'Diseño anterior' or 'Lámina · '+nombre in escena.objects:
            continue
        carpeta = fuente.parents[2]/'referencias'
        archivo = carpeta/ruta
        if not archivo.is_file():
            archivo = carpeta/'Referencias ya usadas'/ruta
        imagen = bpy.data.images.load(str(archivo), check_existing=True)
        imagen.filepath = bpy.path.relpath(imagen.filepath)
        hoja = bpy.data.objects.new('Lámina · '+nombre,None)
        escena.collection.objects.link(hoja)
        hoja.empty_display_type = 'IMAGE'
        hoja.data = imagen
        hoja.empty_display_size = 2.7
        hoja.location = (-2.6,.35+i*.02,1.19)
        hoja.rotation_euler.x = pi/2
        hoja.hide_render = True
        hoja['solo_taller'] = True
        hoja.hide_set(True)
    escena.frame_set(actual)
    bpy.context.preferences.filepaths.save_version = 3
    bpy.ops.wm.save_as_mainfile(filepath=str(fuente),compress=True)
