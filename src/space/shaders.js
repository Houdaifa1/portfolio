// One light path per pixel around a Schwarzschild black hole. The horizon is at r = 1.
export const TRACE = `#version 300 es
precision highp float;precision highp sampler2D;out vec4 O;uniform vec2 R,off;uniform float D,T,foc,lod,rs,drift;uniform vec3 F,X,U;uniform sampler2D N,S,P,E;const float PI=3.14159265,TURN=8.6;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 stars(vec3 v,float w){vec3 c=vec3(0);for(int i=0;i<2;i++){float n=i==0?38.:92.;vec3 q=v*n,k=floor(q);float r=h(k+float(i)*71.);if(r>(i==0?.95:.962)){vec3 j=vec3(h(k+3.1),h(k+7.7),h(k+13.3))*.5+.25;float d=length(cross(normalize(k+j),v))*n;float s=max(w*n*.95,.035);float b=pow(h(k+21.),7.)*5.+.22;c+=exp(-d*d/(s*s)*1.4)*b*min(1.,.0022/(s*s)*(i==0?1.:.55))*mix(vec3(1.,.72,.5),vec3(.66,.8,1.),h(k+31.));}}return c;}
float thick,fine; // how much gas the ray went through, bright or not, and the detail to read the noise at
vec3 disk(float r,float a,float b){ // colour at radius r and angle a, b is the brightness from motion
  // The gas shears as it orbits: two layers of the same noise fade into each other so that it never winds up.
  float s=0.,w=0.,turn=a/(2.*PI),rough=0.;
  for(int i=0;i<2;i++){float per=59.,f=fract(T/per+float(i)*.5),m=1.-abs(2.*f-1.),th=turn-(f-.5)*per*.34*pow(r,-1.5);
    // Moving outward along the angle turns rings into arms.
    float cloud=textureLod(N,vec2(th,r*.09-th+float(i)*.37),fine).g,wr=r+(cloud-.5)*1.5;
    vec2 z=vec2(th,wr*.1-th);
    float n=textureLod(N,vec2(z.x*2.,z.y*3.),fine).r*.5+textureLod(N,vec2(z.x*4.,z.y*8.),fine).g*.34+textureLod(N,vec2(z.x*9.,z.y*19.),fine).r*.16;
    s+=m*(smoothstep(.34,.76,n)*1.3+.1)*(.3+1.4*cloud);rough+=m*(cloud+n-1.);w+=m;}
  s/=w;float edge=r-rough/w*6.,x=r/2.6,t=pow(x,-.72)*b;
  float I=smoothstep(2.5,3.2,r)*pow(x,-2.15)*(1.-smoothstep(6.2,11.6,edge));thick=smoothstep(2.6,3.1,r)*(1.-smoothstep(3.8,8.6,r+(s-.5)*.8));
  vec3 c=mix(vec3(.55,.08,.009),vec3(.96,.34,.07),smoothstep(.3,.64,t));c=mix(c,vec3(1.,.74,.44),smoothstep(.64,1.12,t));c=mix(c,vec3(1.,.94,.86),smoothstep(1.05,1.7,t));
  return mix(dot(c,vec3(.3,.6,.1))*vec3(1.04,.88,.64),c,.7)*I*s*1.6;}
vec2 path(float ph,float row){return texture(P,vec2((ph/TURN*511.+.5)/512.,row)).xy;}
void main(){
  vec2 q=(gl_FragCoord.xy*2.-R)/R.y-off*vec2(R.x/R.y,1.);
  vec3 d=normalize(F*foc+X*q.x+U*q.y),er=-F,et=d-dot(d,er)*er;float px=2./R.y/foc,sa=length(et);et/=max(sa,1e-5);
  // How close this ray is aimed, and the row of its path.
  float b=sa*D/sqrt(1.-1./D),k=b-2.598076,row=.5+.5*sign(k)*pow(abs(k)/(abs(k)+2.6),1./3.);
  // The angle at which the path reaches the camera.
  float at=asin(min(b/D,1.));for(int i=0;i<2;i++){vec2 v=path(at,row);at-=(v.x-1./D)/max(v.y,1e-4);}
  float er_=clamp(row*512.-.5,0.,510.999),end=mix(texelFetch(E,ivec2(0,int(er_)),0).x,texelFetch(E,ivec2(0,int(er_)+1),0).x,fract(er_)),p0=mod(atan(-er.y,et.y),PI);if(p0<1e-3)p0+=PI;
  vec3 col=vec3(0);float tr=1.;
  // The path crosses the disk twice: first the side facing us, then the ring of light bent around from behind. Later crossings are too thin to draw.
  for(int i=0;i<2;i++){float p=p0+float(i)*PI,ph=at+p;if(ph>end)break;vec2 v=path(ph,row);float u=v.x;
    if(u>.083&&u<.4){float r=1./u;vec3 c=er*cos(p)+et*sin(p),fh=-er*sin(p)+et*cos(p),tn=normalize(-v.y/u*c+fh);
      float be=sqrt(.5/(r-1.)),gg=sqrt(max(0.,1.-1.5/r))/(1.+be*dot(normalize(cross(vec3(0,1,0),c)),tn));gg=mix(1.,gg*1.18,.86);
      fine=lod+float(i)*1.6;vec3 g=disk(r,atan(c.z,c.x),gg)*pow(gg,2.7);if(i==1)g*=vec3(1.5,1.3,.95);col+=tr*g;tr*=exp(-thick*4.)*(1.-clamp(dot(g,vec3(.6)),0.,.6));}}
  if(k>0.){
    // The sky stays where it is and the hole passes in front of it, bending it a little.
    float away=length(q)/rs;vec2 far=(gl_FragCoord.xy*2.-R)/R.y-q*.5/(away*away)-vec2(0,drift*.09);
    vec3 v=normalize(F*foc+X*far.x+U*far.y),sk=textureLod(S,vec2(atan(v.z,v.x)/(2.*PI)+.5,acos(clamp(v.y,-1.,1.))/PI),1.).rgb;
    col+=tr*tr*(pow(sk,vec3(1.2))*.25+stars(v,px)*smoothstep(1.,1.9,away));
    // Clouds of dust between here and there, lit by the disk.
    vec2 w=(far-vec2(0,drift*.16))*.13+vec2(T*.0011,T*-.0006);float c=textureLod(N,w,0.).r,g=textureLod(N,w*2.6+c*.22,0.).g,f=smoothstep(.42,.98,c*.62+g*.5);
    col+=tr*f*(vec3(.075,.040,.022)/(1.+away*away*.11)+vec3(.005,.005,.006));}
  O=vec4(min(col,vec3(40.)),1);}`;

