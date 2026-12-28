"""Figuras de diálogo. Las medidas y los ángulos de reposo pertenecen al oficio."""
def habitante(nombre,g):
    globals().update(g)
    remera=nombre=='iria'
    mayor=nombre=='cala'
    alto={'iria':1.72,'cala':1.54,'nilo':1.83}[nombre]
    ancho={'iria':1,'cala':1.135,'nilo':.947}[nombre]
    piel,ropa,bajo,pelo={
        'iria':('b76748','2c427e','162859','22162c'),
        'cala':('b47652','a35330','573131','52404b'),
        'nilo':('c38152','f7e2b2','38756e','231529')
    }[nombre]
    rojo='ae2640'
    centro=joint('Centro','Raiz',(0,.89,0))
    cabeza=joint('Cabeza',centro,(0,1.42,0))
    torso=Skin('Traje',centro,.0025,'fibra')
    piernas=Skin('Pantalón','Raiz',.003)
    cara=Skin('Rostro',cabeza,.0016)
    cabello=Skin('Cabello',cabeza,.002,'fibra')
    gesto=Skin('Pinceladas',cabeza,.0003,'ojo')
    cara.swell([(0,y,z,w,d,piel) for y,z,w,d in [(1.403,-.064,.031,.042),(1.44,-.025,.077,.091),(1.51,-.017,.108,.11),(1.572,-.005,.115,.122),(1.63,0,.105,.111),(1.68,.012,.035,.047)]],22)
    torso.bar((0,1.27,0),(0,1.471,0),[.083,.061,.073],piel)
    torso.swell([(0,y,0,w,d,c) for y,w,d,c in [(.505,.25,.188,bajo),(.54,.247,.186,gold),(.563,.244,.182,ropa),(.87,.196,.134,ropa),(.954,.145,.103,bajo),(1.04,.157,.115,ropa),(1.197,.205,.149,ropa),(1.305,.213,.108,ropa),(1.361,.093,.083,bajo)]],24)
    for h in [.918,.955,1.002]:
        torso.oval((0,h,0),(.193,.037,.14),rojo if h!=.955 else gold,18)
    for i in range(9):
        x=(i-4)*.049
        torso.line([(x*.58,.91,-.12+.8*x*x),(x,.6,-.18+1.6*x*x),(x,.519,-.19+1.65*x*x)],[.005,.005,.009],gold if i%2 else bajo,5)
    for l,s in sides:
        x=s*.106
        piernas.line([(x,.85,0),(x,.54,.016),(x*1.11,.28,-.025*s),(x*1.1,.099,-.04*s)],[.103,.095,.076,.044],bajo,14)
        piernas.oval((x*1.1,.065,-.05-.04*s),(.068,.063,.131),ink)
        for i in range(4):
            piernas.oval((x*1.11,.13+i*.043,-.034*s),(.055+i*.007,.028,.069),gold if i==1 else ropa)
        cara.oval((s*.111,1.506,0),(.024,.041,.029),piel)
        gesto.oval((s*.118,1.466,-.014),(.008,.029,.009),gold)
        gesto.oval((s*.046,1.527,-.122),(.031,.014,.009),ivory)
        gesto.oval((s*.045,1.528,-.131),(.012,.014,.005),ink)
        gesto.oval((s*.041,1.533,-.137),(.004,.004,.003),white)
        gesto.line([(s*.016,1.532,-.133),(s*.046,1.545,-.132),(s*.083,1.542,-.114)],[.002,.004,.003],ink)
        for j in range(4):
            if remera and s<0 and j==2:continue
            def ceja(k):return (s*(.015+k*.017),1.556+.008*sin(k*.72),-.133+.006*k)
            gesto.line([ceja(j),ceja(j+1)],.005,pelo,6)
        for i in range(6):
            a=.39+i*.32
            cabello.line([(s*.036,1.649,0),(s*.112*sin(a),1.594,-.113*cos(a)),(s*.115*sin(a),1.43+.024*cos(i),-.068*cos(a)+.071)],[.044,.031,.012],'bbb6ad' if mayor and i<4 else pelo,7)
        hombro=joint('Brazo'+l,centro,(s*.194,1.286,0))
        manga=Skin('Manga'+l,hombro,.0025)
        mano=(s*.326,1.053,-.261) if s==1 else (-.187,.929,-.184)
        codo=(s*.279,1.036,.018)
        manga.line([(s*.172,1.29,0),(s*.218,1.26,0),codo],[.073,.095,.068],ropa,14)
        manga.oval(codo,(.076,.076,.076),bajo)
        manga.bar(codo,mano,[.061,.055,.036],piel)
        for j in range(3):
            manga.oval(V(codo).lerp(V(mano),.72+j*.08),(.052,.053,.026),[rojo,gold,bajo][j])
        manga.oval(mano,(.052,.055,.043),piel)
        for j in range(4):
            a,b,c=mano
            manga.oval((a+s*.017,b+.017*j-.024,c-.032),(.033,.011,.02),piel if remera or mayor else '44476a')
    cara.oval((0,1.497,-.125),(.026 if mayor else .016,.026,.018),piel)
    gesto.line([(-.033,1.463,-.115),(0,1.458,-.121),(.034,1.467,-.113)],.004,'7d313a')
    cabello.oval((0,1.618,.023),(.131,.103,.141),pelo,18)
    pieza=Skin('Herramienta','BrazoD',.002)
    if remera:
        cabello.oval((0,1.661,.129),(.099,.092,.108),ink)
        for i in range(7):
            cabello.bar(((i-3)*.02,1.647,.103),((i-3)*.027,1.756,.13),[.006,.011],gold)
        pieza.bar((.35,.277,-.274),(.311,1.922,-.251),[.029,.018,.023],'824635')
        pieza.oval((.359,.238,-.276),(.102,.233,.024),'b56835')
        pieza.oval((.359,.238,-.3),(.032,.19,.009),gold)
        torso.line([(-.13,1.326,-.06),(.076,1.141,-.139),(.13,.99,-.092)],[.032,.026,.016],ivory)
    elif mayor:
        gesto.oval((.013,1.463,-.122),(.007,.005,.004),gold)
        torso.oval((0,.761,-.151),(.124,.116,.04),bajo)
        for i in range(8):
            torso.oval(((i-3.5)*.027,.739,-.192),(.004,.018,.005),ivory)
        for s in [-1,1]:
            torso.oval((s*.052,1.21,-.156),(.047,.049,.016),gold)
            torso.oval((s*.052,1.21,-.165),(.041,.041,.013),'89b9bf')
        pieza.bar((.326,.98,-.268),(.326,1.25,-.268),[.026,.027,.022],jade)
        pieza.bar((.326,1.25,-.268),(.326,1.38,-.268),[.012,.023],'cddadd')
    else:
        for s in [-1,1]:
            cabello.line([(s*.06,1.66,-.066),(s*.09,1.586,-.09),(s*.078,1.493,-.106)],[.022,.018,.003],'ffd885')
        for i in range(5):
            torso.oval(((i-2)*.047,.97,-.14),(.019,.084+i*.011,.017),'985431')
        pieza.bar((.326,.842,-.265),(.326,1.31,-.265),[.048,.037,.048],ivory)
        pieza.oval((.326,1.127,-.265),(.047,.027,.047),rojo)
    scale=alto/1.72
    for obj in nodes.values():
        obj.location.x*=ancho
        obj.location.z*=scale
    for item in pieces:
        for p in item.points:
            p.x*=ancho
            p.z*=scale
