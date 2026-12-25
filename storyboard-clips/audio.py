"""Foley + a small groove that dies when the cable is cut. All synthesised here; no samples, no voice."""
import numpy as np, wave, json, subprocess
SR=48000;D=5.0;n=int(SR*D);mix=np.zeros((n,2));R=np.random.default_rng(7)
T=lambda d:np.arange(int(SR*d))/SR
def add(s,f,g=1,pan=0):
    i=int(f/24*SR);s=s[:max(0,n-i)]*g;a=(pan+1)*np.pi/4;mix[i:i+len(s),0]+=s*np.cos(a)*1.3;mix[i:i+len(s),1]+=s*np.sin(a)*1.3
def band(x,lo,hi):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);X*=1/(1+(lo/np.maximum(q,1))**4)/(1+(q/hi)**4);return np.fft.irfft(X,len(x))
noise=lambda d:R.standard_normal(int(SR*d))
sweep=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
def env(d,a,k):t=T(d);return np.minimum(t/a,1)*np.exp(-t*k)
# groove, 100 bpm, frames 0-42, tape-stop at the snap
L=42/24+.5;t=T(L);g=np.zeros(len(t));b=.6
def pl(s,at,v):
    i=int(at*SR);s=s[:max(0,len(g)-i)];g[i:i+len(s)]+=s*v
kick=sweep(48+110*np.exp(-T(.3)*28))*env(.3,.002,11);sn=band(noise(.2),900,7000)*env(.2,.001,22);hat=band(noise(.05),7000,16000)*env(.05,.001,80)
for k in range(4):
    pl(kick,k*b,.9);pl(sn,k*b+b/2,.55) if k%1==0 else None
    for h in (0,.25,.5,.75):pl(hat,k*b+h*b+(.02 if h in(.25,.75) else 0),.35)
def pluck(f,d=.45):
    t=T(d);return sum(np.sin(2*np.pi*f*h*t+.3*h)*np.exp(-t*(5+3*h))/h for h in range(1,7))*np.minimum(t/.003,1)
for at,f in [(0,110),(.3,110),(.45,130.8),(.6,146.8),(.9,130.8),(1.2,110),(1.5,98),(1.65,110)]:pl(np.tanh(pluck(f,.32)*1.6),at,.42)
for at,fs in [(.15,(440,523.3,659.3)),(.75,(440,587.3,698.5)),(1.35,(392,493.9,659.3))]:
    for f in fs:pl(pluck(f,.3),at,.12)
S=42/24;rate=np.where(t<S,1,np.maximum(0,1-(t-S)/.28));pos=np.cumsum(rate)/SR;add(np.interp(pos,t,g)*np.where(t<S,1,np.maximum(0,1-(t-S)/.3)),0,.30)
# goat sneaking: hooves + bell
hoof=lambda:band(noise(.07),500,2600)*env(.07,.001,60)
def bell(f0=2350,d=.5):t=T(d);return sum(a*np.sin(2*np.pi*f0*r*t)*np.exp(-t*(7+4*i)) for i,(r,a) in enumerate([(1,1),(2.02,.5),(2.74,.35),(4.1,.15)]))
for f in (3,7,11,15):add(hoof(),f,.35,.5)
add(bell(),7,.05,.5);add(bell(2500,.3),15,.04,.45)
# spotted / grab / stretch riser / bite
t=T(.12);add(sweep(500+5200*t)*env(.12,.004,14),22,.28,.1)
add(band(noise(.16),300,2500)*np.hanning(int(SR*.16)),27,.8);add(band(noise(.05),200,1500)*env(.05,.001,70),29,1.1)
d=14/24;t=T(d);creak=np.sign(np.sin(2*np.pi*np.cumsum(18+60*(t/d)**2)/SR));cr=band(np.diff(creak,prepend=0)*8,500,3200)
add(cr*(t/d)*1.0,28,.55);add((sweep(120*2**(2.2*(t/d)**1.4))+.5*sweep(181*2**(2.2*(t/d)**1.4)))*(t/d)**2,28,.20)
add(band(noise(.06),800,4000)*env(.06,.001,60),36,1.2)
# snap
add(band(noise(.25),1200,14000)*env(.25,.0005,26),42,1.5);add(sweep(40+260*np.exp(-T(.35)*22))*env(.35,.001,9),42,.95)
for k in range(9):add(band(noise(.02),2500,15000)*env(.02,.0005,170),42.2+k*.33+R.random()*.2,.9*(1-k/12),(-1)**k*.5)
# whip + ticks as it strikes the letters
d=.34;t=T(d);x=noise(d);add(band(x,700,5000)*(np.sin(np.pi*t/d)**2)*(1+.8*np.sin(2*np.pi*(9+20*t)*t)),45,.55,.4)
wood=lambda f,k=24:(np.sin(2*np.pi*f*T(.22))+.6*np.sin(2*np.pi*f*2.63*T(.22))+.3*np.sin(2*np.pi*f*4.1*T(.22)))*env(.22,.001,k)
for i,f in enumerate((48,49,50,51,52)):add(wood(620-i*50,45),f,.17,.5-i*.25)
lands=json.loads(subprocess.run(['node','render.mjs','out/t','lands'],capture_output=True,text=True).stdout)
pan=dict(O2=.6,I=.5,D=.2,U=.05,T2=.1,S=.3,Y=-.1,B=-.05)
for i,(k,f) in enumerate(lands):
    add(wood(150+R.random()*110),f,.42,pan[k]);add(sweep(45+90*np.exp(-T(.2)*30))*env(.2,.001,16),f,.42,pan[k]);add(band(noise(.09),300,3000)*env(.09,.001,40),f,.45,pan[k])
    if f<61:add(wood(300+R.random()*90,40),f+2.6,.13,pan[k])