// Grains of dust. Most orbit the hole near the disk, the others float everywhere in front of it.
export const DUST_VERTEX = `#version 300 es
precision highp float;uniform vec2 R,off;uniform float D,T,foc,rs,drift;uniform vec3 F,X,U;out vec3 tint;out float soft;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){
  float n=float(gl_VertexID)+1.,a=h(n),b=h(n+.31),c=h(n+.57),d=h(n+.83),wide=R.x/R.y,size,light;vec2 p,o=off*vec2(wide,1.);
  if(gl_VertexID%5<2){
    // In orbit: the closer to the hole, the faster.
    float r=5.+27.*b*b,t=a*6.2832-T*.35*pow(r,-1.5);vec3 P=vec3(cos(t)*r,(c-.5)*(.5+r*.16),sin(t)*r);
    float z=dot(P,F)+D;p=(vec2(dot(P,X),dot(P,U))*foc+o*D)/max(z,.5);
    float hidden=z>D&&length(p-o)<rs*1.25?0.:1.;
    size=(.4+d*d*1.3)*17./max(z,3.);light=hidden*smoothstep(1.5,6.,z)*(.6+1.5*exp(-r*.13))*(1.-smoothstep(32.,76.,D));
  }else{
    // Near the eye. Everything here moves more than what is behind it.
    float z=.45+c*1.5;p=vec2(a*2.-1.+T*.0016*(d-.3),fract(b+drift*.5/z+T*.0009*(a-.5))*2.-1.);p=vec2((fract(p.x*.5+.5+o.x*.1/z)*2.-1.)*wide*1.05,p.y*1.05);
    size=(.5+d*d)*1.25/z;light=.42;
  }
  float away=length(p-o)/rs;tint=mix(vec3(.55,.58,.66)*.55,vec3(1.,.68,.44)*1.2,1./(1.+away*away*.07))*light*(.35+.65*h(n+.11));
  float px=max(size*R.y/520.,1.1);soft=clamp(px/7.,0.,1.);tint*=mix(1.,.16,soft);
  gl_PointSize=px*2.;gl_Position=vec4(p.x/wide,p.y,0,1);
}`;
export const DUST_FRAGMENT = `#version 300 es
precision mediump float;in vec3 tint;in float soft;out vec4 O;
void main(){float d=length(gl_PointCoord-.5)*2.;O=vec4(tint*(1.-smoothstep(mix(.1,.35,soft),1.,d)),0);}`;

// The glow, worked out on a small picture.
export const GLOW = `#version 300 es
precision highp float;out vec4 O;uniform sampler2D I;uniform vec2 R,G;
vec3 soft(vec2 u,float l){vec2 s=exp2(l)/R;vec3 c=textureLod(I,u,l).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i%2==0?1:-1,i<2?1:-1);c+=textureLod(I,u+o*s*.75,l).rgb*.125;c+=textureLod(I,u+(i<2?vec2(o.x,0):vec2(0,o.x))*s*1.1,l).rgb*.0625;}return c;}
void main(){vec2 u=gl_FragCoord.xy/G;float z=log2(R.y/900.);O=vec4(soft(u,2.+z)*.30+soft(u,3.+z)*.25+soft(u,4.+z)*.2+soft(u,5.+z)*.15+soft(u,6.+z)*.1,1);}`;

// Glow, tone curve, and a little noise against banding.
export const SHOW = `#version 300 es
precision highp float;out vec4 O;uniform sampler2D I,B;uniform vec2 R;uniform float fade;
void main(){
  vec2 u=gl_FragCoord.xy/R;vec3 l=textureLod(I,u,0.).rgb,b=texture(B,u).rgb,c=mix(l,b,.16)+max(b-.12,0.)*.2;
  c*=fade;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;O=vec4(c,1);}`;
