# The exact spring at many moments, with 40 digits and complex roots: no code shared with the compiler.
import json,re
from decimal import Decimal
try: import mpmath as m
except ImportError: raise SystemExit("run with: uv run --with mpmath python3 browser/exact.py")
m.mp.dps=40
S=dict(pop=(225,15,0),wobble=(180,6,0),glide=(170,26,0),flick=(225,20,12)); css=open("spring.css").read(); out={}
for n,(k,c,v) in S.items():
    ms=int(re.search(rf"--{n}-time: (\d+)ms",css)[1]); d=m.sqrt(m.mpc(c*c-4*k)); r1,r2=(-c+d)/2,(-c-d)/2
    A=(v+r2)/(r1-r2); B=-1-A; N=997
    out[n]=dict(ms=ms,at=[ms*i/N for i in range(N+1)],x=[float((1+A*m.exp(r1*m.mpf(ms*i/N)/1000)+B*m.exp(r2*m.mpf(ms*i/N)/1000)).real) for i in range(N+1)])
json.dump(out,open("browser/exact.json","w")); print({n:(o["ms"],round(max(o["x"]),4)) for n,o in out.items()})
