"""J1 · búfalo de agua. El yugo y sus tres compuertas tienen pivotes independientes."""
exec((base/'blender'/'cuadrupedos.py').read_text(encoding='utf-8'))
dark,fur,lit='301e37','513557','755773'
spine,chest=cuadrupedo(1.44,.757,.85,1.245,.81,.723,fur,dark,lit,bull=True)
neck=joint('Cuello',spine,(0,1.637,-.86))
mane=Skin('Melena',neck,.009,'fibra')
mane.oval((0,1.64,-1.181),(.691,.63,.651),fur,18,10)
head=joint('Cabeza',neck,(0,1.793,-1.392))
face=Skin('Frente',head,.007,'fibra')
face.oval((0,1.756,-1.614),(.607,.558,.552),dark,20,12)
face.line([(0,1.912,-1.863),(0,1.615,-2.103),(0,1.373,-2.395),(0,1.334,-2.55)],
  [.421,.381,.314,.166],[fur,fur,lit,dark],16)
face.oval((0,1.379,-2.545),(.337,.189,.122),'704563',15,8)
lip=Skin('Mentón',joint('Quijada',head,(0,1.323,-2.006)),.007)
lip.oval((0,1.191,-2.296),(.274,.127,.295),dark)
yoke=joint('Yugo',neck,(0,2.289,-1.226))
wood=Skin('Travesaño',yoke,.01)
tail=Skin('Borla',joint('Cola','Centro',(0,1.537,1.79)),.007,'fibra')
tail.line([(0,1.537,1.79),(.12,1.11,1.929),(.138,.57,1.891),(.17,.389,1.825),(.189,.171,1.818)],[.083,.051,.047,.127,.002],[dark,lit,dark,fur,dark])
for l,s in sides:
    face.oval((s*.161,1.411,-2.64),(.071,.05,.038),ink)
    eye=Skin('Ojo'+l,head,.003,'ojo')
    eye.oval((s*.358,1.818,-2.014),(.148,.128,.088),ink)
    eye.oval((s*.354,1.831,-2.078),(.08,.093,.054),ivory)
    eye.oval((s*.354,1.817,-2.112),(.05,.062,.031),'84402b')
    eye.oval((s*.361,1.845,-2.147),(.019,.019,.012),white)
    face.line([(s*.13,1.863,-2.111),(s*.339,1.938,-2.051),(s*.546,1.966,-1.914)],[.077,.099,.028],[lit,fur,dark])
    horn=Skin('Esmalte'+l,head,.007)
    pts=[(s*x,h,z) for x,h,z in [(.4,2.053,-1.673),(.852,1.967,-1.722),(1.268,1.92,-1.87),(1.595,1.978,-2.001),(1.783,2.173,-2.05),(1.824,2.434,-2.076),(1.95,2.655,-2.104)]]
    horn.line(pts,[.264,.288,.251,.211,.161,.089,.003],['50374e','281c2a','372737','593a4b','432f44','2c2434',ivory],16,1.16,(0,0,1))
    water=Skin('Agua'+l,head,.001,'ojo')
    water.line([(x,y+.222,z-.093) for x,y,z in pts[:5]],[.025,.096,.084,.042,.003],['519fa7','93deef','9deaff',white,white],10,.48,(0,1,0))
    joint('Punta'+l,head,pts[-1])
    wood.line([(0,2.326,-1.126),(s*.615,2.283,-1.138),(s*.931,2.04,-1.197),(s*.944,1.313,-1.442),(s*.686,1.16,-1.59),(0,1.087,-1.62)],
      [.118,.144,.138,.139,.114,.111],['9c2730','c7453a','99242b','c7453a','7b222e','af3a2d'],7)
    for j in range(3):
        wood.oval((s*.914,1.346+j*.063,-1.444),(.183,.045,.194),'c9915f')
    for j in range(28):
        z=-1.061+.363*(j%7)
        y=2.109-.235*(j//7)-.203*abs(z)
        x=.33+.094*(j//7)
        chest.line([(s*x,y,z),(s*(x+.167),y-.22,z+.087),(s*(x+.181),y-.464,z+.116),(s*(x+.223),y-.63-.119*sin(j),z+.099)],
         [.129,.149,.114,.001],[lit,fur,fur,dark],7)
    for j in range(8):
        x=s*(.041+j*.066)
        face.line([(x,2.244,-1.81),(x,2.203,-2.067),(x-.091,1.982,-2.17),(x-.113,1.81+.086*sin(j),-2.21)],[.071,.116,.094,.002],[lit,fur,fur,dark],7)
for j in range(7):
    x=.211+j*.049
    face.line([(x,2.048,-2.088),(x,1.89,-2.141),(x-.019,1.642+.127*sin(j*4),-2.143)],[.068,.057,.011],['9a813c','766226','57531b'],7)
for i in range(3):
    x=(i-1)*.569
    tag=joint('Campana'+str(i),yoke,(x,1.143,-1.643))
    bell=Skin('Compuerta'+str(i),tag,.004,'ambar' if i==1 else 'laca')
    bell.line([(x,1.133,-1.643),(x,.919,-1.664)],[.03,.04],gold)
    bell.swell([(x,y,-1.651,w,.113,k) for y,w,k in [(.611,.196,'884529'),(.674,.19,gold),(.864,.146,gold if i==1 else '944929'),(.952,.067,'784633')]],8)
    for s in [-1,1]:bell.line([(x+.148*s,.601,-1.75),(x+.112*s,.88,-1.75)],[.026,.019],gold)
