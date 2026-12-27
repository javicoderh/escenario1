"""M3. La mandíbula inferior arrastra los dos sacos y sus discos de inserción."""
oil,deep,blue,ochre,skin='225375','122e41','4283a2','d68538','f4bf94'
body=joint('Centro','Raiz',(0,.478,0))
head=joint('Cabeza',body,(0,.735,-.32))
chin=joint('Quijada',head,(0,.755,-.37))
joint('Boca',head,(0,.81,-.828))
a=Skin('Lomo',body,.012)
a.oval((0,.516,.077),(.595,.509,.655),oil,24,14)
a.oval((0,.43,-.196),(.489,.4,.455),skin,18,10)
for j in range(4):
    a.oval((0,.26+.104*j,-.494),(.259+.038*j,.112,.145),['c78b68','eda981','f7c699',ivory][j],14)
mask=Skin('Frente',head,.008)
mask.swell([(0,.751,-.446,.389,.308,ink),(0,.784,-.46,.486,.324,skin),
 (0,.812,-.467,.477,.342,oil),(0,.888,-.447,.441,.315,blue),(0,1.001,-.421,.302,.221,oil),
 (0,1.074,-.348,.09,.074,deep)],20)
lip=Skin('Labio',chin,.006)
lip.oval((0,.723,-.499),(.446,.099,.292),skin,18)
lip.oval((0,.773,-.53),(.405,.052,.264),'843346')
lip.oval((0,.812,-.641),(.194,.038,.133),'fa8184')
for j in range(6):
    t=j*.039
    mask.line([(-.28+t,.763,-.526-t),(-.171,.724,-.579-t),(0,.719,-.59-t),(.171,.724,-.579-t),(.28-t,.763,-.526-t)],.014,'a84f4a')
for l,s in sides:
    eye=joint('Mirada'+l,head,(s*.255,.99,-.537))
    view=Skin('Ojo'+l,eye,.004,'ojo')
    mask.oval((s*.258,1.003,-.54),(.193,.17,.149),deep,16)
    view.oval((s*.252,1.005,-.632),(.126,.113,.09),honey,16)
    view.oval((s*.252,1.037,-.709),(.101,.022,.023),ink)
    view.oval((s*.212,1.063,-.71),(.021,.014,.014),white,8)
    lid=joint('Parpado'+l,head,(s*.258,1.006,-.543))
    Skin('Ceja'+l,lid,.005).line([(s*.111,1.019,-.65),(s*.196,1.12,-.615),(s*.31,1.127,-.606),(s*.415,1.044,-.566)],[.033,.072,.064,.023],[deep,oil,blue,oil])
    mask.oval((s*.069,.948,-.751),(.027,.013,.012),deep)
    sack=(s*.303,.592,-.655)
    link=joint('Saco'+l,chin,sack)
    rad=.192 if s<0 else .157
    Skin('Odre'+l,link,.004,'saco').oval(sack,(rad,rad*1.04,rad),'b4d6e2',20,11)
    for k in range(3):
        x=s*(.303+.033*k)
        lip.oval((x,.546+.038*k,-.774),(.016,.012,.012),white,7,4)
    for i in range(5):
        for j in range(5):
            t=.23+i*.277+.11*sin(3*j+i)
            q=.04+j*.345
            r=.036+.051*(1+sin(i*7+j*12.7))*.5
            a.oval((s*.576*sin(t)*cos(q),.515+.492*cos(t),.083+.65*sin(t)*sin(q)),(r,r*.81,r*1.16),[deep,oil,blue,oil][(i+j)%4],9,5)
    for i in [1,2]:
        back=i==2
        hip=(s*.375,.488,.31 if back else -.221)
        knee=(s*.636,.349 if back else .403,.071 if back else -.261)
        toe=(s*(.677 if back else .514),.082,.483 if back else -.57)
        upper,lower,foot,j=leg(l+str(i),hip,knee,toe,.155 if back else .103,[deep,oil,blue])
        if back:
            upper.oval((s*.559,.374,.25),(.259,.263,.326),oil,16,10)
            lower.oval((s*.681,.206,.259),(.149,.155,.25),ochre,12)
            for k in range(14):
                t=k*2.4
                upper.oval((s*(.715+.064*cos(t)),.46+.082*sin(t),.225+.139*cos(t)),(.058,.061,.079),ochre,8,4)
        for k in range(4):
            x=toe[0]+s*(k-1.5)*.104
            z=toe[2]-.218+.041*abs(k-1.5)
            foot.line([toe,((toe[0]+x)*.5,.05,z+.074),(x,.031,z)],[.055,.031,.025],[deep,oil,blue])
            foot.oval((x,.026,z),(.052,.025,.058),'e69f8f',10,5)
            foot.oval((x,.043,z),(.042,.014,.041),'83b4d3',8,4)