# chewing on a wooden S: crunch per bite
for f in (66,70,74):
    for j in range(5):add(band(noise(.03),700,5000)*env(.03,.0008,90),f+j*.32+R.random()*.15,.75*(1-j*.13),.05)
    add(wood(420,60),f,.10)
# dead mic thunk, double-take whoosh, gasp-stop
add(sweep(np.full(int(SR*.08),95.))*env(.08,.002,30),77,.45)
d=.16;t=T(d);add(band(noise(d),500,3500)*np.sin(np.pi*t/d)**2,79,1.0,-.2);add(wood(880,30),82,.13)
# ABEY! hit: low drum + letter slams
add(sweep(38+150*np.exp(-T(.7)*16))*env(.7,.001,5),87,1.0);add(band(noise(.4),150,2500)*env(.4,.001,11),87,.85)
for i in range(5):add(sweep(70+200*np.exp(-T(.12)*40))*env(.12,.001,28),88.4+i*.6,.45,-.6+i*.25);add(hoof(),88.4+i*.6,.7,-.6+i*.25)
# scramble, chase, exit right
for i in range(15):
    f=100+i*.78;add(hoof(),f,.85*(1 if i<11 else (15-i)/5),min(.9,-.1+i*.08));add(sweep(60+70*np.exp(-T(.08)*40))*env(.08,.001,35),f+.35,.35*(1 if i<10 else .4),min(.9,-.3+i*.09))
add(bell(2350,.25),101,.07,.4);add(bell(2500,.25),104,.06,.7)
# quiet, then the T slips; a far-off bleat has the last word
d=.10;t=T(d);add(band(np.sign(np.sin(2*np.pi*(150+500*t)*t)),500,3000)*np.hanning(len(t)),111,.35,.15);add(wood(330,40),113,.24,.15)
d=.24;t=T(d);f0=370+30*np.sin(np.pi*t/d);ph=np.cumsum(f0*(1+.045*np.sin(2*np.pi*17*t)))/SR;saw=2*(ph%1)-1
v=(band(saw,600,1000)+.8*band(saw,1500,2100)+.3*band(saw,2600,3400))*(.6+.4*np.sin(2*np.pi*17*t))*np.minimum(t/.02,1)*np.minimum((d-t)/.05,1);add(v,113.9,.40,.75)
mix+=band(noise(D),60,500)[:,None]*.0035
mix=np.tanh(mix*1.15);mix*=.84/np.abs(mix).max();e=int(SR*.02);mix[-e:]*=np.linspace(1,0,e)[:,None]
w=wave.open('out/foley.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
r=[round(20*np.log10(np.sqrt((mix[int(a/24*SR):int(b/24*SR)]**2).mean())+1e-9),1) for a,b in [(0,18),(18,32),(32,42),(42,44),(44,64),(64,76),(76,86),(86,100),(100,112),(112,120)]];print('rms dB per shot',r)
