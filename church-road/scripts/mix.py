"""Voice + sound effects for Church Road, no music: the song is added inside Instagram.
Cues are written in film time and moved onto the song's beats with src/sync.json. No whooshes, booms or stock UI sounds.
Needs Lemo-Opuscar for core.audio.sfx. python3 scripts/mix.py -> public/audio/no-music.m4a"""
import sys, os, subprocess
LIB = os.environ.get('LEMO_OPUSCAR_HOME', os.path.expanduser('~/lemo-opuscar')); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf, soxr
from core.audio.sfx import SR, add, limit, noise, bp, lp, hp, t_, env_exp, norm
import json, re
SY = json.load(open('src/sync.json')); PO, PN = zip(*SY['pins']); U = lambda t: float(np.interp(t, PO, PN)); P = 60 / SY['bpm']
rng = np.random.default_rng(5); DUR = 1318 / 30; N = int(DUR * SR)
fx = np.zeros((N, 2), np.float32)
def A(x, at, g, pan=0): add(fx, norm(x).astype(np.float32) * g, U(at), 1, pan)
# ——— foley ———
def thud(at, g=.5, f=70, d=.35): A(np.sin(2*np.pi*np.cumsum(f*(1-.45*t_(d)/d))/SR)*env_exp(d,.09)+bp(noise(d),200,1800)*env_exp(d,.04)*.7, at, g)
def step(at, g=.12, pan=0): d=.12; A(bp(noise(d),300,2600)*env_exp(d,.025)+np.sin(2*np.pi*110*t_(d))*env_exp(d,.03)*.6, at, g, pan)
def paper(at, g=.16, d=.22, pan=0): n=noise(d); A(hp(n,2200)*np.abs(lp(noise(d),45))*env_exp(d,.12), at, g, pan)
def wood(at, g=.3, f=420, pan=0): d=.16; A(np.sin(2*np.pi*f*t_(d))*env_exp(d,.02)+np.sin(2*np.pi*f*2.4*t_(d))*env_exp(d,.012)*.6+bp(noise(d),600,4000)*env_exp(d,.012), at, g, pan)
def stampy(at, g=.5): thud(at, g, 95, .22); wood(at, g*.5, 260); paper(at+.02, g*.25)
def creak(at, d, g=.12, f0=240, f1=420): t=t_(d); ph=2*np.pi*np.cumsum(np.linspace(f0,f1,len(t))*(1+.04*np.sin(2*np.pi*7*t)))/SR; A(bp(np.sign(np.sin(ph*.25))*(.6+.4*np.sin(ph)),300,2400)*np.sin(np.pi*t/d), at, g)
def bleat(at, g=.16, d=.5, f0=470): t=t_(d); f=f0*(1+.06*np.sin(np.pi*t/d))*(1+.07*np.sin(2*np.pi*24*t)); ph=2*np.pi*np.cumsum(f)/SR; s=sum(np.sin(k*ph)/k for k in range(1,18)); A((bp(s,600,900)+bp(s,1100,1500)*.7+bp(s,2300,2900)*.35)*np.minimum(1,t/.04)*np.exp(-np.clip(t-.25,0,None)*7), at, g, .1)
def bell(at, g=.5, f=293.66, d=4.2): t=t_(d); A(sum(a*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*k) for i,(r,a,k) in enumerate([(.5,.5,.7),(1,1,1.0),(1.19,.6,1.5),(1.5,.35,1.9),(2,.7,1.7),(2.52,.3,2.8),(3.01,.25,3.4),(4.1,.15,5)]))+bp(noise(d),1500,6000)*env_exp(d,.015)*.5, at, g)
thud(.34,.5); [step(.62+k*.35,.06) for k in range(2)]; A(sum(np.sin(2*np.pi*f*t_(.5)) for f in (1760,2349,3520))*env_exp(.5,.12), .5, .05, .1)      # lands; the little bell rings
creak(1.27,.2,.13,160,300); thud(1.47,.5,90,.3); [wood(1.48+i*.03,.2,300+i*45,(i%3-1)*.4) for i in range(7)]              # the church tears off the road
t0=t_(.42); A(np.sin(2*np.pi*np.cumsum(330*(4.2**(t0/.42)))/SR)*np.sin(np.pi*np.minimum(1,t0/.42*1.02))**.5*np.exp(-t0*1.5), 1.49, .085)      # up it goes: a tin-whistle slide
bleat(1.56,.17,.42,560); [step(1.62+k*.055,.07+.01*(k%2),(-1)**k*.5) for k in range(6)]; thud(1.9,.34,90,.25); [wood(2.02+i*.05,.07,900-i*90,.3) for i in range(6)]
L=[0,2.74,6.45,8.59,12.48,14.73,16.83,21.01,22.87,25.12,28.12]
for i,l in enumerate(L[1:],1): step(l-.36,.10,-.1); thud(l+.16,.24,85,.2); creak(l-.34,.2,.03,500,900)
for i,l in enumerate(L[1:],1):          # each place opens into the next: latch, hinge, leaves against the wall
    if i==8: continue                    # the palace gate has its own creak at 21.75
    o=l-.84; wood(o,.10,520+i*17); creak(o+.03,.34,.075,(150,190,210,260)[i%4],(260,330,380,420)[i%4]); wood(o+.44,.13,230,-.4); wood(o+.46,.13,250,.4)
