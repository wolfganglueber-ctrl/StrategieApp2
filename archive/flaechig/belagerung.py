# Bedienung der Maschinen: Knecht mit Kapuze, ab Stufe 4 mit Eisenhut und Kettenhemd.
from grob import *; from mensch import *
def knecht(hand,dx,dy=0.,k=.80):
    """hand = Griffpunkt (in Menschengröße, vor dem Verkleinern) für beide Hände."""
    def bau():
        pl=ab(4); R,K=reiter((0,0,14),34,1.,62,haar=False,farbe='kette' if pl else 'leder',schoss='kette' if pl else 'blau',loewe=False,saum=False,kragen=pl); beine()
        if pl: eisenhut(K); waffenrock(R)
        else:
            kapuze(R,K,4.4)
            for i in range(3): z=8.0-i*1.5; rohr([R.w(-.9,-4.62,z+.32),R.w(0,-4.72,z),R.w(.9,-4.62,z-.32)],.15,'naht','naht')
        m='kette' if pl else 'blau'; h=A(*hand); arm('L',R,(4.7,0,9.6),(8.6,-.4,17.6),h+A(.6,1.2,1.3),(.25,-.1,1),m=m,schulter=pl); arm('R',R,(-4.7,0,9.6),(-.8,-7.0,16.4),h+A(-.4,-.6,-1.3),(.25,-.1,1),m=m,schulter=pl)
    mannschaft(bau,dx,dy,k)
