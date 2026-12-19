"""Arco de agua del chamán y sus claves relativas al aro del bastón."""
import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.geometry import interpolate_bezier


ATAQUES = ('barrido', 'martillo', 'ascendente', 'estocada', 'remate')
NOMBRE = 'Slash de agua'
ESPUMA, AGUA, REFLEJO = range(3)


def perfil():
    # Secciones del dibujo en píxeles. De la orilla cóncava a la convexa:
    # ribete, azul, reflejo turquesa, azul y filo exterior.
    filas = [
        [(72,951)] * 6,
        [(176,929), (176,940), (176,945), (176,947), (176,953), (176,963)],
        [(408,890), (408,908), (408,924), (408,934), (408,954), (408,978)],
        [(645,842), (651,868), (665,897), (671,920), (689,953), (694,984)],
        [(780,807), (793,830), (824,867), (844,905), (890,950), (905,984)],
        [(861,761), (879,782), (915,835), (948,879), (1004,929), (1032,961)],
        [(917,688), (940,706), (978,774), (1028,806), (1079,860), (1114,879)],
        [(958,603), (978,614), (1019,681), (1065,710), (1117,751), (1154,762)],
        [(977,522), (995,531), (1039,579), (1075,604), (1132,627), (1167,633)],
        [(974,481), (984,483), (1030,507), (1052,512), (1126,527), (1162,529)],
        [(966,463), (966,463), (1003,460), (1003,460), (1104,454), (1146,454)],
    ]
    # Muestreo de las seis curvas con el mismo parámetro transversal.
    def tramos(columna):
        p = [Vector((*fila[columna], 0)) for fila in filas]
        salida = []
        for j, (a, b) in enumerate(zip(p, p[1:])):
            anterior = p[max(0,j-1)]
            siguiente = p[min(len(p)-1,j+2)]
            for v in interpolate_bezier(a, a+(b-anterior)/6, b-(siguiente-a)/6, b, 6)[:-1]:
                salida.append((v.x, v.y))
        return salida + [filas[-1][columna]]

    puntos, caras, superficies = [], [], []
    indices, contorno = {}, {}
    def vertice(p, alto):
        if p not in indices:
            indices[p] = len(puntos)
            x, y = p
            # Origen en el cuello de la ola. X sigue el barrido. Z mira al mango.
            dx, dy = (x-1068)/1000, (525-y)/1000
            puntos.append((.848*dx+.53*dy, -alto, -.53*dx+.848*dy))
        return indices[p]

    def cara(bucle, material):
        ids = list(dict.fromkeys(bucle))
        if len(ids) < 3:
            return
        caras.append(ids)
        superficies.append(material)
        for a,b in zip(ids, ids[1:] + ids[:1]):
            llave = tuple(sorted((a,b)))
            if llave in contorno:
                del contorno[llave]
            else:
                contorno[llave] = material

    anterior = None
    for i, fila in enumerate(zip(*(tramos(c) for c in range(6)))):
        peso = min(1, i/24)
        actual = [vertice(p, .002 + h*peso) for p,h in
                  zip(fila, (0,.012,.033,.039,.018,0))]
        if anterior:
            for k, tono in enumerate((ESPUMA, AGUA, REFLEJO, AGUA, ESPUMA)):
                cara([anterior[k], anterior[k+1], actual[k+1], actual[k]], tono)
        anterior = actual

    # Los rizos y la aguja se unen al cuerpo por el mismo borde, sin planos
    # superpuestos. Las cúbicas conservan las dos entradas finas de la espuma.
    def curva(inicio, *segmentos):
        a = Vector((*inicio, 0))
        ids = [vertice(inicio, .004)]
        for x1,y1,x2,y2,x3,y3 in segmentos:
            b,c,d = Vector((x1,y1,0)), Vector((x2,y2,0)), Vector((x3,y3,0))
            for v in interpolate_bezier(a,b,c,d,9)[1:-1]:
                ids.append(vertice((v.x,v.y), .005))
            ids.append(vertice((x3,y3), .005))
            a = d
        return ids

    arco = curva((1104,454), (1060,404,931,439,966,463))
    cara([anterior[1], anterior[2], *arco], AGUA)
    cresta = curva((966,463),
        (963,478,931,474,929,448), (893,436,868,461,890,483),
        (894,487,901,488,905,486), (888,514,832,495,838,451),
        (842,417,883,393,928,407), (920,403,910,401,901,402),
        (896,365,971,324,1021,391), (1019,386,1016,381,1012,377),
        (1020,375,1033,376,1044,382))
    lengua = curva((1044,382), (1069,397,1090,425,1104,454))
    cara(cresta + lengua[1:] + arco[1:-1], ESPUMA)
    corte = curva((1044,382), (1030,337,1000,291,978,266),
                  (1034,316,1086,400,1104,454))
    cara(corte + lengua[-2:0:-1], AGUA)
    punta = curva((1044,382), (1036,377,1030,374,1024,373),
                  (1004,313,957,246,914,210), (1044,284,1104,333,1146,454))
    cara(punta + corte[:0:-1], ESPUMA)

    n = len(puntos)
    puntos += [(x,-y,z) for x,y,z in puntos]
    caras += [[i+n for i in reversed(c)] for c in caras]
    superficies *= 2
    for (a,b), tono in contorno.items():
        caras.append([a,b,b+n,a+n])
        superficies.append(tono)
    return puntos, caras, superficies


