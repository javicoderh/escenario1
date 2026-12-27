"""Los dos cérvidos tienen osamenta y ornamentos distintos."""
exec((base/'blender'/'cuadrupedos.py').read_text(encoding='utf-8'))
def ciervo(eira):
    k=1.255 if eira else 1
    fur='efdfba' if eira else 'fff0d6'
    shade='655779' if eira else 'a78e98'
    pale='fff7ee'
    def p(x,y,z):return (x*k,y*k,z*k)
    spine,chest=cuadrupedo(1.25*k,.244*k,.51*k,.63*k,.3*k,.286*k,fur,shade,'ebd9ce')
    neck=joint('Cuello',spine,p(0,1.3,-.49))
    ruff=Skin('Crin',neck,.004,'fibra')
    ruff.line([p(0,1.14,-.54),p(0,1.418,-.59),p(0,1.65,-.698),p(0,1.77,-.75)],
        [.246*k,.229*k,.151*k,.146*k],[shade,fur,pale,fur],16)
    head=joint('Cabeza',neck,p(0,1.77,-.725))
    rostro(head,1.788*k,-.829*k,.838*k,fur,'b37f79','61e6b5' if eira else 'efc996')
    tail=joint('Cola','Centro',p(0,1.38,.786))
    plume=Skin('Estela',tail,.004,'fibra')
    for j in range(7):
        a=j*2.4
        plume.line([p(0,1.38,.786),p(.08*cos(a),1.22,.986),p(.115*sin(a),.897+.081*sin(a),1.032),
            p(.117*sin(a),.735+.134*cos(a),1.152)],[.046*k,.066*k,.045*k,.003],[shade,fur,pale,fur],7)
    for l,s in sides:
        for i in range(15):
            z=-.82+(i%5)*.093
            x=.107+.043*(i%3)
            h=1.77-.209*(i//5)-.037*(i%5)
            ruff.line([p(s*x,h,z),p(s*(x+.04),h-.12,z+.059),p(s*(x+.066),h-.204,z+.09),
                p(s*(x+.04),h-.35-.084*cos(i*2),z+.17)],[.043*k,.072*k,.049*k,.001],[shade,fur,pale,fur],7)
        antler=Skin('Asta'+l,head,.004,'laca')
        points=[p(s*x,y,z) for x,y,z in ([(.09,1.88,-.81),(.21,2.06,-.77),(.51,2.21,-.708),(.747,2.39,-.606),
            (.709,2.64,-.59),(.82,2.902,-.604)] if eira else [(.088,1.88,-.81),(.112,1.986,-.77),(.245,2.035,-.75),(.259,2.084,-.72),(.206,2.146,-.714),(.192,2.202,-.726)])]
        f=1.43 if eira else 1
        antler.line(points,[v*f for v in [.058,.043,.046,.033,.02,.002]],['352844','72586a','b29487','ad8e77',ivory,gold],11)
        for j in range(1,4 if eira else 2):
            a,b,c=points[j+1]
            antler.line([(a,b,c),(a-s*.087,b+.08,c-.053),(a-s*.096,b+(.398 if eira else .12),c-.048)],[.041,.029,.002],[shade,ivory,gold],8)
        joint('Punta'+l,head,points[-1])
        if eira:
            for j in range(3):
                a,b,c=points[2+j]
                a+=s*(.18 if j==1 else -.083 if j==2 else -.143)
                antler.line([points[2+j],(a,b,c)],[.023,.013],gold)
                tag=joint('Farol'+l+str(j),head,(a,b,c))
                lamp=Skin('Candil'+l+str(j),tag,.003,'farol')
                lamp.line([(a,b-h,c) for h in [0,.15,.21,.32,.395,.44]],[.01,.012,.055,.092,.051,.005],
                    ['86532f',gold,'e69131','ffe7a3','f7822c',gold],11)
    if eira:
        tag=joint('Cinta','TobilloI2',p(-.206,.221,.767))
        knot=Skin('Nudo',tag,.003,'fibra')
        knot.oval(p(-.197,.203,.767),(.121,.073,.119),'c11a36')
        for j in [-1,1]:
            knot.line([p(-.213,.2,.788),p(-.319,.24+.05*j,.895),p(-.403,.185+.09*j,1.092)],
               [.063,.055,.021],['a0082c','fe3442','c11846'],7,.34)
    else:
        for s in [-1,1]:
            ruff.line([p(.21*s,1.54,-.538),p(.221*s,1.252,-.691),p(0,1.128,-.801)],.018,'804d29')
        tag=joint('Racimo',neck,p(0,1.128,-.801))
        seed=Skin('Semillas',tag,.003,'ambar')
        for i in range(7):
            x=(i%3-1)*.092 if i<6 else 0
            y=1.005-.089*(i//3)
            seed.line([(0,1.132,-.801),(x,y+.06,-.846),(x,y,-.868),(x,y-.084,-.866)],
               [.012,.029,.046,.008],['79372a','99622f',gold,'9a492b'],9)
        bead=Skin('Perla',head,.001,'ojo')
        bead.oval((0,2.094,-.746),(.034,.048,.034),'b6f7ff')
