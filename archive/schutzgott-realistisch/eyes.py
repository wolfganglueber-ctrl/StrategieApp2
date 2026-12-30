import numpy as np
from scipy import ndimage as nd
def eyes(a,RES):
    # Augen: glühendes Gold statt flacher Fläche
    R,G,B=a[...,0],a[...,1],a[...,2]; m=(R>.93)&(G>.42)&(G<.86)&(R-B>.22)
    y,x=np.mgrid[0:RES,0:RES]/RES; m&=(y>.34)&(y<.52)&(x>.25)&(x<.80)
    lab,n=nd.label(m); sz=nd.sum(m,lab,range(1,n+1)); keep=np.argsort(sz)[-2:]+1; m=np.isin(lab,keep)
    m=nd.binary_closing(m,iterations=3); d=nd.distance_transform_edt(m); t=np.clip(d/(RES*.016),0,1)[...,None]
    e=np.array([1,.50,.05]); c=np.array([1,.86,.35]); h=np.array([1,.99,.86])
    col=np.where(t<.5,e+(c-e)*t*2,c+(h-c)*(t*2-1)); al=nd.gaussian_filter(m.astype(float),RES*.0012)[...,None]
    a=a*(1-al)+col*al
    for s,k in((.010,.75),(.030,.55)):
        g=nd.gaussian_filter(m.astype(float),RES*s)[...,None]*k*np.array([1,.62,.16]); a=1-(1-a)*(1-np.clip(g,0,1))
    return a