def modelar(escena):
    puntos, caras, superficies = perfil()
    mesh = bpy.data.meshes.new('Ola · doble filo y espuma')
    mesh.from_pydata(puntos, [], caras)
    for nombre, color in [('Espuma', (.96,.985,1)), ('Azul ultramar', (.002,.009,1)),
                          ('Turquesa', (0,.925,1))]:
        mat = bpy.data.materials.new('Ola · ' + nombre)
        mat.diffuse_color = (*color, 1)
        base = mat.node_tree.nodes.get('Principled BSDF')
        base.inputs['Base Color'].default_value = mat.diffuse_color
        base.inputs['Emission Color'].default_value = mat.diffuse_color
        base.inputs['Emission Strength'].default_value = .85
        mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index', superficies)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts)>4])
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = bpy.data.objects.new(NOMBRE, mesh)
    escena.collection.objects.link(obj)
    obj.parent = escena.objects['Punto de impacto']
    obj.rotation_mode = 'QUATERNION'
    obj['slash_agua'] = True
    obj['referencia'] = 'Arco angular de agua con espuma.png'
    return obj


# Plano de la ola, dirección al cruzar el objetivo, largo y curvatura.
# La estocada levanta la cresta por encima del aro durante el avance corto.
GESTOS = {
    'barrido':   ((0,-.32,-1), (1,0,.11), 1.83, 1.36),
    'martillo':  ((-1,-.32,0), (.12,.16,-1), 1.61, 1.22),
    'ascendente': ((.8,.14,.64), (-.67,0,.8), 1.74, 1.30),
    'estocada':  ((.56,-.82,.32), (.62,.78,.12), 1.24, .98),
    'remate':    ((0,-.22,-1), (1,.1,-.12), 2.16, 1.52),
}


def suave(t):
    t = max(0, min(1,t))
    return t*t*(3-2*t)


def animar(escena, obj):
    # Sólo se crean claves en el agua. Las poses del bastón se leen de la
    # escena abierta, incluyendo las correcciones manuales del animador.
    actual = escena.frame_current
    tomas = [(nombre, escena.timeline_markers[nombre].frame)
             for nombre in ATAQUES if escena.timeline_markers.get(nombre)]
    secuencia = escena.timeline_markers.get('combo de bastón')
    if secuencia:
        for i, nombre in enumerate(('barrido', 'ascendente', 'estocada', 'remate')):
            tomas.append((nombre, secuencia.frame + 30*i))
    for nombre, inicio in tomas:
        normal, impulso, largo, ancho = GESTOS[nombre]
        marcos = {}
        for f in range(4,24):
            escena.frame_set(inicio+f)
            marcos[f] = obj.parent.matrix_world.copy()
        ultima = None
        for f in range(8,24):
            foco = marcos[f]
            recorrido = foco.translation - marcos[f-4].translation
            peso = .34 if nombre == 'estocada' else .78
            x = Vector(impulso).normalized().lerp(recorrido.normalized(), peso).normalized()
            arriba = Vector(normal).cross(x).normalized()
            x = (x + .15*arriba).normalized()
            lateral = arriba.cross(x).normalized()
            marco = Matrix((x, lateral, x.cross(lateral))).transposed()
            q = foco.to_quaternion().inverted() @ marco.to_quaternion()
            if ultima and q.dot(ultima) < 0:
                q.negate()
            ultima = q
            entrada, salida = suave((f-8)/5), suave((23-f)/6)
            obj.rotation_quaternion = q
            obj.scale = (largo*entrada*salida, entrada*salida,
                         ancho*suave((f-8)/6)*salida**1.5)
            for canal in ('rotation_quaternion', 'scale'):
                obj.keyframe_insert(data_path=canal, frame=inicio+f)
    escena.frame_set(actual)


def instalar(escena):
    anterior = escena.objects.get('Estela del bastón')
    if anterior and anterior.get('estela_vista'):
        bpy.data.objects.remove(anterior, do_unlink=True)
    obj = escena.objects.get(NOMBRE) or modelar(escena)
    animar(escena, obj)


def exportar(escena, obj):
    # El GLB del chamán es estático. Empaquetamos únicamente las claves del
    # agua relativas al aro, para que el juego pueda parar el gesto al contacto.
    for nombre in ATAQUES:
        if not escena.timeline_markers.get(nombre):
            continue
        inicio = escena.timeline_markers[nombre].frame
        pista = []
        for f in range(8,24):
            escena.frame_set(inicio+f)
            x,y,z = obj.location
            q = obj.rotation_quaternion
            sx,sy,sz = obj.scale
            pista.extend((x,z,-y, q.x,q.z,-q.y,q.w, sx,sz,sy))
        obj[nombre] = pista
    escena.frame_set(1)
    obj.animation_data_clear()
    obj.matrix_basis = Matrix.Identity(4)
    # Un único material en el juego, con las bandas pintadas por cara en Blender.
    mesh = obj.data
    pintura = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER')
    for cara in mesh.polygons:
        tono = mesh.materials[cara.material_index].diffuse_color
        for i in cara.loop_indices:
            pintura.data[i].color = tono
    mesh.materials.clear()
