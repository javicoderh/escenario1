"""M2. Dos pares portantes, pares de hoces con distinta silueta."""
body=joint('Centro','Raiz',(0,.79,0))
neck=joint('Torax',body,(0,.86,-.102))
head=joint('Cabeza',neck,(0,1.431,-.277))
tail=joint('Cola',body,(0,.814,.08))
a=Skin('Vaina',tail,.007,'fibra')
for i in range(4):
    t=i/4
    r=.165-.069*t
    a.line([(0,.824-.064*i,.037+.16*i),(0,.828-.064*i,.237+.16*i),(0,.723-.081*i,.365+.16*i)],
           [r*.82,r,.012 if i==3 else r*.72],['8a9430',bamboo,leaf],12)
stalk=Skin('Caña',neck,.007,'fibra')
stalk.line([(0,.67,.045),(0,.803,-.08),(0,.956,-.125),(0,1.19,-.216),(0,1.302,-.243),(0,1.434,-.271)],
           [.063,.165,.108,.083,.112,.065],[leaf,'ced13c','889417',bamboo,'9ca722',violet],14)
for y,z,r in [(.926,-.119,.116),(1.32,-.25,.108)]:
    stalk.swell([(0,y-.044,z,r*.89,r*.89,leaf),(0,y-.01,z,r,r,'b27826'),(0,y+.014,z,r*1.09,r*1.09,gold),(0,y+.029,z,r*.88,r*.88,'664321')])
mask=Skin('Mascara',head,.0065)
mask.swell([(0,1.369,-.419,.012,.035,leaf),(0,1.474,-.349,.126,.106,bamboo),
 (0,1.57,-.289,.232,.133,'c2d31a'),(0,1.63,-.272,.197,.12,leaf),(0,1.66,-.251,.081,.075,bamboo)])
mask.line([(0,1.373,-.455),(0,1.527,-.457),(0,1.644,-.356)],[.005,.027,.007],['ffea51','d8db17',gold],6)
for label,s in sides:
    eye=joint('Mirada'+label,head,(s*.155,1.541,-.365))
    lens=Skin('Facetas'+label,eye,.003,'ojo')
    for r,c,z in [(.081,ink,-.365),(.067,lime,-.392)]:
        lens.line([(s*.077,1.474,z-.025),(s*.142,1.551,z),(s*.214,1.602,z+.036),(s*.238,1.64,z+.053)],[r*.28,r,r*.71,.003],c,12)
    for x,y,r in [(.152,1.585,.019),(.125,1.566,.008)]:
        lens.oval((s*x,y,-.451),(r,r,.009),white,8,5)
    ant=joint('Antena'+label,head,(s*.069,1.613,-.317))
    Skin('Sensor'+label,ant,.002).line([(s*.069,1.613,-.317),(s*.135,1.755,-.281),(s*.269,1.877,-.196),(s*.387,1.919,-.108),(s*.482,1.892,-.07)],
        [.018,.016,.013,.009,.001],[ink,'9c9b24',bamboo,leaf,ink])
    for i in [1,2]:
        sign=2*i-3
        id=label+str(i)
        toe=(s*.689,.046,sign*.535+.068)
        upper,lower,foot,p=leg(id,(s*.109,.769,sign*.105),(s*.385,1.057,sign*.265),toe,.044,['746c1e',bamboo,gold])
        for k in [-1,1]:
            foot.line([toe,(s*.715+.024*k,.04,toe[2]-.065),(s*.741+.035*k,.007,toe[2]-.102)],[.031,.023,.004],[leaf,'563927',ink])
    base=(s*.071,1.145,-.201)
    crook=(s*.285,.98,-.379)
    wrist=(s*.411,1.403,-.497)
    arm=joint('Brazo'+label,neck,base)
    elbow=joint('Codo'+label,arm,crook)
    blade=joint('Hoz'+label,elbow,wrist)
    Skin('Biceps'+label,arm).bar(base,crook,[.042,.056,.039,.046,.055],[gold,bamboo,leaf,bamboo,gold])
    fore=Skin('Bambu'+label,elbow,.006,'fibra')
    fore.bar(crook,wrist,[.056,.041,.048,.062,.083,.052],[violet,'902594',leaf,bamboo,'c6ce1b',gold])
    fore.line([(s*.264,1.002,-.387),(s*.306,1.071,-.466),(s*.328,1.201,-.506),(s*.382,1.324,-.55)],[.044,.048,.034,.009],['4e134c','d241bd',violet,plum])
    hook=Skin('Silice'+label,blade,.006)
    edge=[(.411,1.403),(.469,1.436),(.569,1.354),(.681,1.205),(.75,1.046),(.776,.901),(.775,.798),(.722,.935),(.642,1.051)]
    if label=='D':edge.extend([(.60,1.092),(.605,1.131),(.562,1.122)])
    edge.extend([(.498,1.2),(.442,1.285)])
    hook.panel([(s*x,y,-.498-(1.41-y)*.25) for x,y in edge],[ivory,white,white,'f2dbbf'],.042,(0,0,1))
    hook.line([(s*x,y,-.514-(1.41-y)*.25) for x,y in edge[:7]],[.018,.015,.013,.01,.007,.004,.001],white,5)
    joint('Filo'+label,blade,(s*.775,.798,-.651))
