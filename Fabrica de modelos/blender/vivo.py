"""Vista del chamán en una sesión independiente, con datos vinculados de solo lectura."""
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def encuadrar():
    for area in bpy.context.screen.areas:
        if area.type != 'VIEW_3D':
            continue
        vista = area.spaces.active
        vista.overlay.show_overlays = False
        vista.shading.type = 'SOLID'
        vista.shading.color_type = 'TEXTURE'
        vista.shading.show_specular_highlight = False
        vista.shading.show_object_outline = False
        vista.shading.show_backface_culling = True
        vista.shading.background_type = 'VIEWPORT'
        vista.shading.background_color = (.025, .043, .055)
        region = vista.region_3d
        region.view_perspective = 'ORTHO'
        # El frente -Z de Three.js apunta a +Y en escena.py.
        region.view_rotation = Vector((0, -1, 0)).to_track_quat('-Z', 'Y')
        region.view_location = (0, 0, 1.14)
        region.view_distance = 2.05 * max(1, area.width / max(1, area.height))


def mostrar_colores(escena, pintura, copias):
    # Workbench usa un único modo de color. Activar el atlas y representar
    # los colores planos de los adornos mediante una paleta local en memoria.
    paleta = pintura.node_tree.nodes.active.image
    tonos = {}
    superficies = []
    for obj in list(escena.objects):
        if obj.type != 'MESH' or not obj.active_material:
            continue
        malla = obj.data
        material = obj.active_material
        nodos = material.node_tree.nodes
        atlas = next((n for n in nodos if n.type == 'TEX_IMAGE' and n.image), None)
        if atlas:
            nodos.active = atlas
            continue
        colores = malla.color_attributes.active_color
        if not colores or colores.domain != 'POINT' or malla.uv_layers:
            base = nodos.get('Principled BSDF')
            if base:
                material.diffuse_color = base.inputs['Base Color'].default_value
            continue
        indices = [tonos.setdefault(tuple(c.color), len(tonos)) for c in colores.data]
        superficies.append((obj, indices))
    ancho = max(1, len(tonos))
    if paleta.size[0] != ancho:
        paleta.scale(ancho, 1)
    for obj, indices in superficies:
        # Un material vinculado no puede apuntar a una imagen local.
        # Solo la copia de vista recibe la paleta. Su padre conserva la animación.
        grupo = next(g for g in obj.users_collection if not g.library)
        copia = obj.copy()
        copia.data = malla = obj.data.copy()
        copias.extend((copia, malla))
        copia.data.materials[0] = pintura
        grupo.objects.unlink(obj)
        grupo.objects.link(copia)
        uv = malla.uv_layers.new(name='Vista')
        uv.data.foreach_set('uv', [v for b in malla.loops
                                   for v in ((indices[b.vertex_index] + .5) / ancho, .5)])
    pixeles = [canal for tono in tonos for canal in tono]
    paleta.pixels[:len(pixeles)] = pixeles
    paleta.update()


def ajustar_tinta(escena, _):
    for o in escena.objects:
        if 'ancho_tinta' in o:
            o.modifiers['Tinta'].strength = -o['ancho_tinta'] * escena.grosor_tinta
            o.hide_viewport = escena.grosor_tinta == 0


def contornos(escena, material, copias):
    # Workbench muestra una envolvente de normales invertidas. Es local a
    # este visor y respeta los mismos espesores por pieza que el GLSL.
    for o in list(escena.objects):
        if o.type != 'MESH' or not o.get('grosor'):
            continue
        g = o.data.copy()
        g.materials.clear()
        g.materials.append(material)
        g.flip_normals()
        borde = bpy.data.objects.new('Tinta · ' + o.name, g)
        copias.extend((borde, g))
        borde.parent = o
        borde['ancho_tinta'] = o['grosor']
        grupo = next(c for c in o.users_collection if not c.library)
        grupo.objects.link(borde)
        mod = borde.modifiers.new('Tinta', 'DISPLACE')
        mod.direction = 'NORMAL'
        mod.mid_level = 0
    ajustar_tinta(escena, None)


