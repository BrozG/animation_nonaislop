"""Sound for film2.mjs. Synth helpers come from audio.py; no samples, no voice."""
exec(open('audio.py',encoding='utf8').read().split('# groove')[0])
def thump(f0=45,f1=120,d=.25,k=14):return sweep(f0+f1*np.exp(-T(d)*26))*env(d,.001,k)
def whoosh(d,lo=500,hi=3500):t=T(d);return band(noise(d),lo,hi)*np.sin(np.pi*t/d)**2
step=lambda:band(noise(.06),250,2200)*env(.06,.001,60)
def boing(d=.35,f=170):t=T(d);return sweep(f*(1+1.5*t/d)+f*.35*np.sin(2*np.pi*19*t)*np.exp(-t*5))*env(d,.004,7)
bell=lambda f0=2350,d=.4:sum(a*np.sin(2*np.pi*f0*r*T(d))*np.exp(-T(d)*(7+4*i)) for i,(r,a) in enumerate([(1,1),(2.02,.5),(2.74,.35)]))
def bleat(d,f=370,v=1):
    t=T(d);p=np.cumsum((f+40*np.sin(np.pi*t/d))*(1+.045*np.sin(2*np.pi*17*t)))/SR;w=2*(p%1)-1
    return v*(band(w,600,1000)+.8*band(w,1500,2100)+.3*band(w,2600,3400))*(.6+.4*np.sin(2*np.pi*17*t))*np.minimum(t/.02,1)*np.minimum((d-t)/.05,1)
# chase drum under beat 1, drops out the moment he leaves the ground
for i in range(9):
    add(thump(55,90,.18,20),i*3,.42);add(band(noise(.05),5000,14000)*env(.05,.001,70),i*3+1.5,.16,.2)
    if i%2:add(band(noise(.12),900,6000)*env(.12,.001,30),i*3,.28)
for i in range(9):add(step(),i*3+.4,.7,-.4);add(step(),i*3+1.9,.55,.25)
for f in (2,8,14,20):add(bell(),f,.045,.25)
# leap, stomp, bounce, land
add(whoosh(.36),25.5,.9,-.3);add(boing(.3,150),25.5,.22,-.3)
add(thump(60,220,.2,18),34,.9);add(boing(.45,210),34,.42);add(band(noise(.05),300,2500)*env(.05,.001,60),34,.9);add(bleat(.16,430),35,.32)
add(whoosh(.36),37.5,.8,.4);[add(bell(2600+i*260,.2),40+i*2.2,.04,-.2) for i in range(4)]
add(thump(45,130,.3,12),45,.9,.5);add(band(noise(.12),200,1800)*env(.12,.001,28),45,.8,.5)
# crossing: goat over (rising), Broz under (gravel slide)
add(whoosh(.14),48.5,.8,-.4);add(whoosh(.5,900,5000),53,.8,0);add(boing(.28,190),52,.18,-.4)
d=.62;t=T(d);add(band(noise(d),700,4500)*(.5+.5*np.sign(np.sin(2*np.pi*31*t+2*np.sin(9*t))))*np.minimum(t/.03,1)*np.exp(-t*2.4),52,.55,.2)
add(thump(60,110,.2,16),69,.6,.4);add(step(),69,.8,.4);add(step(),67.5,.8,-.4)
# stare: two foot scrapes, then the charge winds up
for f,p in ((73,-.5),(75,.5)):add(band(noise(.09),500,3000)*np.hanning(int(SR*.09)),f,.8,p)
d=9/24;t=T(d);add((sweep(95*2**(2.4*(t/d)**1.3))+.5*sweep(143*2**(2.4*(t/d)**1.3)))*(t/d)**1.6,78,.34)
for i in range(8):add(step(),78+i*1.1,.5+.07*i,-.5+.05*i);add(step(),78.5+i*1.1,.5+.07*i,.5-.05*i)
# smack
add(thump(36,260,.55,7),87,1.25);add(band(noise(.22),700,9000)*env(.22,.0005,22),87,1.1)
for f,a in ((310,.4),(823,.25),(1370,.15)):add(np.sin(2*np.pi*f*T(.4))*env(.4,.001,11),87,a)
add(whoosh(.3),90,.6,-.7);add(whoosh(.3),90,.6,.7)
for i in range(4):add(bell(2700+i*230,.18),91+i*1.1,.035,(-1)**i*.5)
# empty road: wind, two far landings, one bleat
t=T(1.);add(band(noise(1.),200,900)*np.hanning(len(t))*.5,96,.10)
add(thump(50,60,.25,14),105,.40,-.6);add(thump(60,70,.22,16),109,.36,.6);add(bleat(.24),112.5,.30,.6)
mix+=band(noise(D),80,600)[:,None]*.004
mix=np.tanh(mix*1.15);mix*=.70/np.abs(mix).max();e=int(SR*.02);mix[-e:]*=np.linspace(1,0,e)[:,None]
w=wave.open('out/foley2.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
