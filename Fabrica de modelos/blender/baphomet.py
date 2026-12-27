"""Construcción inicial de Baphomet en Blender a partir de los controles del taller.

Para una escena nueva, prepararLote('baphomet') y ejecutar en Blender este
archivo, baphomet_rig.py y baphomet_tajos.py en ese orden antes de exportar.
Se conserva el esculpido si ya existe. Las siguientes ediciones se hacen en el blend.
"""
import json
import math
import random
import runpy
import sys
from math import cos, sin, pi, exp
from pathlib import Path
import bpy
from mathutils import Vector as V

base = Path(__file__).resolve().parents[1]
dir_modelo = base / 'modelos' / 'baphomet'
fuente = dir_modelo / 'modelo.blend'
if '--lote' in sys.argv:
    fuente = base.parent / '.preview/escenas/baphomet.blend'
if fuente.exists():
    raise FileExistsError(fuente)
datos = json.loads((base.parent / '.preview/escenas/baphomet.json').read_text(encoding='utf8'))
sys.argv = ['blender', '--', 'comprobar']
puente = runpy.run_path(str(base / 'blender/escena.py'))
bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene
escena.render.fps = 30
escena.frame_end = datos['fin']
escena.unit_settings.system = 'METRIC'
objetos = []
for p in datos['piezas']:
    obj = bpy.data.objects.new(p['nombre'], None)
    escena.collection.objects.link(obj)
    objetos.append(obj)
    if 'padre' in p:
        obj.parent = objetos[p['padre']]
    obj.empty_display_size = .018
    obj.rotation_mode = 'QUATERNION'
    puente['orientar'](obj, p['posicion'], p['rotacion'], p['escala'])
    puente['animar'](obj, p)
for cuadro, nombre in datos['marcas']:
    escena.timeline_markers.new(nombre, frame=cuadro)
for i, ruta in enumerate([dir_modelo/'referencia.png', base/'referencias/Referencias ya usadas/Guadaña de Baphomet en cuatro vistas.png']):
    hoja = bpy.data.objects.new(['Cabrío · seis vistas', 'Guadaña · cuatro vistas'][i], None)
    escena.collection.objects.link(hoja)
    hoja.empty_display_type = 'IMAGE'
    hoja.data = bpy.data.images.load(str(ruta))
    hoja.data.pack()
    hoja.empty_display_size = 4.8
    hoja.location = ((1-2*i)*4.6, -1.6, 2)
    hoja.rotation_euler = (pi/2, 0, pi)
    hoja['solo_taller'] = True
    hoja.hide_render = True

rng = random.Random(825)
def rgb(c):
    return V(tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)))

def curva(p,t):
    a,b,c,d=map(V,p)
    return a*(1-t)**3+b*(3*t*(1-t)**2)+c*(3*t*t*(1-t))+d*t**3

def muestra(p,n):
    return [curva(p,k/n) for k in range(n+1)]

