import math,sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
C,R,H=500,460,50
tau=2*math.pi
def pt(r,a,cx=C,cy=C): return (round(cx+r*math.sin(a)),round(cy+r*math.cos(a)))
def circle(r,cx=C,cy=C,n=96): return [pt(r,tau*i/n,cx,cy) for i in range(n)]
def ring(r,w): return [circle(r),circle(r-w)[::-1]]
def arc(r,a,b,n=14): return [pt(r,a+(b-a)*i/n) for i in range(n+1)]
def snow(n=9,w=95,gap=80):
    out=[]
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n; ro,ri=R,R-w
        out.append(arc(ro,a+gap/2/ro,b-gap/2/ro)+arc(ri,b-gap/2/ri,a+gap/2/ri))
    return out
def stone(n=16,ri=300):
    out=[]
    for i in range(n):
        a=tau*(i+.5)/n; w=(56 if a<math.pi else 28)/2
        s,c=math.sin(a),math.cos(a)
        out.append([(round(C+r*s+k*w*c),round(C+r*c-k*w*s)) for r,k in ((ri,-1),(R,-1),(R,1),(ri,1))])
    return out
def sand(turns=2.25,r0=40,n=150):
    r1=R-H/2; f=lambda t:r0+(r1-r0)*t; dx,dy=-22,6
    o=[pt(f(t/n)+H/2,tau*turns*t/n,C+dx,C+dy) for t in range(n+1)]
    i=[pt(max(f(t/n)-H/2,2),tau*turns*t/n,C+dx,C+dy) for t in range(n+1)]
    return [o+i[::-1]]
moon=[pt(R,math.pi*i/48) for i in range(49)]+[(round(C+320*math.sin(math.pi*i/48)),round(C+R*math.cos(math.pi*i/48))) for i in range(48,-1,-1)]
G=[('sun',ring(R,H)+[circle(80)]),
('moon',ring(R,H)+[moon]),
('sky',ring(R,H)+[circle(95,C,C+200)]),
('dawn',ring(R,95)),
('dusk',ring(R,H)+ring(290,H)+[circle(70)]),
('midnight',ring(R,34)),
('snow',snow()),('stone',stone()),('sand',sand())]
fb=FontBuilder(1000,isTTF=True); names=['.notdef']+[n for n,_ in G]
fb.setupGlyphOrder(names); fb.setupCharacterMap({0xE000+i:n for i,(n,_) in enumerate(G)})
gl={'.notdef':TTGlyphPen(None).glyph()}
for n,cs in G:
    p=TTGlyphPen(None)
    for c in cs:
        p.moveTo(c[0]); [p.lineTo(q) for q in c[1:]]; p.closePath()
    gl[n]=p.glyph()
fb.setupGlyf(gl); fb.setupHorizontalMetrics({n:(1000,gl[n].xMin if hasattr(gl[n],'xMin') else 0) for n in names})
fb.setupHorizontalHeader(ascent=1000,descent=0)
fb.setupNameTable({'familyName':'Nine Circles','styleName':'Regular'})
fb.setupOS2(sTypoAscender=1000,sTypoDescender=0,sTypoLineGap=0,usWinAscent=1000,usWinDescent=0); fb.setupPost()
fb.font.flavor='woff2'; fb.save(sys.argv[1])
