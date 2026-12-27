"""Construcción de pelvis, caja torácica y apoyos. Dimensiones absolutas en metros."""
def cuadrupedo(y,w,front,back,rf,rh,fur,shadow,light,cat=False,bull=False):
    center=joint('Centro','Raiz',(0,y,0))
    spine=joint('Espina',center,(0,y,-.05))
    chest=Skin('Pecho',spine,.006 if cat else .008,'fibra')
    chest.line([(0,y+dy*rf,z) for dy,z in [(.01,-front-rf*.72),(0,-front-rf*.43),(0,-front),(-.09,-front*.49),(.01,0),(.06,back*.61),(.05,back),(.08,back+rh*.47),(.08,back+rh*.82)]],
        [rf*.35,rf*.83,rf,rf*.88,rf*.76,rh*.86,rh,rh*.88,rh*.34],
        [shadow,light,fur,fur,light,fur,fur,light,shadow],22,w/rf)
    for l,s in sides:
        for i,d in enumerate([-1,1],1):
            tag=l+str(i)
            z=-front if i==1 else back
            x=s*w*.69
            hip=(x,y,z)
            knee=(x*1.13,y*.55,z-d*(.32 if cat else .22)*y)
            ankle=(x*1.17,y*.116,z+d*y*.118)
            r=w*(.46 if bull else .39 if cat else .29)
            upper,lower,foot,p=leg(tag,hip,knee,ankle,r,[shadow,fur,light])
            upper.line([hip,(x*1.12,y*.84,z),knee],[w*.58,w*.63,r*.69],[light,fur,shadow],13,.8)
            lower.oval(knee,(r*.83,r*.93,r*.89),fur,10,6)
            a,b,c=ankle
            if cat:
                foot.oval((a,b*.95,c-.043),(.127,.088,.135),fur)
                for j in range(4):
                    u=a+(j-1.5)*.057
                    v=c-.138-.023*(j in (1,2))
                    foot.oval((u,.061,v),(.036,.059,.069),light,8,5)
                    foot.line([(u,.078,v-.042),(u,.062,v-.082),(u,.014,v-.111)],[.016,.012,.002],ivory,6)
                    foot.oval((u,.013,v),(.021,.009,.029),'b26575',6,4)
            else:
                foot.oval(ankle,(r*.69,r*.83,r*.67),shadow,9,5)
                for sign in [-1,1]:
                    toe=joint('Dedo'+tag+('A' if sign>0 else 'B'),p,ankle)
                    hoof=Skin('Casco'+tag+('A' if sign>0 else 'B'),toe,.004)
                    hoof.swell([(a+sign*r*.36,h*b,c-offset*r,r*rad,r*depth,k)
                        for h,offset,rad,depth,k in [(.018,.56,.35,.96,ink),(.23,.51,.36,.96,'372e44'),(.84,.07,.27,.57,'645567'),(1,0,.21,.42,shadow)]],9)
    return spine,chest

def rostro(head,y,z,k,fur,inside,iris,cat=False):
    mask=Skin('Rostro',head,.005*k,'fibra')
    nose=Skin('Facciones',head,.002*k,'ojo')
    def p(x,h,d):return (k*x,y+k*h,z+k*d)
    mask.oval(p(0,0,0),(.207*k,.196*k,.22*k),fur,20,12)
    mask.line([p(0,.018,-.072),p(0,-.033,-.187),p(0,-.062,-.31),p(0,-.051,-.344)],
        [.17*k,.121*k,.082*k,.052*k],[fur,fur,fur,inside],14,.91)
    nose.oval(p(0,-.025,-.344),(.069*k,.038*k,.034*k),'a25e71' if cat else ink)
    jaw=joint('Quijada',head,p(0,-.08,-.05))
    mouth=Skin('Labio',jaw,.003*k)
    mouth.oval(p(0,-.128,-.193),(.102*k,.049*k,.153*k),fur)
    mouth.oval(p(0,-.103,-.24),(.106*k,.014*k,.102*k),'5b233d')
    for l,s in sides:
        eye=p(.122*s,.032,-.174)
        nose.oval(eye,(.066*k,.045*k,.036*k),ink)
        nose.oval(p(.123*s,.03,-.19),(.047*k,.029*k,.027*k),iris)
        nose.oval(p(.12*s,.032,-.211),((.009 if cat else .029)*k,(.026 if cat else .008)*k,.008*k),ink)
        nose.oval(p(.13*s,.041,-.22),(.007*k,.008*k,.006*k),white,7,4)
        nose.line([p(.045*s,.026,-.222),p(.121*s,.07,-.188),p(.20*s,.101,-.106)],[.008*k,.018*k,.002*k],ink,7)
        ear=joint('Oreja'+l,head,p(.134*s,.116,0))
        pinna=Skin('Pabellon'+l,ear,.004*k,'fibra')
        tip=.24 if cat else .47
        high=.335 if cat else .279
        pinna.line([p(.12*s,.105,.02),p(s*(tip+.13)*.5,.207,.04),p(tip*s,high,.08)],[.071*k,.091*k,.004*k],fur,11,.82)
        pinna.panel([p(s*.127,.15,-.056),p(tip*s*.962,high*.958,.052),p(s*(tip*.72+.064),.17,-.025)],inside,.009*k,(0,0,1))
        if cat:
            nose.line([p(.066*s,-.087,-.296),p(.067*s,-.164,-.304),p(.068*s,-.201,-.267)],[.022*k,.014*k,.001*k],ivory)
            for i in range(5):
                nose.line([p(.096*s,-.06-i*.008,-.251),p(.279*s,.006-i*.024,-.29),p((.49-i*.019)*s,-.002-i*.056,-.198)],[.003*k,.002*k,.0006*k],white,4)
    joint('Hocico',head,p(0,-.03,-.358))
    return mask
