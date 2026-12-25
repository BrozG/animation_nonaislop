import * as THREE from 'three';
export function skyDome() {
  const uniforms = { uTop: { value: new THREE.Color('#3f8ad0') }, uBot: { value: new THREE.Color('#ffe2b0') }, uStars: { value: 0 }, uRaw: { value: 0 }, uRays: { value: 0 }, uT: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP; uniform vec3 uTop,uBot; uniform float uStars,uRaw,uRays,uT;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float a=0.,m=.5;for(int i=0;i<5;i++){a+=m*n(p);p=p*2.07+3.1;m*=.5;}return a;}
      void main(){ vec3 d=normalize(vP); float y=clamp(d.y*1.35+.05,0.,1.); vec3 c=mix(uBot,uTop,pow(y,.62)); float a=atan(d.x,-d.z);
        vec2 cp=d.xz/(max(d.y,.02)+.32)*1.5+vec2(uT*.012,0.); float cl=smoothstep(.46,.80,fb(cp+fb(cp*1.7)*.7)), lit=smoothstep(.0,.45,fb(cp+vec2(.16,.22))-fb(cp)+.22);
        vec3 cc=mix(mix(uTop,uBot,.45)*.82,mix(uBot,vec3(1.),.55)*1.12,lit); c=mix(c,cc,cl*smoothstep(.02,.20,d.y)*(1.-uStars*.75)*.85);
        c+=uBot*(.16+.12*uRays)*pow(max(0.,dot(d,normalize(vec3(-.45,.42,-.78)))),9.)*(1.-uStars*.8);
        vec2 q=vec2(a*46.,d.y*70.),i=floor(q),f=fract(q)-.5; float r=h(i); c+=uStars*step(.86,r)*smoothstep(.13*fract(r*17.)+.03,.0,length(f+vec2(h(i+3.)-.5,h(i+7.)-.5)*.6))*vec3(1.5,1.4,1.2)*step(.05,d.y)*(.7+.3*sin(uT*3.+r*60.));
        vec2 g=vec2(a*9.,d.y*14.),l=abs(fract(g-.5)-.5)/fwidth(g); float w=1.-clamp(min(l.x,l.y)-.1,0.,1.); vec3 raw=mix(vec3(.02,.035,.075),vec3(.05,.085,.16),y)+w*vec3(.12,.24,.42)*.35;
        gl_FragColor=vec4(mix(c,raw,uRaw),1.); }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), mat); mesh.frustumCulled = false; mesh.renderOrder = -5; return { mesh, mat, u: uniforms };
}
