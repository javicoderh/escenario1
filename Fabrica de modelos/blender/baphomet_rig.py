"""Montaje inicial del esqueleto sobre la escena de baphomet.py.

El armature es el control de pose editable. Los pivotes copian sus matrices
en la escena de trabajo. El GLB conserva la jerarquía rígida en guardia
y el juego resuelve las poses con el terreno de cada partida.
"""
import json
import sys
from pathlib import Path
import bpy
from mathutils import Matrix, Quaternion, Vector

base = Path(__file__).resolve().parents[1]
fuente = base / 'modelos/baphomet/modelo.blend'
if '--lote' in sys.argv:
    fuente = base.parent / '.preview/escenas/baphomet.blend'
datos = json.loads((base.parent / '.preview/escenas/baphomet.json').read_text(encoding='utf8'))
ficha = json.loads((base / 'modelos/baphomet/ficha.json').read_text(encoding='utf8'))
bpy.ops.wm.open_mainfile(filepath=str(fuente),load_ui=False,use_scripts=False)
scene = bpy.context.scene
if bpy.data.objects.get('Rig de Baphomet'):
    raise RuntimeError('La armadura ya existe. Se conservan las claves de edición.')
scene.frame_end = datos['fin']
for t,nombre in datos['marcas']:
    marker = scene.timeline_markers.get(nombre) or scene.timeline_markers.new(nombre)
    marker.frame = t

def xyz(p):
    return Vector((p[0],-p[2],p[1]))

def matriz(clave):
    frame,pos,q,scale = clave
    return Matrix.LocRotScale(xyz(pos),Quaternion((q[3],*xyz(q))),(scale[0],scale[2],scale[1]))

arm = bpy.data.armatures.new('Baphomet')
control = bpy.data.objects.new('Rig de Baphomet',arm)
control['solo_taller'] = True
scene.collection.objects.link(control)
arm.display_type = 'STICK'
bpy.context.view_layer.objects.active = control
control.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
reposos, huesos, locales = {}, {}, {}
for i,p in enumerate(datos['piezas']):
    if not p['claves']:
        continue
    nombre = p['nombre']
    local = matriz(p['claves'][0])
    # Los huesos de reposo son ortonormales. La escala animada de las
    # llamas permanece en la clave de pose.
    local = Matrix.LocRotScale(local.translation,local.to_quaternion(),(1,1,1))
    locales[i] = local.inverted()
    padre = p.get('padre')
    reposos[i] = reposos.get(padre,Matrix.Identity(4)) @ local
    bone = arm.edit_bones.new(nombre)
    huesos[i] = bone
    if padre in huesos:
        bone.parent = huesos[padre]
    bone.head = (0,0,0)
    largo = .038 if nombre.startswith(('Dedo','Garra','Falange','Ceja','Parpado','Comisura')) else .119
    bone.tail = (0,largo,0)
    bone.matrix = reposos[i]
    bone.use_deform = False
bpy.ops.object.mode_set(mode='OBJECT')
familias = {n:arm.collections.new(n) for n in ('Cuerpo','Manos','Rostro','Guadaña','Melena y paños')}
for i,p in enumerate(datos['piezas']):
    if i not in locales:
        continue
    nombre = p['nombre']
    obj = bpy.data.objects[nombre]
    obj.animation_data_clear()
    obj.matrix_basis = matriz(p['claves'][0])
    # Al exportar, se retira el control de taller y queda esta matriz local.
    obj.empty_display_size = .005
    constraint = obj.constraints.new('COPY_TRANSFORMS')
    constraint.name = 'Pose de taller'
    constraint.target = control
    constraint.subtarget = nombre
    pose = control.pose.bones[nombre]
    pose.rotation_mode = 'QUATERNION'
    familia = 'Cuerpo'
    if nombre.startswith(('Dedo','Garra','Falange','Mano')):
        familia = 'Manos'
    elif nombre.startswith(('Cabeza','Ceja','Quijada','Oreja','Comisura','Parpado','Corona')):
        familia = 'Rostro'
    elif nombre.startswith(('Asta','Engaste','Agarre','Punta','Punto de impacto','Ascua','Jirones')):
        familia = 'Guadaña'
    elif nombre.startswith(('Crin','Barba','Nuca','Faldon','ColaTela')):
        familia = 'Melena y paños'
    familias[familia].assign(pose.bone)
    previo = Quaternion()
    claves = []
    for clave in p['claves']:
        pos,q,escala = (locales[i] @ matriz(clave)).decompose()
        if q.dot(previo)<0:
            q.negate()
        previo = q
        claves.append((clave[0],pos,q,escala))
    for j,canal in enumerate(('location','rotation_quaternion','scale'),1):
        if all(max(abs(a-b) for a,b in zip(k[j],claves[0][j])) < 1e-6 for k in claves):
            setattr(pose,canal,claves[0][j])
            continue
        for k in claves:
            setattr(pose,canal,k[j])
            pose.keyframe_insert(data_path=canal,frame=k[0],group=nombre)

# Media luna de la mesa con el mismo frente curvo y velocidad del juego.
# El destello sale del punto 6/10 de la curva cúbica interior.
def proyectar():
    nombre='media luna'
    pausa=ficha['estandar']['estudios'][nombre]['hitos'][3][0]
    n=round(ficha['poses'][nombre]['duracion']*scene.render.fps)
    inicio=scene.timeline_markers[nombre].frame
    soltar=inicio+round(n*pausa)
    scene.frame_set(soltar)
    t=.6
    a,b,c,d=map(xyz,[(.104,-.109,0),(.47,.175,0),(1.224,.046,0),(1.072,-.82,0)])
    punto=(1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d
    origen=bpy.data.objects['Engaste'].matrix_world @ punto
    vertices,caras,colores=[],[],[]
    for i in range(37):
        s=i/18-1
        for j,u in enumerate([0,.52,.87,1]):
            vertices.append((s,-.57*s*s-.41*(1-s*s)*(1-u),.29*s-.05*(1-u)))
            colores.append([(.25,.002,0,1),(.95,.035,0,1),(1,.49,.018,1),(1,.92,.32,1)][j])
            k=i*4+j
            if j and i:
                caras.append((k-5,k-4,k,k-1))
    mesh=bpy.data.meshes.new('Media luna')
    mesh.from_pydata(vertices,[],caras)
    mesh.update()
    attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',[f for color in colores for f in color])
    mesh.materials.append(bpy.data.materials['brasa'])
    luna=bpy.data.objects.new('Media luna del taller',mesh)
    luna['solo_taller']=True
    scene.collection.objects.link(luna)
    for frame in range(soltar-1,inicio+n+2):
        dist=max(0,frame-soltar)*13.5/scene.render.fps
        u=min(1,dist/3.4)
        ancho=.37+2.31*u*u*(3-2*u)
        luna.location=origen+Vector((0,dist,(.93-origen.z)*min(1,dist/12)))
        luna.scale=(ancho,)*3
        luna.hide_viewport=luna.hide_render=frame<soltar or frame>inicio+n
        for ruta in ('location','scale','hide_viewport','hide_render'):
            luna.keyframe_insert(data_path=ruta,frame=frame)
proyectar()
scene.frame_set(1)
control.select_set(False)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(fuente),compress=True)