# Secciones locales en metros. El segundo eje de UV sigue la veta de cada pieza.
class Superficie:
    def __init__(self,padre,nombre,tipo='piel',linea=.004):
        self.padre,self.nombre,self.tipo,self.linea=padre,nombre,tipo,linea
        self.verts,self.caras,self.color,self.uv=[],[],[],[]
        superficies.append(self)

    def anillos(self,filas,tinte,talla=None,tapas=True):
        inicio=len(self.verts)
        n=len(filas[0])
        col=rgb(tinte)
        for i,fila in enumerate(filas):
            t=i/(len(filas)-1)
            for j,punto in enumerate(fila):
                k=len(self.verts)
                self.verts.append(puente['xyz'](punto))
                self.uv.append((j/n,t))
                self.color.append(col*(talla(t,j/n) if talla else 1))
                if i:
                    q=k+1 if j<n-1 else k+1-n
                    self.caras.append((k-n,q-n,q,k))
        if tapas:
            self.caras.extend([tuple(reversed(range(inicio,inicio+n))),tuple(range(k-n+1,k+1))])

    def tubo(self,camino,radios,tinte,n=10,guia=(1,0,0),talla=None,relieve=None,tapas=True):
        puntos=list(map(V,camino))
        filas=[]
        e=V(guia)
        for i,p in enumerate(puntos):
            t=i/(len(puntos)-1)
            d=(puntos[min(i+1,len(puntos)-1)]-puntos[max(i-1,0)]).normalized()
            if abs(d.dot(e))>.985:
                e=V((0,0,1)) if abs(d.z)<.96 else V((0,1,0))
            e=(e-d*d.dot(e)).normalized()
            b=d.cross(e)
            r=radios(t) if callable(radios) else radios[i] if isinstance(radios,list) else radios
            x,z=r if isinstance(r,tuple) else (r,r)
            fila=[]
            for j in range(n):
                a=j*2*pi/n
                k=relieve(t,a) if relieve else 1
                fila.append(p+(e*(x*cos(a))+b*(z*sin(a)))*k)
            filas.append(fila)
        self.anillos(filas,tinte,talla,tapas)

    def perfil(self,filas,tinte,n=20,**opts):
        self.tubo([(x,y,z) for y,x,z,rx,rz in filas],[(rx,rz) for y,x,z,rx,rz in filas],tinte,n,**opts)

    def oval(self,p,r,tinte,n=12,inclinacion=0):
        x,y,z=p
        a,b,c=r
        self.perfil([(y+b*sin(t),x+inclinacion*sin(t),z,a*cos(t),c*cos(t))
                     for t in (-1.46,-1.04,-.56,0,.56,1.04,1.46)],tinte,n)

    def mechon(self,p,q,w,c,vuelo=0,n=7):
        a,b=V(p),V(q)
        m=a.lerp(b,.35)+V((vuelo,.036,(b.z-a.z)*.55))
        self.tubo([a,m,a.lerp(b,.72)+V((vuelo*.56,.04,(b.z-a.z)*.39)),b],
                  [(w*.54,w*.32),(w,w*.58),(w*.59,w*.27),(.002,.002)],c,n,
                  talla=lambda t,u:(.48+.83*t)*(.8+.33*cos(u*2*pi+.6)**4))

    def aro(self,p,rx,rz,r,c,*,vertical=False,n=24):
        x,y,z=p
        self.tubo([(x+rx*cos(a),y+rz*sin(a)*vertical,z+rz*sin(a)*(not vertical))
                   for a in [2*pi*j/n for j in range(n+1)]],r,c,7,tapas=False)

    def crear(self):
        geo=bpy.data.meshes.new(self.nombre)
        # Los pivotes de cuerpo.mjs comparten estas proporciones. Z es el eje
        # longitudinal de las mallas en Blender antes de rotar la articulación.
        largo=1
        if self.padre=='Espina':
            largo=1.09
        elif self.padre.startswith('Muslo'):
            largo=.78/.719
        elif self.padre.startswith('Rodilla'):
            largo=.66/.605
        geo.from_pydata([(x,y,z*largo) for x,y,z in self.verts],[],self.caras)
        geo.update()
        color=geo.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        color.data.foreach_set('color',[f for c in self.color for f in (*c,1)])
        uv=geo.uv_layers.new(name='Veta')
        for cara in geo.polygons:
            cara.use_smooth=len(cara.vertices)==4
            costura=cara.use_smooth and max(self.uv[j][0] for j in cara.vertices)>.66 and min(self.uv[j][0] for j in cara.vertices)==0
            for k in cara.loop_indices:
                u,v=self.uv[geo.loops[k].vertex_index]
                uv.data[k].uv=(1 if costura and u==0 else u,v)
        obj=bpy.data.objects.new(self.nombre,geo)
        obj.parent=bpy.data.objects[self.padre]
        obj['tejido']=self.tipo
        obj['grosor']=self.linea
        if self.tipo in ('brasa','fuego'):
            obj['luz']=True
        escena.collection.objects.link(obj)
        geo.materials.append(material(self.tipo))

