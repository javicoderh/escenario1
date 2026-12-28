c=joint('Centro','Raiz',(0,1.33,0))
h=joint('Cabeza',c,(0,1.63,-1.42))
negro,vino,fuego='241928','a32c51','ff8d39'
testa=Skin('Yelmo',h,.011)
testa.oval((0,1.73,-1.92),(.95,.832,.82),negro,18,11)
piel=Skin('Placas',c,.012)
for i in range(7):
    piel.oval((0,1.33-.063*i,.989+.239*i),(1.04-.13*i,.8-.086*i,.55),[negro,plum][i%2],14)
for l,s in sides:
    piel.line([(.31*s,1.6,-1.95),(.81*s,1.6,-.75),(.82*s,1.49,.56),(.22*s,1.33,1.24)],[.44,.47,.473,.52],[ink,plum,negro,plum],12)
    e=Skin('Miel'+l,h,.008,'ojo')
    e.oval((s*.77,1.97,-2.11),(.371,.49,.491),fuego,16,11)
    e.oval((s*.88,2.18,-2.512),(.107,.102,.058),white)
    testa.line([(s*.33,2.39,-2.12),(s*.61,2.96,-2.4),(s*1.033,3.08,-2.53)],[.095,.062,.004],ink,9)
    for j in range(3):
        testa.line([(s*(.23+.18*j),1.71,-2.43),(s*(.33+.16*j),1.17,-2.47),(.19*s,.94,-2.766)],[.119,.064,.006],[ink,plum,honey])
        d=joint('Pata'+l+str(j),c,(s*.84,1.28,j-.98))
        pata=Skin('Tarso'+l+str(j),d,.007)
        pata.line([(s*.84,1.28,j-.98),(s*1.65,1.69,j*1.43-1.36),(s*1.946,.329,j*1.83-1.81),(s*2.11,.079,j*2.31-2.18),(s*2.24,.02,j*2.4-2.31)],[.161,.113,.09,.071,.008],[plum,ink,plum,honey,ink],10)
    for j in [0,1]:
        sentido=j*2-1
        ala=joint('Ala'+l+str(j),c,(s*.84,1.74,.47*sentido))
        cristal=Skin('Cristal'+l+str(j),ala,.003,'vitral')
        vena=Skin('Nervios'+l+str(j),ala,.009)
        def borde(u,v):
            return (s*(.84+(4.96-j*.5)*u),1.74+.58*u+.09*v,sentido*(.47+u*1.41+v*(.155+.94*sin(pi*u)**.68)))
        for i in range(12):
            a=i/12
            b=(i+1)/12
            for lado in [-1,1]:
                cristal.panel([borde(a,0),borde(a,lado),borde(b,lado),borde(b,0)],[vino,'b73954','642343','7a2445'],.023)
                vena.line([borde(a,lado),borde(b,lado)],.041,negro,6)
                vena.line([borde(a,0),borde(b,lado)],[.018,.011],plum,6)
        vena.line([borde(i/12,0) for i in range(13)],.043,ink)
        for i in range(2):
            ix=4*j+2*i+int(s<0)
            p=V(borde(.317+i*.232,.25-i*.42))
            luz=Skin('Celda'+str(ix),ala,.005,'farol')
            vena.oval(p,(.531,.181,.411),gold)
            luz.oval(p+V((0,.06,0)),(.478,.173,.368),fuego)
            for t in range(3):
                vena.oval(p+V(((t-1)*.166,.206,0)),(.046,.073,.069),plum)
    piel.line([(.3*s,1.48,1.18),(.12*s,1.43,1.98),(-.13*s,1.17,2.61),(.04*s,1.04,2.93)],.066,'cc7632')
piel.bar((0,1.26,2.53),(0,.839,2.91),[.091,.149,.181],gold)
