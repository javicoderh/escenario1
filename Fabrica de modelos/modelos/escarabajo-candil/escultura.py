"""M1. El eje de apertura de cada élitro se encuentra junto a la sutura dorsal."""
body=joint('Centro','Raiz',(0,.35,0))
head=joint('Cabeza',body,(0,.4,-.32))
a=Skin('Coraza',body,.009)
a.oval((0,.375,.095),(.38,.251,.52),'302537',20)
a.oval((0,.493,-.208),(.392,.192,.24),jade,20)
lamp=Skin('Farol',body,.004,'farol')
lamp.oval((0,.285,.13),(.329,.191,.444),'ebb96b',18)
for i in range(5):
    h=.226+.014*abs(i-2)
    lamp.oval((0,h,-.19+.154*i),(.288-.019*abs(i-2),.128,.108),ivory,14)
mask=Skin('Yelmo',head,.006)
mask.swell([(0,.267,-.431,.107,.111,ink),(0,.337,-.43,.26,.16,'78422e'),
 (0,.407,-.443,.306,.176,ivory),(0,.495,-.46,.297,.172,'236040'),
 (0,.547,-.394,.256,.157,jade),(0,.615,-.357,.074,.077,'378456')])
horn=Skin('Cuerno',head,.005,'ambar')
path=[(0,.472,-.51),(0,.541,-.565),(-.008,.615,-.598),(-.016,.701,-.596),(.008,.754,-.565)]
horn.line(path,[.092,.106,.081,.095,.082],['67351c','a3480b','de6d0d','ffbb24','ffeb87'],7)
joint('Testa',head,(0,.74,-.63))
for label,s in sides:
    for i in range(3):
        x=s*(.033+.019*i)
        horn.line([(x,.568+.045*i,-.654),(x*.49,.589+.045*i,-.677),(x,.627+.045*i,-.656)],.0026,'ffdb63',4)
    lid=joint('Placa'+label,body,(s*.018,.622,-.115))
    plate=Skin('Elitro'+label,lid,.008)
    def surface(t,u):
        k=sin(t*pi*.84+.45)**.67
        return (s*(.009+.418*k*sin(u)),.405+.347*k*cos(u)-.057*t,-.244+.881*t)
    ts=[0,.06,.16,.28,.4,.52,.64,.76,.86,.94,1]
    rows=[]
    for t in ts:
        arc=[surface(t,k*.148) for k in range(12)]
        ring=arc+[(x,y-.031,z) for x,y,z in reversed(arc)]
        rows.append([plate.pt(p,('286444' if i<6 else '123b30') if i<12 else '401e24',i/23,t) for i,p in enumerate(ring)])
    plate.loft(rows)
    for u in [.035,.54,1.105,1.61]:
        plate.line([surface(t,u) for t in ts],.0125,'d57631',7)
    for t in [0,.995]:
        plate.line([surface(t,i*.145) for i in range(12)],.011,honey,7)
    for i in range(6):
        z=-.12+i*.097
        a.panel([(s*.32,.44,z-.12),(s*.395,.40,z),(s*.342,.31,z+.116),(s*.28,.325,z)],['ae827a','ffdbb8'],.014,(1,0,0))
    eye=joint('Mirada'+label,head,(s*.174,.403,-.573))
    pupil=Skin('Ojo'+label,eye,.002)
    for z,r,c in [(-.567,.079,ink),(-.583,.064,honey),(-.598,.036,ink)]:
        pupil.oval((s*.174,.41,z),(r,r,.031),c)
    pupil.oval((s*.191,.42,-.632),(.011,.013,.006),white,8,5)
    mask.line([(0,.386,-.642),(s*.12,.443,-.619),(s*.246,.50,-.56),(s*.316,.462,-.44)],[.015,.034,.039,.021],['fbac34',jade,jade,gold],8)
    jaw=joint('Boca'+label,head,(s*.102,.31,-.52))
    Skin('Mandibula'+label,jaw,.004).line([(s*.124,.332,-.524),(s*.096,.311,-.613),(s*.04,.273,-.648),(s*.015,.31,-.664)],[.052,.041,.023,.002],['643e34','512d2b','73473e',ivory])
    for i in range(3):
        z=(i-1)*.33
        id=label+str(i+1)
        toe=(s*(.49 if i!=1 else .57),.049,z*1.34)
        upper,lower,foot,p=leg(id,(s*.259,.32,z*.82),(s*.443,.33,z*1.14),toe,.075,['572e28','216042','e39445'])
        for k in [-1,1]:
            foot.line([toe,(toe[0]+.026*k,.052,toe[2]-.043),(toe[0]+.049*k,.01,toe[2]-.089)],[.038,.029,.006],['462936','824c37',ivory])
        if id=='I1':
            cord=Skin('Amarra','RodillaI1',.002,'fibra')
            for j in range(2):
                rope=[(-.469+.067*cos(t),.147-.018*t/tau+.005*sin(t*9+j*pi),-.408+.067*sin(t)) for t in [tau*l/24 for l in range(61)]]
                cord.line(rope,.011,[gold,'ac5921'][j],6)
            end=joint('Cabo',p,(-.509,.085,-.439))
            Skin('Cuerda',end,.003,'fibra').line([(-.509,.085,-.439),(-.571,.022,-.455),(-.649,.017,-.39),(-.733,.013,-.407)],[.019,.018,.014,.006],[gold,'a35c28',gold,'b97838'])
