"""J2 · La horquilla exterior alarga el asta sobre cada candil."""
exec((base/'blender'/'cervidos.py').read_text(encoding='utf-8'))
ciervo(True)
for s in [-1,1]:
    side='D' if s==1 else 'I'
    crown=Skin('Ramal'+side,'Cabeza',.006)
    crown.line([(s*.606,2.78,-.887),(s*.991,3.015,-.796),(s*1.218,3.257,-.78),(s*1.458,3.191,-.75),(s*1.647,3.364,-.76)],
        [.077,.066,.061,.037,.003],['734428','bb7547','cf9366','936343',gold],10)
    crown.line([(s*.869,3.246,-.744),(s*1.184,3.64,-.81),(s*1.376,3.56,-.786)],[.059,.036,.004],['69402c','ba9067',gold],9)
    for j in range(3):
        name='Farol'+side+str(j)
        move=axis(((j-1)*s*.201,.22 if j==0 else .067,0))
        nodes[name].location+=move
        pt=nodes[name].location+axis(origins['Cabeza'])
        a=(pt.x,pt.z,-pt.y)
        crown.line([origins[name],a],[.021,.019],gold)
    spots=Skin('Manto'+side,'Espina',.002,'fibra')
    for j in range(4):
        h=1.571+.026*cos(j)
        spots.oval((.119*s,h,.72-j*.361),(.179,.233,.311),'99878a',11,6)
        for n in range(4):
            spots.oval((s*(.289-.019*(n%2)),h+.043*(n%2),.617-j*.361+.076*n),(.023,.034,.047),'fff2d2',7,4)
joint('Semilla','Cabeza',(0,3.25,-1.098))
bead=Skin('Gota','Semilla',.001,'farol')
bead.oval((0,3.25,-1.098),(.116,.171,.116),'ffac43')
