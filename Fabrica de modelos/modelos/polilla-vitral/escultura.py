"""M4. Teselas de vino separadas por costillas de latón."""
brass,cream,rose,peach='c38640','fff1c9','9e1849','ebbd95'
body=joint('Centro','Raiz',(0,.713,0))
head=joint('Cabeza',body,(0,.881,-.207))
joint('Emisor',head,(0,1.192,-.394))
coat=Skin('Gorguera',body,.007,'fibra')
coat.oval((0,.752,0),(.275,.294,.291),peach,16)
coat.line([(0,.74,.078),(0,.632,.208),(0,.426,.302),(0,.257,.389),(0,.168,.41)],[.17,.209,.142,.085,.006],['643642','995b51',peach,'704039',cream],14)
for row in range(3):
    for j in range(12):
        t=tau*(j+.5*row)/12
        x,z=sin(t),cos(t)
        y=.983-row*.118
        coat.line([(x*.151,y,z*.148),(x*.233,y-.092,z*.231),(x*.288,y-.154,z*.28),(x*(.364-row*.044),y-.2-.076*row,z*.32)],
                  [.053,.087,.059,.001],[cream,ivory,cream,peach],7,.81)
mask=Skin('Mascara',head,.005,'fibra')
mask.oval((0,.889,-.226),(.193,.172,.178),cream,14)
for l,s in sides:
    eye=joint('Mirada'+l,head,(s*.105,.923,-.34))
    lens=Skin('Ojo'+l,eye,.003,'ojo')
    lens.line([(s*.051,.86,-.372),(s*.107,.928,-.358),(s*.145,.985,-.319),(s*.165,1.012,-.297)],[.023,.062,.045,.004],[ink,rose,'77103b',ink],12)
    lens.oval((s*.122,.959,-.407),(.014,.023,.008),white,9)
    mask.line([(s*.084,.827,-.342),(s*.062,.768,-.395),(s*.018,.743,-.418)],[.028,.021,.003],plum)
    ant=joint('Antena'+l,head,(s*.052,1.004,-.31))
    comb=Skin('Pluma'+l,ant,.002,'fibra')
    def stem(u):
        return (s*(.052+.281*u*u),1.004+.61*u,-.31-.091*u)
    comb.line([stem(i/12) for i in range(13)],[.019-.017*i/12 for i in range(13)],brass)
    for j in range(10):
        x,y,z=stem(.094*j+.065)
        for k in [1,-1]:
            comb.line([(x,y,z),(x+s*k*.062,y+.053,z),(x+s*k*(.088+.03*sin(j*.45)),y+.133,z+.028)],[.011,.024,.001],[peach,cream,gold],5)
    for i in range(3):
        z=(i-1)*.217
        toe=(s*(.381+.106*i),.046,z*1.8)
        upper,lower,foot,j=leg(l+str(i+1),(s*.12,.641,z*.64),(s*(.296+.06*i),.472,z*1.2),toe,.035,[plum,brass,gold])
        foot.line([toe,(toe[0]+s*.018,.041,toe[2]-.04),(toe[0]+s*.035,.006,toe[2]-.069)],[.024,.016,.002],ink)
    for lower in [False,True]:
        name=('Abanico' if lower else 'Ala')+l
        hinge=joint(name,body,(s*.16,.751,.117 if lower else 0))
        web=Skin('Vidrio'+name,hinge,.002,'vitral')
        rim=Skin('Nervio'+name,hinge,.003)
        # Cada pareja tiene una planta, torsión y recorrido independientes.
        def panel(u,v):
            if lower:
                w=.366*sin(pi*u)**.65
                return (s*(.17+1.115*u),.764-.438*u+w*v,.14+.29*u+.06*(1-v*v))
            w=.312*sin(pi*u)**.92
            return (s*(.174+1.422*u),.792+1.105*u+w*v,.024+.178*u-.058*v+.08*sin(pi*u))
        def vein(pts,w=.011):
            rim.line(pts,w,brass,6)
        for v in [-1,-.28,.44,1]:
            vein([panel(j/20,v) for j in range(21)],.017 if abs(v)==1 else .009)
        palette=['83113c','b52558','641236','de4775','8c1142','c32e5a']
        for j,(a,b) in enumerate([(-1,-.28),(-.28,.44),(.44,1)]):
            step=[.001,.30+.045*j,.61-.044*j,.811+.038*j,.999]
            for k,(u,v) in enumerate(zip(step,step[1:])):
                edge=[panel(u+(v-u)*t/4,a) for t in range(5)]+[panel(u+(v-u)*t/4,b) for t in reversed(range(5))]
                web.panel(edge,[palette[(k+j)%6],palette[(k*2+j+1)%6]],.009,(0,0,1))
                if k:vein([panel(u,a),panel(u-.045,(a+b)/2),panel(u,b)],.008)
        if lower:
            def eyelid(u):
                return (s*(.53+.55*u),.525-.105*sin(u*pi)-.054*u,.197+.14*u)
            rim.line([eyelid(j/14) for j in range(15)],[.006+.022*sin(pi*j/14) for j in range(15)],gold,7)
            for k in range(4):
                x,y,z=eyelid(.17+.22*k)
                rim.line([(x,y,z),(x+s*(k-1.5)*.039,y-.102,z)],[.018,.003],gold,6)