class Vista:
    def __init__(self, fuente):
        self.fuente = fuente
        self.firma = self.leer_firma()
        self.pendiente = None
        self.estado = 'En vivo'
        self.tinta = bpy.data.materials.new('Tinta del chamán')
        self.tinta.diffuse_color = (.008, .005, .013, 1)
        self.tinta.use_backface_culling = True
        self.pintura = bpy.data.materials.new('Colores del chamán')
        nodos = self.pintura.node_tree.nodes
        nodo = nodos.new('ShaderNodeTexImage')
        nodo.image = bpy.data.images.new('Paleta del chamán', 1, 1, float_buffer=True)
        nodo.interpolation = 'Closest'
        nodos.active = nodo
        self.escena = bpy.data.scenes.new('Chamán orco · Vista en vivo')
        self.escena.render.engine = 'BLENDER_WORKBENCH'
        self.copias = []
        self.cuerpo = bpy.data.collections.new('Cuerpo')
        self.equipo = bpy.data.collections.new('Alas, bastón y espíritus')
        for grupo in (self.cuerpo, self.equipo):
            self.escena.collection.children.link(grupo)
            grupo.hide_select = True
        bpy.context.window.scene = self.escena
        self.sincronizar(inicial=True)
        encuadrar()

    def leer_firma(self):
        archivo = self.fuente.stat()
        return archivo.st_mtime_ns, archivo.st_size

    def sincronizar(self, inicial=False):
        with bpy.data.libraries.load(str(self.fuente), link=True) as (datos, destino):
            if 'Chamán orco' not in datos.objects or not datos.scenes:
                raise ValueError('Falta la escena del chamán')
            clave = (datos.scenes[0], str(self.fuente))
            if clave not in bpy.data.scenes:
                destino.scenes = datos.scenes[:1]
        if not inicial:
            # Las mallas pueden conservar su nombre aunque se renombre la escena.
            # reload invalida las referencias Python a los datos vinculados.
            bpy.data.scenes[clave].library.reload()
        original = bpy.data.scenes[clave]
        raiz = original.objects.get('Chamán orco')
        if not raiz or raiz.is_missing:
            raise ValueError('Falta el grupo Chamán orco')

        # Recorrer desde la raíz evita mostrar cámaras, luces u otros modelos.
        def vincular(obj, grupo):
            if 'contacto' in obj:
                return
            if obj.name in ('Arma principal', 'Guardián', 'Zorro ígneo', 'WingArmL', 'WingArmR'):
                grupo = self.equipo
            grupo.objects.link(obj)
            for hijo in obj.children:
                vincular(hijo, grupo)

        if self.copias:
            bpy.data.batch_remove(ids=self.copias)
            self.copias.clear()
        for grupo in (self.cuerpo, self.equipo):
            for obj in list(grupo.objects):
                grupo.objects.unlink(obj)
        vincular(raiz, self.cuerpo)
        escena = self.escena
        mostrar_colores(escena, self.pintura, self.copias)
        contornos(escena, self.tinta, self.copias)
        escena.frame_start = original.frame_start
        escena.frame_end = original.frame_end
        escena.render.fps = original.render.fps
        escena.timeline_markers.clear()
        for marca in original.timeline_markers:
            escena.timeline_markers.new(marca.name, frame=marca.frame)
        escena.frame_set(escena.frame_current, subframe=escena.frame_subframe)

    def comprobar(self):
        # Si se abre otro archivo, Blender también retira el temporizador.
        if bpy.context.scene != self.escena or bpy.context.mode != 'OBJECT':
            return .5
        estado = self.estado
        try:
            firma = self.leer_firma()
            if firma != self.firma:
                # Esperar dos lecturas iguales para no recargar a mitad de un guardado.
                if firma != self.pendiente or not firma[1]:
                    self.pendiente = firma
                    return .25
                self.sincronizar()
                self.firma = firma
                self.pendiente = None
                print('Chamán actualizado', flush=True)
            self.estado = 'En vivo'
        except (OSError, RuntimeError, ValueError, KeyError) as error:
            if self.estado == 'En vivo':
                print('Esperando el modelo:', error, flush=True)
            self.estado = 'Esperando el modelo'
        if estado != self.estado and bpy.context.screen:
            for area in bpy.context.screen.areas:
                if area.type == 'VIEW_3D':
                    area.tag_redraw()
        return .3 if self.estado == 'En vivo' else 1.0


def iniciar(fuente):
    bpy.types.Scene.grosor_tinta = bpy.props.FloatProperty(
        name='Tinta', default=1, min=0, max=2.5, precision=2,
        description='Grosor de los contornos en esta vista', update=ajustar_tinta)
    visor = Vista(fuente)

    def cabecera(self, contexto):
        if contexto.scene == visor.escena:
            fila = self.layout.row(align=True)
            fila.label(text='Chamán · ' + visor.estado, icon='LINKED')
            fila.prop(visor.equipo, 'hide_viewport', text='Solo cuerpo', toggle=True)
            control = fila.row()
            control.ui_units_x = 7
            control.prop(visor.escena, 'grosor_tinta', slider=True)

    def retirar_cabecera(_):
        bpy.types.VIEW3D_HT_header.remove(cabecera)
        del bpy.types.Scene.grosor_tinta

    bpy.types.VIEW3D_HT_header.prepend(cabecera)
    bpy.app.handlers.load_pre.append(retirar_cabecera)
    bpy.app.timers.register(visor.comprobar, first_interval=.3)
    if not bpy.app.background:
        def confirmar():
            import gpu
            print('Visor activo ·', gpu.platform.backend_type_get(), '·',
                  visor.escena.render.engine, '·', visor.estado, flush=True)
        bpy.app.timers.register(confirmar, first_interval=20)
    print('Vista en vivo del chamán ·', fuente, flush=True)
    return visor


if __name__ == '__main__':
    iniciar(Path(sys.argv[sys.argv.index('--') + 1]).resolve())
