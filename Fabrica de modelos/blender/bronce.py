"""Construcción inicial de Bronce. Abrir modelo.blend para las ediciones posteriores.
Blender en segundo plano, con la raíz del proyecto como directorio de trabajo.
El argumento tras -- es el JSON de transformaciones generado por postura().
"""
import json
import sys
from math import cos, sin, atan2, pi, tau
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector as V, Quaternion

folder = Path(__file__).resolve().parents[1] / 'modelos' / 'bronce'
target = folder / 'modelo.blend'
if target.exists():
    raise FileExistsError('Conservar el trabajo manual en ' + str(target))
actions = json.loads(Path(sys.argv[sys.argv.index('--')+1]).read_text(encoding='utf-8-sig'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.unit_settings.system = 'METRIC'
origins, nodes, parts = {}, {}, {}
ink, wine, red, coral, flame = '210e25', '661632', 'b22938', 'ea4938', 'ff7750'
sea, blue, lilac, sky = '241847', '4437a8', '7256d9', 'c8bbff'
rose, copper, brass, gold, sand = '953e30', 'da6537', 'c88844', 'ffb343', 'ffe1a1'
bronze, shade, green, lime = 'b88a48', '51312d', '526616', 'a7b932'

def axis(p):
    x,y,z = p
    return V((x,-z,y))

def joint(name, parent, origin):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.empty_display_type = 'PLAIN_AXES'
    obj.empty_display_size = .055
    obj.rotation_mode = 'QUATERNION'
    if parent:
        obj.parent = nodes[parent]
    obj.location = axis(V(origin)-origins.get(parent,V((0,0,0))))
    origins[name], nodes[name] = V(origin), obj
    return name

class Part:
    def __init__(self,name,parent,width=.009):
        self.name,self.parent,self.width = name,parent,width
        self.xyz,self.colors,self.faces = [],[],[]
        parts[name] = self

    def point(self,p,color):
        self.xyz.append(axis(V(p)-origins[self.parent]))
        self.colors.append(tuple(int(color[i:i+2],16)/255 for i in (0,2,4))+(1.,))
        return len(self.xyz)-1

    def loft(self,rings,caps=True):
        n = len(rings[0])
        for a,b in zip(rings,rings[1:]):
            for j in range(n):
                self.faces.append((a[j-1],a[j],b[j],b[j-1]))
        if caps:
            self.faces.extend([tuple(reversed(rings[0])),tuple(rings[-1])])

    def profile(self,center,sections,n=20,closed=False,notch=0):
        rings=[]
        for height,rx,rz,col in sections:
            ring=[]
            for j in range(n):
                t=tau*j/n
                k=1+notch*cos(10*t)
                ring.append(self.point(V(center)+V((rx*sin(t)*k,height,rz*cos(t)*k)),col))
            rings.append(ring)
        self.loft(rings+[rings[0]] if closed else rings,not closed)

    def oval(self,center,size,col,n=12,m=7):
        x,y,z=size
        a=[(j/m-.5)*(pi-.04) for j in range(m+1)]
        self.profile(center,[(y*sin(t),x*cos(t),z*cos(t),col) for t in a],n)

    def curve(self,points,radii,colors,n=10,flat=1,ref=(1,0,0)):
        # Transportar el eje corto en los codos para evitar giros en las puntas.
        pts=list(map(V,points))
        u=V(ref)
        rings=[]
        for i,p in enumerate(pts):
            d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            u=u-d*u.dot(d)
            u=u.normalized() if u.length>.01 else d.orthogonal().normalized()
            v=d.cross(u)
            r=radii[i] if isinstance(radii,list) else radii
            col=colors[i] if isinstance(colors,list) else colors
            rings.append([self.point(p+r*(flat*cos(tau*j/n)*u+sin(tau*j/n)*v),col) for j in range(n)])
        self.loft(rings)

    def bar(self,a,b,r,cols,ref=(0,1,0),n=10,flat=1):
        self.curve([V(a).lerp(V(b),i/(len(r)-1)) for i in range(len(r))],r,cols,n,flat,ref)

    def star(self,center,r,tilt=0):
        rings=[]
        for k,h,col in [(1.16,0,ink),(1.09,.008,shade),(1,.014,sand),(.92,.019,gold)]:
            ring=[]
            for i in range(10):
                t=pi*i/5
                a=r*k*(.47 if i%2 else 1)
                y=cos(t)*a
                ring.append(self.point(V(center)+V((a*sin(t),y,tilt*y-h)),col))
            rings.append(ring)
        self.loft(rings,False)
        self.faces.append(tuple(reversed(rings[0])))
        for i in range(10):
            c=self.point(V(center)+V((0,0,-r*.33)),sand if i%2 else copper)
            self.faces.append((rings[-1][i-1],rings[-1][i],c))

    def finish(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.xyz,[],self.faces)
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        attr=mesh.color_attributes.new('Color','FLOAT_COLOR','POINT')
        for item,col in zip(attr.data,self.colors):
            item.color_srgb=col
        uv=mesh.uv_layers.new(name='Torno')
        for poly in mesh.polygons:
            poly.use_smooth=True
            for k in poly.loop_indices:
                x,y,z=mesh.vertices[mesh.loops[k].vertex_index].co
                uv.data[k].uv=(.5+atan2(x,y)/tau,.5+z*.4)
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(self.name,mesh)
        obj['grosor']=self.width
        obj.parent=nodes[self.parent]
        scene.collection.objects.link(obj)
        return sum(len(f)-2 for f in self.faces)

mat=bpy.data.materials.new('Esmalte y quitina')
mat.use_nodes=True
tree=mat.node_tree
color=tree.nodes.new('ShaderNodeVertexColor')
color.layer_name='Color'
tree.links.new(color.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])

root=joint('Raiz',None,(0,0,0))
body=joint('Torax',root,(0,.77,0))
face=joint('Frente',body,(0,1,-.99))
shell=Part('Escudo',body,.014)
belly=Part('Vientre',body)
rivets=Part('Remaches',body,.003)
belly.oval((0,.66,.05),(1.14,.424,.87),wine,24,10)
for i in range(5):
    z=.63-i*.294
    for s in [-1,1]:
        belly.oval((s*.304,.433+.036*abs(i-2),z),(.44-.036*abs(2-i),.214,.208),['ab5136','d16c40','df864a','f59f59','ffb467'][i])
shell.profile((0,0,0),[(.49,.74,.68,wine),(.67,1.17,.91,red),(.91,1.29,1.01,coral),
    (.948,1.31,1.04,ink),(.98,1.39,1.09,brass),(1.025,1.39,1.09,blue),(1.21,1.08,.84,blue),
    (1.31,.75,.66,lilac),(1.32,.52,.48,red)],40,notch=.028)

# Tejas radiales con ribete. Cada extremo queda libre por debajo del alero.
for j in range(12):
    a=j*tau/12
    f=V((sin(a),0,cos(a)))
    u=V((cos(a),0,-sin(a)))
    out=V((1.44*f.x,0,1.16*f.z))
    rows=[]
    for dist,y,w,h,col in [(.48,1.22,.18,.105,sea),(.7,1.183,.31,.168,blue),
                              (.89,1.102,.33,.155,blue),(.978,1.052,.247,.115,lilac),
                              (.995,1.035,.245,.11,sand),(1.012,1.016,.206,.09,brass),
                              (1.053,.948,.018,.02,wine)]:
        rows.append([shell.point(out*dist+u*(w*cos(k*tau/10))+V((0,y+h*sin(k*tau/10),0)),col) for k in range(10)])
    shell.loft(rows)
    rivets.oval(out*.93+V((0,.81,0)),(.045,.043,.045),gold,8,4)
shell.star((0,1.045,-1.236),.112,.38)
shell.profile((0,0,0),[(1.28,.615,.615,wine),(1.384,.59,.59,red),(1.392,.53,.53,gold),
                        (1.378,.486,.486,brass),(1.28,.49,.49,ink)],32,True)

for side,s in [('D',1),('I',-1)]:
    p=lambda x,y,z:(s*x,y,z)
    shell.oval(p(.39,.796,-.865),(.379,.202,.197),red)
    shell.curve([p(.69,.91,-.88),p(.49,.85,-1.035),p(.32,.74,-1.068),p(.18,.72,-1.09)],
                [.065,.108,.065,.009],[wine,flame,coral,rose])
    eye=joint('Ojo'+side,face,p(.27,.89,-1.084))
    stalk=Part('Pedunculo'+side,eye,.006)
    stalk.oval(p(.27,.89,-1.084),(.104,.109,.11),wine)
    stalk.bar(p(.27,.89,-1.084),p(.407,1.385,-1.219),[.084,.069,.044,.052,.066],
              [gold,coral,wine,red,flame],n=10)
    gaze=joint('Iris'+side,eye,p(.407,1.37,-1.219))
    lens=Part('Ambar'+side,gaze,.005)
    for z,rx,ry,rz,col in [(-1.219,.108,.178,.103,red),(-1.25,.099,.162,.094,ink),
                            (-1.297,.077,.134,.065,'ff8009'),(-1.342,.052,.102,.025,gold),
                            (-1.36,.019,.073,.011,'41131b')]:
        lens.oval(p(.407,1.37,z),(rx,ry,rz),col,12)
    lens.oval(p(.432,1.436,-1.365),(.025,.033,.015),'fff9db',8,5)
    palps=Part('Mandibula'+side,joint('Palpo'+side,face,p(.18,.74,-1.04)),.006)
    for j in [0,1]:
        x=.205-.105*j
        palps.curve([p(x,.773,-1.063),p(x,.698,-1.16),p(x*.83,.573+j*.04,-1.21),p(.019,.497+j*.046,-1.195)],
                    [.08,.113-j*.05,.075-j*.027,.006],[rose,coral if j==0 else gold,copper,brass])
    # Cuatro cadenas independientes por lado, del mero a la punta del dáctilo.
    for i,(ax,az,kx,kz,tx,tz) in enumerate([
        (.88,-.38,1.58,-.65,1.94,-1.12),(1.02,-.125,1.977,-.21,2.39,-.47),
        (.965,.243,1.96,.595,2.38,.91),(.75,.55,1.48,1.075,1.84,1.72)]):
        tag=side+str(i+1)
        a=V(p(ax,.674,az))
        k=V(p(kx,.91-.038*i,kz))
        t=V(p(tx,0,tz))
        b=k.lerp(t,.54)+V((s*.125,.026,0))
        hip=joint('Coxa'+tag,root,a)
        knee=joint('Rodilla'+tag,hip,k)
        ankle=joint('Tarso'+tag,knee,b)
        joint('Punta'+tag,ankle,t)
        femur=Part('Mero'+tag,hip)
        femur.oval(a,(.191,.191,.191),wine)
        femur.bar(a,k,[.155,.176,.165,.118,.14,.161,.139,.128],
                  [wine,gold,brass,wine,red,coral,wine,rose])
        tibia=Part('Carpo'+tag,knee)
        tibia.oval(k,(.163,.165,.163),sea)
        tibia.bar(k,b,[.124,.151,.159,.148,.127,.096],[wine,brass,coral,red,wine,ink])
        tibia.curve([k+V((0,.087,0)),k.lerp(b,.25)+V((s*.067,.054,0)),
                     k.lerp(b,.65)+V((s*.075,.047,0)),b+V((s*.073,-.034,0))],
                     [.118,.151,.115,.012],[lilac,blue,blue,gold],10,1.23,(0,0,1))
        foot=Part('Dactilo'+tag,ankle)
        foot.curve([b,b.lerp(t,.18),b.lerp(t,.6)+V((s*.043,0,0)),t+V((0,.018,0)),t+V((0,.003,0))],
                   [.097,.112,.085,.024,.005],[rose,coral,red,wine,ink],10,1.18,(0,0,1))

    # La mano tiene un dedo fijo y un gancho inferior con bisagra propia.
    big=side=='D'
    size=1 if big else .51
    x0,y0,z0=(1.713,.756,-1.39) if big else (2.085,.425,-1.33)
    def hand(x,y,z):
        return V(p(x0+size*(x+z*(.19 if big else .45)),y0+y*size,z0+z*size))
    shoulder=V(p(.873,.776,-.602))
    elbow=V(p(1.55 if big else 1.756,.82 if big else .55,-.87))
    wrist=hand(0,0,.18)
    arm=joint('Brazo'+side,root,shoulder)
    palm=joint('Muneca'+side,arm,wrist)
    jaw=joint('Mordaza'+side,palm,hand(0,-.09,-.36))
    joint('Filo'+side,jaw,hand(0,-.38,-1.331))
    forearm=Part('Antebrazo'+side,arm,.012)
    forearm.oval(shoulder,(.237,.218,.228),wine)
    forearm.bar(shoulder,elbow,[.19,.216,.184,.15,.17,.19],[rose,brass,flame,red,wine,coral])
    forearm.bar(elbow,wrist-V((s*.029,0,0)),[.188,.232,.22,.231,.228],[wine,blue,sea,gold,rose])
    upper=Part('Tenaza'+side,palm,.014 if big else .009)
    lower=Part('Gancho'+side,jaw,.012 if big else .008)
    upper.oval(hand(0,.038,-.223),V((.604,.619,.635))*size,wine,20,11)
    upper.curve([hand(0,y,z) for y,z in [(0,.29),(.124,.104),(.176,-.22),(.232,-.52),(.255,-.743),(.275,-.88)]],
                [size*r for r in [.183,.433,.537,.484,.364,.14]],
                [sea,blue,blue,lilac,blue,brass],16,1.31)
    upper.curve([hand(0,y,z) for y,z in [(.078,-.31),(.204,-.657),(.305,-.888),
             (.324,-1.05),(.268,-1.212),(.161,-1.332),(.045,-1.399),(-.098,-1.432)]],
             [size*r for r in [.378,.368,.3,.25,.2,.147,.08,.009]],
             [wine,rose,copper,flame,gold,copper,rose,brass],12,1.56)
    lower.curve([hand(0,y,z) for y,z in [(-.08,-.286),(-.29,-.491),(-.44,-.686),(-.57,-.929),
            (-.612,-1.076),(-.57,-1.234),(-.469,-1.316),(-.373,-1.34)]],
            [size*r for r in [.268,.298,.24,.151,.104,.08,.045,.008]],
            [wine,red,rose,copper,flame,gold,copper,sand],12,1.44)
    for j in range(4):
        z=-.72-.132*j
        for piece,y,d in [(upper,.022+.016*j,-1),(lower,-.217-.074*j,1)]:
            piece.curve([hand(0,y-.07*d,z),hand(0,y,z),hand(0,y+d*(.11-.014*j),z+.025)],
                        [size*.103,size*.087,size*.005],[rose,copper,gold],6,1.62)
    for a in [-1,1]:
        upper.bar(hand(.419*a,.026,-.13),hand(.69*a,.026,-.13),
                  [r*size for r in [.197,.217,.184,.151,.166,.122,.089]],
                  [wine,ink,brass,gold,rose,sea,lilac],ref=(0,1,0),n=16)
        # Mellas doradas dibujadas sobre el lomo de la mano.
        upper.curve([hand(a*x,y,z) for x,y,z in [(.586,.235,-.03),(.692,.24,-.18),(.672,.399,-.285),
                    (.661,.285,-.42),(.586,.37,-.582),(.556,.254,-.655),(.412,.245,-.851)]],
                    .022*size,sand,6)
        upper.curve([hand(a*x,y,z) for x,y,z in [(.521,.409,-.13),(.463,.55,-.336),(.382,.593,-.534)]],
                    [r*size for r in [.007,.032,.007]],sky,6)
    # Ramas de coral bifurcadas detrás del asiento.
    reef=Part('Arrecife'+side,body,.006)
    for x,y,z,dx,dy in [(.68,1.17,.28,.38,.52),(.819,1.343,.28,-.013,.231),
                         (.892,1.45,.28,.292,.074),(1.034,1.502,.28,.095,.126),
                         (.982,1.595,.28,-.051,.122),(.737,1.209,.28,.41,.128)]:
        end=p(x+dx,y+dy,z)
        reef.curve([p(x,y,z),p(x+dx*.62,y+dy*.46,z-.04),end],[.061,.047,.026],[red,coral,flame],7)
        reef.oval(end,(.042,.049,.04),coral,7,4)

bell=joint('Campana',body,(0,1.308,.038))
metal=Part('Bronce',bell,.011)
# Perfil exterior, vuelta del asa y cara interior. La boca queda abierta.
metal.profile((0,0,.038),[(1.292,.834,.834,shade),(1.306,.861,.861,gold),
             (1.368,.86,.86,brass),(1.389,.82,.82,sand),(1.416,.8,.8,shade),
             (1.478,.759,.759,bronze),(1.56,.71,.71,brass),(1.863,.589,.589,bronze),
             (1.92,.579,.579,shade),(1.947,.598,.598,gold),(1.995,.585,.585,brass),
             (2.012,.55,.55,sand),(2.065,.49,.49,bronze),(2.107,.317,.317,shade),
             (2.113,.058,.058,bronze),(2.013,.058,.058,shade),(1.956,.447,.447,shade),
             (1.815,.497,.497,'624b36'),(1.55,.637,.637,shade),(1.34,.748,.748,ink),
             (1.292,.77,.77,shade)],48,True)
metal.curve([(.154*cos(a),2.202+.154*sin(a),.038) for a in [tau*i/28 for i in range(29)]],
            .047,brass,10,1,(0,0,1))
metal.oval((0,2.1,.038),(.206,.068,.137),gold)
crest=Part('Estrella',bell,.004)
crest.star((0,1.69,-.638),.192,.397)
# Línea irregular incrustada sobre el labio. Sigue el tornillo de fundición.
crack=Part('Grieta',bell,.002)
path=[(1.282,.864,.407),(1.356,.865,.408),(1.384,.838,.48),(1.405,.822,.42),
      (1.475,.768,.476),(1.567,.72,.446),(1.64,.693,.522),(1.716,.655,.49),
      (1.8,.625,.561),(1.886,.598,.465),(1.929,.605,.53),(1.982,.596,.507),(2.027,.548,.565)]
crack.curve([(-r*sin(a),y,.038-r*cos(a)) for y,r,a in path],
            [.033,.032,.027,.029,.024,.022,.017,.02,.014,.015,.012,.011,.004],ink,7)
for i in range(12):
    t=tau*i/12+.15
    crest.oval((.835*sin(t),1.338,.038+.835*cos(t)),(.037,.04,.037),gold,8,4)
weeds=Part('Algas',bell,.004)
for i,a in enumerate([-.92,-1.13,-1.32,-1.55,.81,.99,1.12,1.41,1.61,2.31,2.59,2.8,3.52,3.68]):
    length=[.86,.56,.71,.37][i%4]
    points=[]
    for j,(r,y) in enumerate([(.105,2.111),(.355,2.113),(.562,2.035),(.622,1.966),
                               (.661+length*.156,1.956-length*.42),(.657+length*.304,1.95-length)]):
        t=a+.077*sin(j*2+i)
        points.append((r*sin(t),y,.038-r*cos(t)))
    weeds.curve(points,[.017,.031,.047,.043,.039,.003],[green,lime,green,lime,green,'354419'],
                6,2.25,(cos(a),0,-sin(a)))

count=sum(part.finish() for part in parts.values())
img=bpy.data.images.load(str(folder/'referencia.png'))
img.pack()
sheet=bpy.data.objects.new('J0 · lámina de estudio',None)
sheet.empty_display_type='IMAGE'
sheet.data=img
sheet.location=(6,0,1.7)
sheet.rotation_euler=(pi/2,0,pi)
sheet.empty_display_size=6
sheet['solo_taller']=True
scene.collection.objects.link(sheet)
for file in (folder/'shaders').glob('*.glsl'):
    bpy.data.texts.load(str(file))
scene.world=bpy.data.worlds.new('Taller')
scene.display.shading.color_type='VERTEX'
scene.display.shading.light='STUDIO'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='VERTEX'
        space.overlay.show_relationship_lines=False
        space.overlay.show_extras=False
        space.region_3d.view_distance=6.8
        space.region_3d.view_location=(0,0,1)
        space.region_3d.view_rotation=V((-.25,-1,-.25)).to_track_quat('-Z','Y')
frame=1
for action,keys in actions.items():
    scene.timeline_markers.new(action,frame=frame)
    for pose in keys:
        for name,key in pose.items():
            o=nodes[name]
            x,y,z,w=key['q']
            o.rotation_quaternion=Quaternion((w,x,-z,y))
            o.location=axis(origins[name]-origins[o.parent.name]+V(key['delta']))
            if name=='Campana':
                o.scale=(key.get('escala',1),)*3
                o.keyframe_insert(data_path='scale',frame=frame)
            o.keyframe_insert(data_path='rotation_quaternion',frame=frame)
            o.keyframe_insert(data_path='location',frame=frame)
        frame+=1
scene.frame_end=frame-1
scene.frame_set(1)
bpy.context.view_layer.update()
bounds=[o.matrix_world @ v.co for o in scene.objects if o.type=='MESH' for v in o.data.vertices]
print('Bronce · mallas',len(parts),'triángulos',count,'extremos XYZ Blender',
      [(round(min(p[i] for p in bounds),4),round(max(p[i] for p in bounds),4)) for i in range(3)])
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
