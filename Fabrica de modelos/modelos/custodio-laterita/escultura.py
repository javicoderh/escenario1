"""M7 · Bloques biselados con inclusiones de óxido y rueda de esclusa."""
rust,brown,red,metal='ab4936','522733','d96241','805a49'
center=joint('Centro','Raiz',(0,1.297,0))
torso=joint('Torso',center,(0,1.466,0))
head=joint('Cabeza',torso,(0,2.31,0))
def block(a,x,y,z,w,h,d,tone=rust):
    rings=[]
    for j,(v,r,k) in enumerate([(-1,.69,brown),(-.59,.97,rust),(.46,1,tone),(.96,.73,red)]):
        row=[]
        for i in range(8):
            t=tau*(i+.5)/8
            row.append(a.pt((x+w*sin(t)*r,y+h*(v+.055*sin(i*2.7)),z+d*cos(t)*r),k,i/8,j/3))
        rings.append(row)
    a.loft(rings)
    for i in range(9):
        f=.051+.025*sin(i*3)
        a.oval((x+.59*w*sin(i*4.6),y+.45*h*cos(i*3.8),z-d*.893),(w*f,h*f,.013),brown,6,4)
waist=Skin('Cadera',center,.013)
block(waist,0,1.29,0,.43,.265,.326)
chest=Skin('Pectoral',torso,.011)
for i in range(3):block(chest,0,1.6+i*.254,0,.351+i*.104,.199,.324+.035*i)
mask=Skin('Visera',head,.009)
block(mask,0,2.36,0,.32,.18,.314)
mask.oval((0,2.528,0),(.307,.138,.288),ink)
block(mask,0,2.686,0,.47,.157,.424)
light=Skin('Ascuas',head,.001,'farol')
for l,s in sides:
    light.bar((s*.057,2.509,-.288),(s*.201,2.54,-.23),[.026,.027],['ff9922',gold],6)
    hip=(.213*s,1.23,0)
    knee=(s*.38,.709,-.171)
    ankle=(s*.421,.189,.038)
    u,b,foot,p=leg(l+'1',hip,knee,ankle,.186,[brown,rust,red])
    block(u,.29*s,.984,-.086,.211,.336,.213)
    block(b,*knee,.221,.197,.229)
    block(b,.407*s,.419,-.023,.237,.241,.227)
    block(foot,.423*s,.179,-.075,.284,.148,.337)
    foot.swell([(.423*s,.003,-.057,.289,.38,brown),(.423*s,.112,-.057,.289,.38,metal)],8)
    for j in range(3):block(foot,.423*s+(j-1)*.142,.161,-.294,.096,.097,.139)
    arm=joint('Hombro'+l,torso,(s*.526,2.206,0))
    a=Skin('Gorra'+l,arm,.012)
    block(a,s*.616,2.164,0,.332,.361,.35)
    a.bar((s*.619,2.12,0),(s*.794,1.728,0),[.18,.147,.18],[rust,brown,red])
    elbow=joint('Codo'+l,arm,(s*.794,1.728,0))
    if s==1:
        b=Skin('Contrapeso',elbow,.013)
        block(b,.814,1.423,-.105,.326,.374,.351)
        hand=joint('Martillo',elbow,(.837,1.108,-.202))
        fist=Skin('Nudillos',hand,.009)
        block(fist,.838,.989,-.248,.32,.292,.32)
        for i in range(3):block(fist,.84+(i-1)*.17,.964,-.506,.114,.148,.137)
        joint('Impacto',hand,(.847,.762,-.398))
    else:
        moss=Skin('Musgo',arm,.006,'fibra')
        for j in range(19):
            moss.oval((-.693+.136*sin(j*2),2.409+.043*sin(j*2.4),.227*cos(j*3.7)),(.154,.101,.093),[leaf,lime,bamboo][j%3],7,4)
        axle=Skin('Eje',elbow,.005)
        axle.bar((-.847,2.08,0),(-.896,.905,0),[.131,.116,.123],['be8146','844427','c3854a'],6)
        hub=joint('Rueda',elbow,(-1.006,1.756,0))
        wheel=Skin('Radios',hub,.005)
        def rim(t,r=.545,x=-1.006):return (x,1.756+r*cos(t),r*sin(t))
        for i in range(12):
            t=i*tau/12
            wheel.line([rim(t,0),rim(t)],[.036,.049],['80462e','d49750'],5)
            wheel.line([rim(t),rim(t+tau/12)],[.077,.077],['a76834','e6a15c'],7)
            wheel.oval(rim(t,.55,-1.071),(.034,.041,.041),metal,7,4)
        wheel.line([rim(0,0,-.764),rim(0,0,-1.199)],[.112,.136],metal,10)
rope=Skin('Soga',joint('Tensor',center,(0,1.24,-.252)),.003,'fibra')
for i in range(3):
    rope.line([(.17-.58*j/18+.013*cos(j+i*2.1),1.265-.54*j/18-.215*sin(pi*j/18)+.014*sin(j+i*2.1),-.32-.08*sin(j*pi/18))for j in range(19)],.018,['af6d32','f6c571',ivory][i],6)
