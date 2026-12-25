"""Sound for film3.mjs (6 s). Synth only: no samples, no voice, no borrowed tune."""
src=open('audio.py',encoding='utf8').read().split('# groove')[0].replace('D=5.0','D=6.0');exec(src)
exec(open('audio2.py',encoding='utf8').read().split('# chase drum')[0].split('\n',2)[2])
clap=lambda:band(noise(.09),900,6000)*env(.09,.001,38)
def tuba(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.25*np.sin(6*np.pi*f*t))*np.minimum(t/.008,1)*np.exp(-t*9)
def kazoo(f,d):
    t=T(d);p=np.cumsum(f*(1+.012*np.sin(2*np.pi*7*t)))/SR;w=2*(p%1)-1
    return (band(w,700,2600)+.4*band(w,250,700))*np.minimum(t/.012,1)*np.minimum((d-t)/.03,1)
def squeak(f=900,d=.09):t=T(d);return sweep(f*(1+.6*t/d))*np.hanning(len(t))
# 1: crying in heaves, birds circling the dizzy head, water
add(thump(45,120,.3,11),0,.9,-.5);add(band(noise(.4),200,2500)*env(.4,.002,9),0,.5,-.5)
add(bleat(.14,520),2,.30,.2);add(bleat(.13,560),6,.32,.2);add(bleat(.34,470),8,.62,.2);add(bleat(.13,560),18,.32,.2);add(bleat(.17,480),20,.58,.2)
t=T(1.);add(band(noise(1.),1800,7000)*(.7+.3*np.sin(2*np.pi*13*t))*np.minimum(t/.05,1)*np.minimum((1-t)/.05,1),0,.10,.2)
for i in range(6):add(squeak(2300+(i%2)*500,.07),3+i*3.6,.06,-.5)
# 2: run in, three heaves, pop, hoist
for i in range(6):add(step(),24+i,.8,.3-.12*i)
add(bleat(.2,430),24,.34,.1)
for f,h in ((33,1),(37,1.2),(39,1.4)):d=.09*h;t=T(d);add(sweep((120*h)*(1+.5*t/d))*np.hanning(len(t)),f,.35);add(band(noise(d),400,1800)*np.hanning(len(T(d))),f,.45,-.3)
add(boing(.4,240),40,.5);add(thump(70,320,.18,18),40,1.0);add(band(noise(.2),300,4000)*env(.2,.001,18),40,.6,-.3)
for f,p in ((43,523),(44.5,659),(46,784)):add(kazoo(p,.09),f,.16)
# 3: toss, land, hops, pat-pat, the idea
add(whoosh(.24),48,.7,-.2);add(thump(45,140,.3,12),53,.95,-.3);add(clap(),53,.35,-.3)
add(boing(.18,260),51,.16,.1);add(boing(.18,300),55,.16,.25);add(thump(70,90,.14,20),59,.4,.3)
for i in range(4):add(clap(),59.5+i*1.5,.18,-.4)
add(bell(2600,.4),67,.09,-.3);add(bell(3300,.45),68.5,.09,.3)
# 4: two hop-spins, silence, a squeaky twitch each way
for f,p in ((75,-.3),(79,.3)):add(whoosh(.24,700,5000),f,.8,p);add(boing(.2,210),f,.2,p)
add(thump(50,140,.25,13),81,.85,-.3);add(thump(60,170,.22,14),85,.75,.3)
for i in range(3):add(squeak(700+140*i),88+i*2,.20)
# 5: backing up at the lens, then BUM. BUM.
for i in range(3):add(thump(42,75,.2,13),98+i*2,.5+.2*i,(-1)**i*.3);add(squeak(1500,.05),99+i*2,.05)
add(thump(36,240,.5,7),104,1.15,-.15);add(boing(.5,120),104,.55,-.2);add(thump(44,280,.45,8),112,1.05,.2);add(boing(.45,170),112,.55,.3)
add(squeak(1100),115,.14,-.2);add(squeak(1400),116.5,.14,.2)
# 6: 180 bpm oompah under the wiggle, original kazoo line, tada
for i in range(5):
    b=120+i*4.0*2 if i<3 else None
    if b is None:continue
    add(thump(48,140,.2,15),b,.8);add(clap(),b+4,.55);add(tuba([98,110,98][i]),b,.55,-.1);add(tuba([147,165,147][i]),b+4,.42,.1)
    for q in range(4):add(band(noise(.03),6000,14000)*env(.03,.001,90),b+q*2,.16,.35)
    add(squeak(620,.08),b+1,.10,-.4);add(squeak(760,.08),b+5,.10,.4)
for f,n_,d in ((120,392,.07),(122,392,.07),(124,494,.14),(128,440,.07),(130,440,.07),(132,523,.14),(136,494,.07),(138,587,.07)):add(kazoo(n_,d),f,.30)
for p in (392,494,587,784):add(kazoo(p,.13),140.6,.12)
add(thump(45,180,.12,20),140.6,.8);add(bell(3000,.13),140.6,.08)
mix+=band(noise(D),80,600)[:,None]*.004
mix=np.tanh(mix*1.15);mix*=.70/np.abs(mix).max();e=int(SR*.02);mix[-e:]*=np.linspace(1,0,e)[:,None]
w=wave.open('out/foley3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