def material(tipo):
    if tipo in bpy.data.materials:
        return bpy.data.materials[tipo]
    mat=bpy.data.materials.new(tipo)
    if bpy.app.version<(5,0,0):
        mat.use_nodes=True
    nodos=mat.node_tree.nodes
    ligar=mat.node_tree.links.new
    bsdf=nodos.get('Principled BSDF')
    base=nodos.new('ShaderNodeVertexColor')
    base.layer_name='Color'
    base.location=(-330,320)
    ligar(base.outputs['Color'],bsdf.inputs['Base Color'])
    if tipo in ('fuego','brasa'):
        ligar(base.outputs['Color'],bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value=2.2
    else:
        metal=tipo in ('cobre','filo')
        bsdf.inputs['Metallic'].default_value=.68 if metal else .04
        bsdf.inputs['Roughness'].default_value=.32 if metal else .72
        coords=nodos.new('ShaderNodeTexCoord')
        coords.location=(-1030,-110)
        escala=nodos.new('ShaderNodeVectorMath')
        escala.operation='MULTIPLY'
        escala.location=(-830,-110)
        escala.inputs[1].default_value=(8,1,1) if tipo=='piel' else (2,2,1)
        ruido=nodos.new('ShaderNodeTexNoise')
        ruido.location=(-600,-110)
        ruido.inputs['Scale'].default_value=17
        ruido.inputs['Detail'].default_value=3
        bump=nodos.new('ShaderNodeBump')
        bump.location=(-280,-100)
        bump.inputs['Strength'].default_value=.32
        bump.inputs['Distance'].default_value=.0028
        ligar(coords.outputs['UV'],escala.inputs[0])
        ligar(escala.outputs[0],ruido.inputs['Vector'])
        ligar(ruido.outputs['Fac'],bump.inputs['Height'])
        ligar(bump.outputs['Normal'],bsdf.inputs['Normal'])
    return mat

superficies=[]
S=Superficie
lados=[('L',-1),('R',1)]
pelo=['582e25','743d2b','673628','8a4c34','49251e']
crin=['812b1d','9d361f','732416','b34325','5a2319','ac4026']
oro='df994a'
cobre='ba5b2c'
negro='271718'
hueso='ffe4b1'
def vetas(t,a):
    return 1+.038*sin(7*a+.9*t)+.017*sin(13*a+4*t)
def sombra(t,u):
    return .58+.48*sin(pi*t)+.16*cos(6*pi*u+t)

torso=S('Espina','Pellejo')
torso.perfil([(-.24,0,0,.285,.19),(-.08,0,.01,.356,.25),(.085,0,.02,.354,.248),
    (.25,0,.025,.422,.296),(.46,0,.03,.529,.334),(.63,0,.015,.661,.364),
    (.78,0,.015,.655,.355),(.92,0,.02,.43,.29),(1.035,0,-.07,.272,.235)],
    '553027',32,talla=sombra,relieve=vetas)
S('Cadera','Pelvis').oval((0,-.045,0),(.411,.295,.298),'48241c',22)
S('Cuello','Gola').oval((0,.02,-.09),(.33,.32,.31),'52231c',20)
manto=S('Espina','Esclavina')
for l,s in lados:
    torso.oval((s*.244,.534,-.197),(.306,.194,.165),'613022',18,s*.051)
    for i in range(5):
        torso.mechon((s*(.255+i*.036),.55+i*.017,-.215),(s*(.12+i*.051),.13+.056*i,-.264),.098,pelo[i],s*.027)
    manto.oval((s*.394,.861,.014),(.465,.331,.403),'501c16',22,-s*.08)
    lateral=S('Crin'+l,'Melena'+l)
    # Tres cortinas de pelo. Las puntas se abren en abanico y dejan ver la siguiente capa.
    for fila in range(3):
        for j in range(13):
            a=-1.41+j*.239+.054*(fila%2)
            x=s*(.095+.213*cos(a))
            z=.319*sin(a)
            y=.205-fila*.115+rng.uniform(-.04,.033)
            lateral.mechon((x*.50,y,z*.63),
                (s*(.137+(.36+.047*fila)*cos(a)),y-.315-rng.random()*.18,z*1.39),
                .109+rng.random()*.036,rng.choice(crin),s*.026)
    for i in range(11):
        x=.04+i*.047
        manto.mechon((s*x,1.08-.025*i,-.1),(s*(x-.03),.292+.024*i+rng.random()*.19,-.39+.028*i),
                     .12,rng.choice(crin if i>2 else pelo),s*.075)
dorso=S('Nuca','Manto posterior')
for j in range(3):
    for i in range(-7,8):
        x=i*.077+rng.uniform(-.025,.025)
        dorso.mechon((x*.88,.1-.121*j,.018),(x*1.2,-.44-.146*j+.48*abs(x)+rng.uniform(-.07,.07),.18-.07*j),
                     .093,rng.choice(crin),x*.13)
# Cabeza caprina. El hocico y las dos mandíbulas recortan el perfil.
cara=S('Cabeza','Testa','piel',.0026)
cara.perfil([(-.211,0,-.091,.12,.142),(-.115,0,-.073,.216,.207),
    (.015,0,-.023,.273,.253),(.145,0,0,.291,.262),
    (.239,0,.005,.251,.231),(.322,0,.035,.153,.151),(.343,0,.042,.06,.108)],'603429',26,relieve=vetas)
cara.tubo([(0,.097,-.13),(0,.007,-.208),(0,-.057,-.329),(0,-.104,-.433),(0,-.117,-.495)],
          [(.13,.119),(.153,.114),(.121,.098),(.135,.091),(.08,.059)],'91513a',20,talla=sombra)
cara.oval((0,-.103,-.475),(.117,.063,.057),'48251e',20)
cuernos=S('Cabeza','Cornamenta','cuerno',.005)
ojos=S('Cabeza','Ascuas','brasa',0)
pupila=S('Cabeza','Pupilas','liso',.0009)
boca=S('Quijada','Belfo','liso',.0018)
boca.oval((0,-.045,-.162),(.135,.086,.185),'310f14',20)
boca.oval((0,-.043,-.242),(.098,.034,.108),'ac4034',14)
boca.oval((0,-.116,-.199),(.114,.058,.145),'74402d',16)
barba=S('Barba','Perilla')
for i in range(-4,5):
    barba.mechon((i*.018,.066,0),(i*.023,-.278+abs(i)*.042,-.034-.013*(i%2)),.045,rng.choice(pelo),i*.004)
for l,s in lados:
    asta=[(.105*s,.197,.015),(.373*s,1.04,.15),(1.302*s,.753,.166),(.914*s,.025,-.018)]
    # La cara anterior de cada segmento cae de golpe y la posterior se suaviza.
    def surco(t):
        return (t*25)%1
    def radio(t):
        return .004+.16*(1-t)**.73*(1+.092*surco(t))
    cuernos.tubo(muestra(asta,125),lambda t:(radio(t),radio(t)*1.1),'78412d',16,guia=(0,0,1),
        talla=lambda t,u:(.58+.55*surco(t)**1.6+.18*cos(10*pi*u))*(1-.34*t),
        relieve=lambda t,a:1+.046*cos(5*a+t*1.4))
    for i in range(1,22):
        t=i/25-.007
        cuernos.tubo([curva(asta,t),curva(asta,t+.005)],lambda u:radio(t)*1.013,'a66237',12,guia=(0,0,1),tapas=False)
    oreja=S('Oreja'+l,'Pabellon'+l)
    oreja.tubo([(0,0,0),(.14*s,.036,0),(.281*s,.086,.014),(.376*s,.172,.045)],
                [(.054,.051),(.112,.055),(.064,.027),(.003,.003)],'7e4230',14,guia=(0,1,0))
    oreja.tubo([(.024*s,-.002,-.049),(.151*s,.036,-.052),(.306*s,.118,-.012)],
                [(.016,.006),(.073,.016),(.003,.003)],'39171a',10,guia=(0,1,0))
    aros=S('Oreja'+l,'Argollas'+l,'cobre',.0014)
    for j in range(3):
        aros.aro((s*(.128+j*.056),-.057+.023*j,-.037),.026,.042,.008,oro,vertical=True,n=14)
    for j in range(6):
        cara.mechon((s*.14,.085-j*.024,-.075),(s*(.351-.026*j),-.058-.048*j,-.129),
                    .065,rng.choice(pelo),s*.06)
    cara.tubo([(s*.04,-.066,-.27),(s*.11,.013,-.273),(s*.22,.064,-.193)],
              [.014,.054,.012],negro,14,guia=(0,1,0))
    ojos.tubo([(s*.063,-.02,-.328),(s*.133,.006,-.313),(s*.204,.051,-.25)],
              [.003,(.026,.024),.002],'04ffdf',14,guia=(0,1,0))
    pupila.oval((s*.128,.007,-.337),(.007,.02,.005),'042225',8)
    ojos.oval((s*.14,.013,-.34),(.006,.006,.004),'d2fff9',8)
    S('Parpado'+l,'Mirada'+l,'piel',.001).tubo([(-s*.076,-.019,-.051),(0,.031,-.039),(s*.082,.068,.018)],
                            [.016,(.037,.021),.009],'572c24',10,guia=(0,1,0))
    S('Ceja'+l,'Entrecejo'+l,'piel',.002).tubo([(-s*.096,-.067,-.051),(s*.021,-.012,-.022),(s*.163,.085,.121)],
                            [.023,.053,.006],'45201a',13,guia=(0,1,0))
    cara.oval((s*.067,-.121,-.516),(.031,.013,.014),'210f11',10,s*.019)
    cara.tubo([(s*.064,-.162,-.468),(s*.141,-.116,-.352),(s*.17,-.098,-.211)],
              [.021,.046,.025],'76402b',12)
    S('Comisura'+l,'Mueca'+l,'liso',.001).tubo([(0,-.046,-.038),(.013*s,0,.012),(-.012*s,.073,.069)],
              [.009,.024,.01],'7b3328',10)
    for j in range(6):
        x=s*(.028+.017*j)
        z=-.455+.032*j
        a=.146 if j==2 else .043+.013*(j%2)
        cara.tubo([(x,-.145,z),(x+s*.011,-.173,z-.01),(x+s*.021,-.163-a,z+.018)],
                  [.022,.018,.0015],hueso,9)
        boca.tubo([(x,-.093,z+.136),(x,-.069,z+.131),(x+s*.016,-.044+(.041 if j==3 else 0),z+.11)],
                  [.018,.014,.001],hueso,8)

def estrella(superficie,p,r):
    x,y,z=p
    puntos=[(x+sin(4*pi*i/5)*r,y+cos(4*pi*i/5)*r,z) for i in range(6)]
    for a,b in zip(puntos,puntos[1:]):
        superficie.tubo([a,b],r*.059,'ffe57b',7)
estrella(ojos,(0,.144,-.281),.083)

def llama(padre,nombre,alto):
    luz=S(padre,nombre,'fuego',0)
    for i in range(8):
        x=.046*sin(i*2.4)
        z=.043*cos(i*2.4)
        h=alto*(1-.087*i)
        luz.tubo([(x*.6,0,z*.68),(x,.32*h,z),(x*1.55-.032,.59*h,z*1.48),
                  (x+.019,.77*h,z+.02),(x-.027,h,z)],
                  [.032,.047,.024,.014,.001],['ffaf12','ff4709','ffec55'][i%3],8)
llama('Corona','Fuego frontal',.59)
llama('Ascua','Fuego del asta',.326)

# Ajuar, pliegues, hebilla de serpientes y muñequeras.
def serpiente(m,camino,lado,r):
    m.tubo(camino,r,oro,10,talla=lambda t,u:.62+.31*cos(u*2*pi)+.28*cos(t*51)**4)
    x,y,z=camino[-1]
    m.oval((x,y,z),(1.6*r,1.15*r,1.13*r),'ecae5c',12)
    m.oval((x+lado*.73*r,y+.15*r,z-.99*r),(.25*r,.22*r,.24*r),'421318',8)
    m.tubo([(x+lado*.49*r,y-.9*r,z),(x+lado*1.64*r,y-.95*r,z)],.32*r,'a3501d',8)

cinto=S('Cadera','Hebilla','cobre',.0028)
grabado=S('Cadera','Filigrana','cobre',.0015)
for i in range(3):
    cinto.aro((0,.012+i*.061,0),.376,.285,.047,'ac5629',n=38)
for l,s in lados:
    serpiente(cinto,[(s*.334*cos(a),.066+.103*sin(2*a),-.301-.044*cos(2*a)*s) for a in
                     [-.42+1.64*pi*k/32 for k in range(33)]],-s,.041)
    for i in range(9):
        a=i*.162
        grabado.oval((s*.378*sin(a),.064,-.323*cos(a)),(.014,.024,.012),oro,7)
for padre,nombre,s in [('Faldon','Paño',-1),('ColaTela','Reverso',1)]:
    tela=S(padre,nombre,'tela',.003)
    for i in range(-5,6):
        x=i*.049
        y=-.956+abs(i)*.122+rng.uniform(-.073,.073)
        tela.tubo([(x,.02,0),(x*1.08,-.17,s*(.09-.04*abs(i)/5)),(x*.82,y*.73,s*.093),
                   (x*.81-.018,y,s*.13)],[(.059,.027),(.049,.022),(.04,.016),(.003,.003)],
                   ['891b1b','b02621','611418'][i%3],8,talla=sombra)

for l,s in lados:
    muslo=S('Muslo'+l,'Anca'+l)
    muslo.perfil([(.13,0,0,.143,.156),(0,0,0,.228,.244),(-.25,0,0,.25,.26),
                  (-.46,0,0,.216,.227),(-.654,0,0,.163,.186),(-.77,0,0,.123,.123)],
                  '72412c',22,relieve=vetas,talla=sombra)
    cana=S('Rodilla'+l,'Gemelo'+l)
    cana.perfil([(.11,0,0,.136,.129),(-.06,0,0,.168,.175),(-.201,0,0,.164,.157),
                 (-.375,0,0,.139,.135),(-.62,0,0,.107,.121),(-.67,0,0,.08,.09)],
                 '5e3024',18,talla=sombra)
    tarso=S('Corvejon'+l,'Tarso'+l)
    tarso.perfil([(.12,0,0,.076,.078),(.01,0,0,.119,.122),(-.183,0,0,.121,.139),
                  (-.337,0,0,.168,.165),(-.512,0,0,.141,.152)],'63301f',16)
    pez=S('Casco'+l,'Pezuña'+l,'cuerno',.004)
    for h in (-1,1):
        pez.perfil([(0,.099*h,-.074,.095,.209),(.043,.095*h,-.08,.092,.212),
                    (.177,.079*h,-.04,.077,.154),(.255,.065*h,0,.071,.114)],
                   '573126',16,relieve=lambda t,a:1+.049*cos(4*a),talla=lambda t,u:.67+.38*cos(5*pi*u)**4)
    brazo=S('Hombro'+l,'Biceps'+l)
    brazo.perfil([(.148,0,0,.15,.16),(.017,0,0,.22,.23),(-.207,0,0,.201,.195),
                 (-.399,0,0,.192,.188),(-.599,0,0,.142,.151),(-.765,0,0,.129,.131)],'673727',20,talla=sombra,relieve=vetas)
    ante=S('Codo'+l,'Antebrazo'+l)
    ante.perfil([(.113,0,0,.098,.098),(-.035,0,0,.157,.165),(-.225,0,0,.191,.189),
                 (-.447,0,0,.159,.158),(-.647,0,0,.112,.116),(-.795,0,0,.097,.094)],'80482e',20,talla=sombra,relieve=vetas)
    for pieza,y,r,largo in [(muslo,-.12,.213,.36),(cana,-.03,.132,.266),(tarso,-.192,.132,.28),
                            (brazo,-.132,.181,.299),(ante,-.118,.16,.342)]:
        for j in range(14):
            a=2*pi*j/14
            x,z=cos(a),sin(a)
            pieza.mechon((r*x*.75,y,r*z*.78),(x*(r+.076),y-largo*rng.uniform(.68,1.19),z*(r+.065)),
                         .071,rng.choice(pelo),.038*x)
    aro=S('Codo'+l,'Brazal'+l,'cobre',.002)
    aro.perfil([(-.503,0,0,.167,.168),(-.54,0,0,.164,.165),(-.668,0,0,.135,.14),(-.713,0,0,.141,.146)],cobre,24)
    for y,r in [(-.512,.17),(-.696,.145)]:
        aro.aro((0,y,0),r,r,.014,oro)
    for j in range(12):
        a=2*pi*j/12
        aro.oval((.155*cos(a),-.604,.156*sin(a)),(.013,.018,.012),oro,7)
    palma=S('Mano'+l,'Palma'+l)
    palma.oval((-.119,0,.008),(.081,.148,.097),'75422c',16)
    for j in range(5):
        signo=-1 if j==4 else 1
        for prefijo,largo,radio in [('Dedo',.095,.032),('Falange',.09,.028)]:
            m=S(prefijo+l+str(j),prefijo+' piel'+l+str(j),'piel',.0014)
            m.tubo([(-.02,0,0),(.028,0,0),(largo,0,0),(largo+.012,0,0)],
                   [radio*.8,radio*1.09,radio,radio*.69],'75442f',9,guia=(0,1,0))
        garra=S('Garra'+l+str(j),'Uña'+l+str(j),'cuerno',.0014)
        garra.tubo([(-.022,0,0),(.025,0,0),(.065,0,-.006*signo),(.112,0,-.036*signo)],
                   [.028,.029,.021,.001],'3c211d',9,guia=(0,1,0),talla=lambda t,u:.56+t)
# Guadaña. Las dos caras del bisel se estrechan hasta una punta común.
madera=S('Asta','Fuste','madera',.0022)
madera.tubo([(0,-1.015,0),(0,.79,0),(0,1.94,0)],[.052,.055,.061],'623522',16)
cuero=S('Asta','Empuñadura','tela',.0017)
cuero.tubo([(0,-.91,0),(0,.829,0)],.057,'3d211a',16)
for s in (-1,1):
    cuero.tubo([(.057*cos(a),-.903+a*.016,.057*sin(a)*s) for a in [j*.39 for j in range(278)]],
               .0038,'8a5431',5,guia=(1,0,0))
punta=S('Asta','Regaton','cobre',.0024)
punta.tubo([(0,-.924,0),(0,-1.012,0),(0,-1.26,0)],[.071,.1,.002],cobre,9)
for y,r in [(-.986,.084),(-.913,.067),(-.114,.062),(-.056,.061),(.814,.066),(1.48,.092),(1.883,.108)]:
    punta.tubo([(0,y-.044,0),(0,y+.044,0)],r,cobre,14)
    for a in (-.046,.046):
        punta.aro((0,y+a,0),r,r,.009,oro,n=16)
cobras=S('Asta','Cobras','cobre',.002)
escamas=S('Asta','Escamas','cobre',.001)
for s in (-1,1):
    ruta=[(s*.114*sin(t*pi*1.61),1.492+.336*t,.09*s*cos(t*pi*1.61)) for t in [i/30 for i in range(31)]]
    for x,y,z in ruta[2:-1:2]:
        escamas.oval((x,y,z-.04),(.019,.012,.01),'f7c776',7)
    ruta.extend([(-s*.122,1.858,-.024),(-s*.081,1.852,-.054)])
    serpiente(cobras,ruta,s,.042)
    trapo=S('Jirones','Cintas'+str(s),'tela',.0015)
    for i in range(4):
        trapo.mechon((s*.06,0,.015*i),(s*(.087+.029*i),-.69+.112*i,-.053*i),.056,
                     ['9c241a','68131b','c53c23','9d1417'][i],s*.084)

caja=S('Engaste','Montura','cobre',.003)
caja.perfil([(-.163,0,0,.103,.084),(-.09,0,0,.158,.095),(.067,0,0,.174,.095),
             (.146,0,0,.113,.084)],cobre,10)
caja.tubo([(-.066,.053,0),(-.188,.082,0),(-.287,.021,0),(-.347,-.106,0)],
          [.071,.091,.054,.002],'ac5523',11,guia=(0,1,0))
sello=S('Engaste','Sello','brasa',0)
for s in (-1,1):
    caja.aro((0,0,.089*s),.109,.108,.009,oro,vertical=True,n=16)
    estrella(sello,(0,0,.106*s),.099)

def exterior(t):
    return curva([(.067,.091,0),(.831,.841,0),(1.403,.038,0),(1.072,-.82,0)],t)
def interior(t):
    return curva([(.104,-.109,0),(.47,.175,0),(1.224,.046,0),(1.072,-.82,0)],t)
def lamina(t,u,z):
    p=interior(t).lerp(exterior(t),u)
    p.z=z*(1-.93*t**3)
    return p
filo=S('Engaste','Filo','filo',.0028)
filo.anillos([[lamina(i/48,u,z) for u,z in [(0,0),(.18,-.028),(.74,-.046),(1,-.032),
               (1,.032),(.74,.046),(.18,.028)]] for i in range(49)],'492b2c',lambda t,u:.5+.84*sin(pi*u))
espinazo=S('Engaste','Lomo','cuerno',.0025)
magma=S('Engaste','Magma','brasa',0)
for j in range(24):
    t=j/24
    espinazo.tubo([lamina(t+p/24,.88,0) for p in [0,.18,.81,1]],
                 [r*(1-t**1.52) for r in [.061,.078,.071,.053]],'9f532b',10,guia=(0,0,1),talla=sombra)
for lado in (-1,1):
    magma.tubo([lamina(j/48,.023,.008*lado) for j in range(49)],lambda t:.012-.009*t,'ffac29',8)
    for j in range(10):
        t=.056+.091*j
        a=rng.uniform(.39,.77)
        magma.tubo([lamina(t+dt,u,lado*z) for dt,u,z in [(0,.04,.009),(.017,.19,.031),
                    (.012,.28,.036),(.04,.36,.04),(.063,a,.048)]],[.004,.005,.004,.003,.0005],'ff4712',6)
for m in superficies:
    m.crear()
escena.frame_set(1)
escena.display.shading.color_type='VERTEX'
bpy.ops.wm.save_as_mainfile(filepath=str(fuente),compress=True)