wood(34.95,.1,560); creak(34.98,.3,.07,220,380); wood(35.36,.12,240)
paper(4.06,.16); stampy(5.77,.6); bleat(6.1,.09,.4,400)
creak(6.95,.12,.08,700,300); thud(7.07,.42,120,.25); wood(7.07,.35,330); wood(7.22,.14,300); thud(7.32,.16,140,.15)
creak(10.11,.32,.12,260,620); wood(10.42,.16,380); [step(10.35+i*.2,.1,.3-.1*i) for i in range(5)]; thud(11.4,.2,130,.16)
for i,t in enumerate([12.65,12.97,13.22,13.56,13.79,14.01]): wood(t+.02,.17,360+i*70,.5 if i<5 else -.5)
for t in np.arange(12.95,13.7,.143): step(t,.06)
for i,t in enumerate([17.24,17.57,17.83,18.24,18.44]): wood(t+.02,.22,300+i*60,(-.3,-.5,0,-.4,.4)[i])
wood(19.6,.3,240); thud(19.62,.22,120,.2)
for k in range(9): A(sum(np.sin(2*np.pi*f*t_(.3)) for f in (2349,2960,3520))*env_exp(.3,.06), 20.12+k*.085, .055, .2)      # the school handbell
creak(21.75,.5,.12,180,330); thud(22.2,.16,90,.2)
def crick(a,z,g=.02):
    for t in np.arange(a,z,.42): [A(np.sin(2*np.pi*4300*t_(.03))*np.hanning(int(.03*SR))[:len(t_(.03))], t+j*.045, g, .5) for j in range(3)]
crick(22.8,24.9); wood(23.2,.05,700); paper(26.42,.18)
for i,t in enumerate([28.12,28.74,29.43]):
    for j in range(5): paper(t+j*.024,.09,.1,(i-1)*.4)
    thud(t+.1,.24,150,.15); wood(t+.1,.12,260,(i-1)*.4)
for k in range(16): paper(30.75+k*.085,.05+.004*k,.09,(-.4,0,.4)[k%3])
for k in range(4): add(fx, (norm(np.sin(2*np.pi*(1100 if k%2==0 else 900)*t_(.12))*env_exp(.12,.014))*.12).astype(np.float32), SY['beat0']+(52+k)*P, 1, 0)      # a clock on the beat, waiting
stampy(33.84,.7); bleat(34.15,.18,.55,520)
for k in range(24): step(35.42+k*.079,.055+.002*(k%2),(-1)**k*.15)
creak(37.4,.55,.16,140,260); thud(37.44,.25,75,.3)
bell(37.62,.36); bell(38.62,.24); bell(40.42,.13); [step(37.62+k*.1,.05) for k in range(11)]
bleat(41.75,.17,.6,500); step(42.72,.16)
A(bp(noise(DUR),180,1100)*(.6+.4*np.sin(2*np.pi*.13*t_(DUR))),0,.012)                       # hill air
# ——— voice on top, music ducked under it ———
v,sr=sf.read('public/audio/voice.wav'); v=soxr.resample(v,sr,SR).astype(np.float32); v=hp(v,75); V=np.zeros(N,np.float32); V[:min(N,len(v))]=v[:N]; rms=lambda x:float(np.sqrt(np.mean(x**2))+1e-9)
V*=10**(-17/20)/rms(V[np.abs(V)>.01]); 
bed=fx*.56; out=bed+V[:,None]*.98
def master(out, name):
    for c in range(2): out[:,c]=limit(out[:,c],.9)
    os.makedirs('out',exist_ok=True); sf.write('out/raw.wav',out,SR,subtype='PCM_24'); sh=lambda c:subprocess.run(c,shell=True,capture_output=True,text=True).stderr
    j=json.loads(re.search(r'\{[^{}]*\}\s*$',sh('ffmpeg -hide_banner -i out/raw.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null -')).group(0))
    sh(f"ffmpeg -y -i out/raw.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true -ar 48000 out/{name}.wav")
    sh(f'ffmpeg -y -i out/{name}.wav -c:a aac -b:a 256k public/audio/{name}.m4a'); print(name,[l.strip() for l in sh(f'ffmpeg -hide_banner -i out/{name}.wav -af ebur128=peak=true -f null -').split('\n') if 'I:' in l or 'Peak:' in l][-2:])
on=np.abs(V)>.01
master(out.copy(),'no-music')
# with the song: python3 scripts/mix.py song.wav (the track isn't in this project; use your own copy)
if len(sys.argv)>1:
    m,sr2=sf.read(sys.argv[1]); m=soxr.resample(m,sr2,SR).astype(np.float32)[:N]; m=np.pad(m,((0,N-len(m)),(0,0))); m*=10**(-17/20)/rms(m)
    talk=np.zeros(N,np.float32)                                   # one duck per spoken line, not per word, so the song doesn't pump
    W=json.loads(open('src/words.js').read().split('LINES = ')[1].rstrip(';\n'))
    for l,d in zip(W,SY['lineShift']): talk[int(max(0,(l[0][1]+d-.10)*SR)):int((l[-1][2]+d+.06)*SR)]=1
    k=int(.14*SR); talk=np.convolve(talk,np.hanning(k)/np.hanning(k).sum(),'same'); g=10**((-3*(1-talk)-9.5*talk)/20)
    mid=bp(m.mean(1),900,3800)[:N]; m=m-(mid*talk*.45)[:,None]    # make room for the voice's own range
    i,z=int((SY['beat0']+57.45*P)*SR),int((SY['beat0']+58*P)*SR); f=int(.02*SR); g[i:z]=0; g[i-f:i]*=np.linspace(1,0,f)      # the song holds its breath before YES
    fo=int(.45*SR); g[-fo:]*=np.linspace(1,0,fo); song=m*g[:,None]; print('voice over song while speaking: %.1f dB'%(20*np.log10(rms(V[on])/rms(song[on].mean(1)))),'| song in the gaps vs voice: %.1f dB'%(20*np.log10(rms(song[talk<.05].mean(1))/rms(V[on]))))
    master(fx*.5+V[:,None]*.98+song,'with-song')
