"""Actualización de la guardia y los cortes tras prepararLote('baphomet').

Conserva las mallas y el rig de la escena. Las estelas de la mesa se hornean
en coordenadas de escena y sólo se dibujan en Blender. El juego toma las
muestras del engaste durante el combate, con el desnivel de la isla.
"""
import json
import math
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
escena = bpy.context.scene
control = bpy.data.objects['Rig de Baphomet']
if escena.get('tajos_de_baphomet'):
    raise RuntimeError('Los cortes ya están montados. Se conservan los cambios del taller.')

def xyz(p):
    return Vector((p[0],-p[2],p[1]))

def tono(c):
    return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1.,)

def iluminar():
    # En la primera edición la estrella y los iris se unieron en Ascuas.
    # El borde inferior de la estrella queda por encima de Z=0,065.
    ojos = bpy.data.objects['Ascuas'].data
    color = ojos.color_attributes['Color'].data
    if not any(v.co.z<.065 and color[v.index].color[0]>.95 for v in ojos.vertices):
        return
    for v in ojos.vertices:
        if v.co.z<.065:
            v.co.y+=.024
            c=color[v.index]
            c.color=tono('04ffdf' if c.color[1]<.65 else 'd2fff9')
    for nombre in ('Pupilas','MiradaL','MiradaR'):
        geo=bpy.data.objects[nombre].data
        for v in geo.vertices:
            v.co.y+=.024
            if nombre=='Pupilas':
                geo.color_attributes['Color'].data[v.index].color=tono('042225')

# Mantener las claves preexistentes fuera de los cuatro gestos y su combo.
rangos={}
for j,(inicio,nombre) in enumerate(datos['marcas']):
    if nombre=='reposo' or ficha['estandar']['estudios'][nombre]['tipo']!='ataque':
        continue
    fin=datos['marcas'][j+1][0]-1 if j+1<len(datos['marcas']) else datos['fin']
    rangos[nombre]=(inicio,fin)
cuadros={f for a,b in rangos.values() for f in range(a,b+1)}

def actualizar_claves():
    for p in datos['piezas']:
        if not p['claves']:
            continue
        pose=control.pose.bones[p['nombre']]
        bone=pose.bone
        inv=bone.matrix_local.inverted()
        if bone.parent:
            inv=inv @ bone.parent.matrix_local
        previo=Quaternion()
        for frame,pos,q,s in p['claves']:
            loc=Matrix.LocRotScale(xyz(pos),Quaternion((q[3],*xyz(q))),(s[0],s[2],s[1]))
            x,r,escala=(inv @ loc).decompose()
            if r.dot(previo)<0:
                r.negate()
            previo=r
            if frame not in cuadros:
                continue
            pose.location=x
            pose.rotation_quaternion=r
            pose.scale=escala
            for campo in ('location','rotation_quaternion','scale'):
                pose.keyframe_insert(data_path=campo,frame=frame,group=p['nombre'])

# Sólo pasa por el archivo de trabajo. La luz y las partículas usan GLSL.
def hornear():
    ventanas={'siega':(.41,.68),'retorno':(.33,.65),'verdugo':(.46,.64),'media luna':(.5,.72)}
    combo=('siega','retorno','verdugo')
    def separar(nombre,t):
        if nombre!='combo de guadaña':
            return nombre,t
        segundos=t*ficha['poses'][nombre]['duracion']
        for gesto in combo:
            dur=ficha['poses'][gesto]['duracion']
            if segundos<=dur:
                return gesto,segundos/dur
            segundos-=dur
        return combo[-1],1.

    marcos={}
    for frame in sorted(cuadros):
        escena.frame_set(frame)
        marcos[frame]=bpy.data.objects['Engaste'].matrix_world.copy()
    # El primer cuerpo va de granate a blanco. El segundo es un hilo
    # turquesa independiente, separado del filo por un canal transparente.
    bandas=[(.25,'431121'),(.38,'ff3c09'),(.59,'ffad15'),(.72,'ffffbd'),
            (.76,'fffff2'),(.79,'431121'),(.85,'00eaca'),(.881,'baffff')]
    n=24
    caras=[]
    for i in range(n-1):
        for j in (0,1,2,3,4,6):
            k=i*8+j
            caras.append((k,k+1,k+9,k+8))
    geo=bpy.data.meshes.new('Pinceladas')
    geo.from_pydata([(0,0,0)]*(8*n),[],caras)
    geo.update()
    attr=geo.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    for k,v in enumerate(attr.data):
        v.color=tono(bandas[k%8][1])
    geo.materials.append(bpy.data.materials['brasa'])
    obj=bpy.data.objects.new('Estela de la guadaña',geo)
    escena.collection.objects.link(obj)
    obj['solo_taller']=True
    obj.shape_key_add(name='Reposo')
    for nombre,(inicio,fin) in rangos.items():
        for frame in range(inicio,fin+1):
            accion,t=separar(nombre,(frame-inicio)/(fin-inicio))
            a,b=ventanas[accion]
            if t<=a-.07 or t>=b+.135:
                continue
            pesado=accion=='verdugo'
            dur=ficha['poses'][accion]['duracion']
            ultimo=frame-30*dur*max(0,t-b-.035)
            primero=frame-30*dur*min(t-a+.1,.293 if pesado else .26)
            fuerza=min(1,(t-a+.07)/.095,(b+.135-t)/.147)
            clave=obj.shape_key_add(name=f'{accion} {frame}',from_mix=False)
            for j in range(n):
                u=j/(n-1)
                muestra=max(inicio,min(fin,ultimo*(1-u)+primero*u))
                i=math.floor(muestra)
                mat=marcos[i].lerp(marcos[min(fin,i+1)],muestra-i)
                raiz=mat @ xyz((.02,-1.63 if pesado else -1.35,0))
                borde=mat @ xyz((1.018,-.65,0) if pesado else (.71,-.006,0))
                peso=(1-u**2)*fuerza*(.48+.52*min(1,u/.17))
                onda=math.sin(21*u-6*t)+.47*math.sin(48*u+11*t)
                for h,(v,_) in enumerate(bandas):
                    y=v+onda*(.092 if h<2 else .016)
                    clave.data[j*8+h].co=borde+(borde-raiz)*((y-.75)/.75*peso)
            for f,k in ((frame-1,0.),(frame,1.),(frame+1,0.)):
                clave.value=k
                clave.keyframe_insert(data_path='value',frame=f)
    # La media luna sigue naciendo en el mismo parámetro del filo.
    nombre='media luna'
    ini,fin=rangos[nombre]
    soltar=ini+round((fin-ini)*ficha['estandar']['estudios'][nombre]['hitos'][3][0])
    t=.6
    a,b,c,d=map(xyz,[(.104,-.109,0),(.47,.175,0),(1.224,.046,0),(1.072,-.82,0)])
    origen=marcos[soltar] @ ((1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d)
    luna=bpy.data.objects['Media luna del taller']
    for frame in range(soltar-1,fin+2):
        dist=max(0,frame-soltar)*13.5/escena.render.fps
        luna.location=origen+Vector((0,dist,(.93-origen.z)*min(1,dist/12)))
        luna.keyframe_insert(data_path='location',frame=frame)

iluminar()
actualizar_claves()
hornear()
escena['tajos_de_baphomet']=True
escena.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(fuente),compress=True)
