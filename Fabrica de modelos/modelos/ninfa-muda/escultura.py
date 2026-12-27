"""M8 · Placas móviles sobre un tórax vivo. Las palas dejan libre la cara."""
body=joint('Centro','Raiz',(0,.614,0))
head=joint('Cabeza',body,(0,.628,-.506))
a=Skin('Torax',body,.006)
for i in range(7):
    f=sin((i+1)*pi/8)
    a.oval((0,.555+.146*f,-.52+.235*i),(.4+.297*f,.265+.251*f,.312),['842945','a13c5a','772544'][i%3],18,9)
face=Skin('Frente',head,.004)
face.oval((0,.633,-.731),(.51,.335,.282),'ad4461',18,9)
face.oval((0,.647,-.948),(.173,.19,.103),'efaf86')
for l,s in sides:
    eye=Skin('Ojo'+l,head,.005,'ojo')
    eye.oval((s*.289,.687,-.947),(.156,.174,.102),'44152f')
    eye.oval((s*.268,.753,-1.022),(.042,.057,.034),'ffbcbd')
    face.line([(s*.116,.509,-.995),(s*.157,.43,-1.028),(s*.052,.356,-1.111)],[.062,.039,.004],[plum,honey,ivory])
    for i in range(2):
        z=-.236+i*.758
        u,b,p,node=leg(l+str(i+1),(s*.53,.556,z),(s*.89,.388,z+.145),(s*.988,.082,z+.199),.138,[plum,'a75c66','db985e'])
        p.oval((s*1.029,.063,z+.205),(.112,.063,.144),plum)
    arm=joint('Pala'+l,body,(s*.458,.532,-.48))
    claw=Skin('Azada'+l,arm,.006)
    claw.line([(s*.458,.532,-.48),(s*.672,.455,-.794),(s*.59,.351,-.937),(s*.546,.191,-1.224),(s*.47,.036,-1.426)],
        [.141,.198,.161,.122,.004],[plum,'ca7950',ivory,'ecab68','6f3b37'],12)
    for j in range(4):
        x=s*(.391+j*.112)
        claw.line([(x,.292,-.986),(x,.199,-1.122),(x*.85,.071,-1.38+.052*abs(j-1))],[.098,.074,.004],[ivory,'dc9651','713642'])
    joint('Diente'+l,arm,(s*.472,.095,-1.408))
    shell=joint('Valva'+l,body,(s*.092,1.115,0))
    skin=Skin('Exuvia'+l,shell,.007,'ambar')
    for j in range(5):
        z=-.54+.293*j
        h=sin(pi*(j+1)/6)
        skin.line([(s*.13,.956+.238*h,z),(s*.398,.86+.299*h,z),(s*.65,.759+.188*h,z),(s*(.721+.09*h),.665,z)],
           [.122,.221,.189,.052],[honey,'ffc174','f1a84f','823937'],12,1.11,(0,0,1))
    wing=joint('Membrana'+l,body,(s*.071,1.203,-.239))
    film=Skin('Vena'+l,wing,.002,'vitral')
    film.panel([(s*.071,1.203,-.239),(s*.293,1.37,-.052),(s*.398,1.434,.454),(s*.201,1.421,.439)],['b7557c','eca0b9','ffdaeb'],.042)
    for i in range(5):film.line([(s*.071,1.222,-.239),(s*(.151+i*.05),1.446,.26+.04*i)],[.013,.002],'c98da9',5)
