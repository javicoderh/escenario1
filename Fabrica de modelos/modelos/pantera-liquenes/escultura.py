"""M5 · felino de sombra con rosetas y charreteras de liquen."""
exec((base/'blender'/'cuadrupedos.py').read_text(encoding='utf-8'))
fur='404375'
spine,chest=cuadrupedo(.721,.28,.585,.74,.299,.288,fur,'21203c','575888',cat=True)
chest.line([(0,.73,-.49),(0,.832,-.788),(0,.744,-1.02)],[.3,.26,.187],fur,16)
head=joint('Cabeza',spine,(0,.782,-.944))
mask=rostro(head,.749,-1.216,1.19,fur,'bc8198','dbfc38',True)
for l,s in sides:
    for i in range(6):
        mask.line([(s*.17,.68+.035*i,-1.17),(s*.264,.627+.046*i,-1.091),(s*.28,.56+.056*i,-1.035)],[.076,.052,.003],[fur,'555787',ink],7)
    shoulder=joint('Escapula'+l,spine,(s*.167,.945,-.552))
    moss=Skin('Liquen'+l,shoulder,.003,'fibra')
    for j in range(21):
        a=.15+(j%5)*.225
        z=-.858+(j//5)*.142+.031*sin(j*3)
        x=(.296+.018*cos(j))*sin(a)*s
        y=.721+.309*cos(a)
        c=['9dbb22','bbd635','829b1c','e6e94c'][j%4]
        moss.panel([(x,y,z),(x+s*.105,y+.022,z-.044),(x+s*.153,y-.077,z+.013),
          (x+s*.129,y-.123,z+.075),(x+s*.071,y-.072,z+.071),(x,y,z+.126)],c,.022)
tail=[(0,.802,.932),(.12,.756,1.196),(.202,.813,1.413),(.226,1.095,1.531),(.144,1.34,1.498),(.053,1.482,1.36),(-.029,1.435,1.194),(-.051,1.311,1.158)]
parent='Centro'
for i in range(len(tail)-1):
    parent=joint('Cola'+str(i),parent,tail[i])
    k=Skin('Anillo'+str(i),parent,.003,'fibra' if i<4 else 'laca')
    r=.086-.006*i
    k.bar(tail[i],tail[i+1],[r,r,r-.006],[fur,fur,'26213d'] if i<4 else ['95546c','e6a5a1','c58089'])
    k.oval(tail[i],(r,r,r),'26213d' if i<4 else 'b67686',9,5)
joint('PuntaCola',parent,tail[-1])
