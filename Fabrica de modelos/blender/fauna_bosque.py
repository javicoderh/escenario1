"""Construcción inicial de la fauna del bosque en Blender. Coordenadas del juego, frente −Z."""
import bpy, bmesh, sys
from pathlib import Path
from mathutils import Vector as V
from math import pi, tau, sin, cos, atan2
from runpy import run_path

base=Path(__file__).resolve().parents[1]
ink, plum, honey, gold, ivory, white='211427','54253e','ee8825','ffd15e','ffe3b3','fffef7'
jade, leaf, bamboo, lime, violet='145044','607522','b4b636','d5fb38','a13f92'
sides=[('D',1),('I',-1)]

def axis(p):
    return V((p[0],-p[2],p[1]))

def joint(name,parent,pos):
    o=bpy.data.objects.new(name,None)
    scene.collection.objects.link(o)
    o.empty_display_size=.022
    o.rotation_mode='QUATERNION'
    o.parent=nodes.get(parent)
    o.location=axis(V(pos)-origins.get(parent,V()))
    origins[name]=V(pos)
    nodes[name]=o
    return name

class Skin:
    """Agrupa todos los detalles rígidos de una articulación antes de exportar."""
    def __init__(self,name,parent,width=.005,finish='laca'):
        self.name,self.parent,self.width,self.finish=name,parent,width,finish
        self.points,self.faces,self.colors,self.uv=[],[],[],[]
        pieces.append(self)

    def pt(self,p,c,u,v):
        self.points.append(axis(V(p)-origins[self.parent]))
        self.colors.append(tuple(int(c[i:i+2],16)/255 for i in (0,2,4))+(1.,))
        self.uv.append((u,v))
        return len(self.points)-1

    def loft(self,rings,closed=True):
        for a,b in zip(rings,rings[1:]):
            for j in range(len(a)):
                self.faces.append((a[j-1],a[j],b[j],b[j-1]))
        if closed:
            self.faces.extend([tuple(reversed(rings[0])),tuple(rings[-1])])

    def swell(self,rows,n=16):
        rings=[]
        for i,(x,y,z,w,d,c) in enumerate(rows):
            rings.append([self.pt((x+w*sin(tau*j/n),y,z+d*cos(tau*j/n)),c,j/n,i/(len(rows)-1)) for j in range(n)])
        self.loft(rings)

    def oval(self,p,r,c,n=12,m=7):
        x,y,z=p
        w,h,d=r
        self.swell([(x,y+h*sin(a),z,w*cos(a),d*cos(a),c) for a in [(j/m-.5)*(pi-.04) for j in range(m+1)]],n)

    def line(self,path,r,c,n=8,flat=1,ref=(1,0,0)):
        pts=list(map(V,path))
        rings=[]
        u=V(ref)
        for i,p in enumerate(pts):
            a=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            u-=a*u.dot(a)
            u=u.normalized() if u.length>.001 else a.orthogonal().normalized()
            v=a.cross(u)
            color=c[i] if isinstance(c,list) else c
            size=r[i] if isinstance(r,list) else r
            ring=[]
            for j in range(n):
                t=tau*j/n
                ring.append(self.pt(p+size*(flat*cos(t)*u+sin(t)*v),color,j/n,i/(len(pts)-1)))
            rings.append(ring)
        self.loft(rings)

    def bar(self,a,b,r,c,n=10):
        self.line([V(a).lerp(V(b),j/(len(r)-1)) for j in range(len(r))],r,c,n)

    def panel(self,edge,c,depth,normal=(0,1,0)):
        # Lámina lenticular con nervio central y contracara.
        mid=sum(map(V,edge),V())/len(edge)
        rings=[]
        for v,k in enumerate([-.98,-.14,.14,1]):
            f=.12 if v in [0,3] else 1
            rings.append([self.pt(mid.lerp(V(p),f)+V(normal)*k*depth,c[j%len(c)] if isinstance(c,list) else c,j/len(edge),v/3) for j,p in enumerate(edge)])
        self.loft(rings)

    def bake(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.points,[],self.faces)
        bm=bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        attr=mesh.color_attributes.new('Color','FLOAT_COLOR','POINT')
        for item,col in zip(attr.data,self.colors):item.color_srgb=col
        layer=mesh.uv_layers.new(name='Pigmento')
        for poly in mesh.polygons:
            poly.use_smooth=self.finish!='ambar'
            for k in poly.loop_indices:layer.data[k].uv=self.uv[mesh.loops[k].vertex_index]
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(self.name,mesh)
        obj['grosor']=self.width
        obj['acabado']=self.finish
        obj['pieza']=self.name
        obj.parent=nodes[self.parent]
        scene.collection.objects.link(obj)

def leg(id,hip,knee,toe,r,cols):
    a=joint('Base'+id,'Centro',hip)
    b=joint('Rodilla'+id,a,knee)
    p=joint('Tobillo'+id,b,toe)
    joint('Apoyo'+id,p,(toe[0],0,toe[2]))
    upper=Skin('Muslo'+id,a,r*.113)
    lower=Skin('Tibia'+id,b,r*.102)
    foot=Skin('Pie'+id,p,r*.085)
    for piece,x,y,f in [(upper,hip,knee,1),(lower,knee,toe,.68)]:
        piece.oval(x,(r*f,r*f,r*f),cols[0],10,5)
        piece.bar(x,y,[r*f*k for k in [.69,.92,.93,.87,.65,.61,.83,.81,.54]],
                  [ink,cols[2],cols[1],cols[1],cols[0],cols[1],cols[2],cols[0],ink])
    return upper,lower,foot,p

def make(folder):
    global scene,nodes,origins,pieces,mat
    output=folder/'modelo.blend'
    if output.exists():raise RuntimeError('Conservar la edición existente de '+str(output))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    nodes,origins,pieces={},{},[]
    scene=bpy.context.scene
    scene.unit_settings.system='METRIC'
    scene.render.fps=30
    mat=bpy.data.materials.new('Pigmento de bosque')
    mat.use_nodes=True
    tree=mat.node_tree
    color=tree.nodes.new('ShaderNodeVertexColor')
    color.layer_name='Color'
    tree.links.new(color.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
    joint('Raiz',None,(0,0,0))
    run_path(str(folder/'escultura.py'),init_globals=globals())
    for p in pieces:p.bake()
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(folder/'modelo.glb'),check_existing=False,
        export_format='GLB',use_active_scene=True,export_yup=True,export_extras=True,
        export_attributes=True,export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,
        export_materials='NONE',export_apply=True,export_animations=False,export_lights=False,export_cameras=False)
    sheet=bpy.data.objects.new('Lámina de estudio',None)
    sheet.empty_display_type='IMAGE'
    sheet.data=bpy.data.images.load(str(folder/'referencia.png'))
    sheet.data.pack()
    sheet['solo_taller']=True
    sheet.location=(4,1,1.35)
    sheet.rotation_euler.x=pi*.5
    sheet.empty_display_size=3.7
    scene.collection.objects.link(sheet)
    for f in sorted((folder/'shaders').glob('*.glsl')):bpy.data.texts.load(str(f))
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.shading.color_type='VERTEX'
            v.overlay.show_floor=False
            v.region_3d.view_distance=3.8
            v.region_3d.view_location=(0,0,.68)
    print(folder.name,len(nodes),'pivotes',len(pieces),'mallas',sum(len(o.data.loop_triangles) for o in scene.objects if o.type=='MESH'),'triángulos')
    bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)

if __name__=='__main__':
    for code in sys.argv[sys.argv.index('--')+1:]:
        make(base/'modelos'/code)
