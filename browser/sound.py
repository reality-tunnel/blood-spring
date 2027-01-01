# The sound of the trailer, made of sines and noise, in step with its clock. uv run --with numpy python3 browser/sound.py OUT.wav
import sys,wave,re,numpy as np
R=48000; L=30; t=np.arange(R*L)/R; out=np.zeros(R*L); rng=np.random.default_rng(1)
def put(at,x,v=1.0):
    i=int(at*R); n=min(len(x),len(out)-i); out[i:i+n]+=v*x[:n]
def env(n,a,d): s=np.arange(int(n*R))/R; return s,np.minimum(1,s/a)*np.exp(-s/d)
def low(x,k): return np.convolve(x,np.ones(k)/k,"same")
def thump(f,d): s,e=env(.6,.004,d); return np.sin(2*np.pi*(f*s+f*.9*.03*(1-np.exp(-s/.03))))*e
def noise(n,a,d,k): s,e=env(n,a,d); return low(rng.standard_normal(len(s)),k)*np.sqrt(k)*e
# The fall: a tone that sinks and grows. Then the drop hits.
s=np.arange(int(1.5*R))/R; put(0,np.sin(2*np.pi*(520*s-120*s*s))*(s/1.5)**3,.10)
put(1.5,thump(46,.30),.95); put(1.5,noise(1.8,.002,.34,14),.20); put(1.56,noise(2.2,.05,.6,5),.05)
# The strips on their way: rustling paper.
for a in(4.6,9.0): put(a,noise(1.6,.25,.45,6)*(1+.6*np.sin(2*np.pi*23*np.arange(int(1.6*R))/R)),.06)
# A low hum while the numbers stand still.
s=np.arange(int(4.6*R))/R; put(5.6,(np.sin(2*np.pi*41*s)+.5*np.sin(2*np.pi*(61.5+.6*s)*s))*np.sin(np.pi*s/4.6)**1.5,.10)
# Lub, dub, from when the heart is whole.
k=0
while 10.2+1.2*k<29.6:
    b=10.2+1.2*k; v=.75 if b<13 or b>23.8 else .42 if b<21 else .25; put(b+.105,thump(52,.13),v); put(b+.39,thump(66,.09),v*.7); k+=1
# Every letter of the dreams is a key.
blood=open("gpt/trailer.blood").read(); html=open("demo/trailer.html").read()
for start,letters in zip(re.findall(r"--start:([\d.]+)s",html),[25, 25, 22, 25, 31, 30]):
    for i in range(letters): put(float(start)+i*.017,noise(.03,.0005,.004,2),.05*(.6+.4*rng.random()))
# The cards: a sweep, and seven snaps.
put(21.0,noise(.9,.18,.22,9),.12)
for i in range(7): put(21.16+i*.045,noise(.05,.0004,.007,3),.22)
# A low chord under the title.
s=np.arange(int(5*R))/R; put(24.2,sum(np.sin(2*np.pi*f*s)*g for f,g in((55,1),(82.5,.6),(110,.4),(164.8,.18)))*np.minimum(1,s/1.6)*np.minimum(1,(5-s)/1.2),.13)
out=np.tanh(out*1.1); out*=.89/np.abs(out).max(); out[-int(.05*R):]*=np.linspace(1,0,int(.05*R))
w=wave.open(sys.argv[1],"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype("<i2").tobytes()); w.close(); print("loudest",round(float(np.abs(out).max()),2))
