// splash.js — заставка приложения (просьба пользователя 2026-12-30: ночной город, гроза с ливнем, молния ложится на линию графика). Рисует в отдельном потоке: построение страницы её не останавливает, и она его не ждёт.
// Запускает оболочка (SPL в app/site.py). c — приближение города 0..1 по времени от первого кадра; tl — тучи наливаются светом перед ударом; l — молния, удар рассчитан на миг готовности. Сцена 411 точек в ширину, высота H по экрану. Личного здесь нет: файл открытый.
const W=411,Q=self.location.search,rng=s=>()=>(s=(s*16807)%2147483647)/2147483647,cnv=(w,h)=>new OffscreenCanvas(Math.round(w),Math.round(h));let H=804;
const WAY=[[366,-40],[326,70],[352,140],[304,218]],SEED=7,CA=663;      // CA — высота, под которую нарисованы большие тучи (они стоят там, где молния, и от графика не зависят)
// время молнии l: .60 канал пробивается, .761 удар, .806 темно, .864 второй удар, .895–.985 изломы ложатся на график. Один круг по времени — LT секунд
const K5={FL:[[0,0],[.20,0],[.222,.26],[.245,.05],[.265,.16],[.31,0],[.60,0],[.752,.05],[.761,1.05],[.790,.85],[.806,.05],[.858,.02],[.864,1.2],[.895,.95],[.93,.40],[1,.16]],FS:[[0,0],[.60,.46],[.752,.52],[.761,1.75],[.790,1.5],[.806,.10],[.858,.05],[.864,1.85],[.895,1.55],[.93,1.0],[1,.86]],BB:[[0,1],[.802,1],[.858,.30],[.90,.25],[.955,0],[1,0]],AM:[[0,1],[.895,1],[.985,0],[1,0]]},LT=1.7;
const key=(l,p)=>{for(let i=1;i<l.length;i++)if(p<=l[i][0]){const a=l[i-1],b=l[i];return a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0])}return l[l.length-1][1]},MO=.6,TL=.62,ZT=2.4,sm=x=>x*x*(3-2*x);      // MO — секунд на переход молнии в линию графика, TL — на зарницы перед ударом, ZT — на весь подъезд
// подъезд (просьба пользователя 2026-12-31: «в самом конце анимация сильно ускоряется, а нужно сохранить темп … или наоборот в конце замедлить»): город растёт с первого кадра (15 % в секунду: иначе начало кажется зависшим), разгоняется и плавно останавливается. Ровное движение камеры так не выглядит: чем ближе, тем быстрее растёт картинка. То же правило в оболочке (SPL.Z) — по нему движется первый кадр, пока поток просыпается
const zoom=t=>{const x=Math.min(1,Math.max(0,t)/ZT);return .3*(x-x*x/2)+7.4375*(x**2.5/2.5-x**3.5/3.5)+.05*(1-Math.exp(-Math.max(0,t-1.7)/2.5))},dist=c=>700*((24/7)**(1-c)-1);
const DM=[[0,1],[.60,.86],[.752,.55],[1,.48]],PF=[[0,0],[.30,0],[.38,.40],[.47,.10],[.60,.52],[.80,.06],[1,0]];      // город темнеет к удару; перед ударом — зарницы в тучах (его слова: «когда появляется молния то внимание не успевает на нее перестроится»)
const horizon=ln=>Math.max(H-260,Math.min(H-130,Math.max(...ln.map(q=>q[1]))+218));      // вода начинается ниже графика, чтобы молния не легла на крыши
// полёт (просьба пользователя 31.12.2026: «сначала камера идёт прямо под одним углом, потом угол резко сменяется. Нужен плавный переход чтобы его вообще не было заметно»): вся картина растёт из одной точки экрана F, без поворота камеры. Берег из середины (hS) приходит под график (hE) сам — оттого, что растёт. Тучи дальше и растут медленнее: CS — их размер в начале; в самом начале (u=0) их место не зависит от графика, иначе первый кадр-картинка старела бы вместе с ним. То же правило в оболочке (SPL) — для первого кадра
const HS=()=>Math.round(H*.56),aim=hE=>HS()-(hE-HS())/1.7,CS=[.90,.85,.79].map(a=>[a,-Math.log(a)/Math.log(2.7)]);
function boltPath6(line,seed,hy=0,way){let R=rng(seed);const lim=q=>[q[0]>W-9?2*(W-9)-q[0]:q[0],q[1]];
 const zig=(a,b,am,mn,dp=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(dp>7||l<mn*(.75+R()*1.5))return[a];const t=.30+R()*.40,k=(R()<.5?-1:1)*(.40+.60*R())*am,m=[a[0]+dx*t-dy*k,a[1]+dy*t+dx*k];return[...zig(a,m,am*.94,mn,dp+1),...zig(m,b,am*.94,mn,dp+1)]};
 // главный канал: зигзаг с переменой стороны и разной длиной кусков, внутри куска ещё один-два мелких излома
 let sg=1;const saw=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),q=[a];let s=0;for(;;){const st=13+R()*R()*42+R()*6;s+=st;if(s>l-9)break;if(R()<.86)sg=-sg;const o=sg*st*(.30+R()*.36);q.push(lim([a[0]+dx*s/l-dy/l*o,a[1]+dy*s/l+dx/l*o]))}q.push(b);const r=[];for(let i=1;i<q.length;i++)r.push(...zig(q[i-1],q[i],.13,15));return r};
 const L=[...line].reverse(),end=L[0],wp=[...way,[Math.min(W-16,end[0]+34),end[1]-62],end];// к графику подходит справа сверху, чтобы не пересечь его саму линию
 const pts=[];let acc=0;L.forEach((q,i)=>{if(i){acc+=Math.hypot(q[0]-L[i-1][0],q[1]-L[i-1][1]);if(acc<3&&i<L.length-1)return;acc=0}pts.push(q)});
 // график каждый день другой: из сорока форм берётся самая угловатая, без плавных дуг и петель и без пересечения с самой линией графика
 const cross=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0},rate=s=>{const f=[...s,end];let v=0,run=0,prev=0;for(let i=1;i<f.length-1;i++){const a=Math.atan2(f[i][1]-f[i-1][1],f[i][0]-f[i-1][0]),b=Math.atan2(f[i+1][1]-f[i][1],f[i+1][0]-f[i][0]);let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));const m=Math.abs(d);v+=m>.6&&m<1.75?1:m>=1.9?-2:0;run=d*prev>0&&m<.8?run+m:0;if(run>.75)v-=2.5;prev=d;if(Math.sin(b)<-.35)v-=1.5;if(Math.abs(Math.sin(b))<.22&&Math.hypot(f[i+1][0]-f[i][0],f[i+1][1]-f[i][1])>13)v-=1.5;if(f[i][1]>end[1]-6)v-=3}
  for(let i=1;i<f.length;i++){for(let j=1;j<pts.length;j++)if(j>1&&cross(f[i-1],f[i],pts[j-1],pts[j]))v-=12;for(let j=1;j<i-1;j++)if(cross(f[i-1],f[i],f[j-1],f[j]))v-=12;if(f[i][0]>W-8||f[i][0]<215)v-=2}return v/Math.sqrt(f.length)};
 let sky=[],bs=-1e9,bR=0;for(let n=0;n<40;n++){let st=seed+n*7919;const Rn=()=>(st=(st*16807)%2147483647)/2147483647;for(let w=0;w<3;w++)Rn();R=Rn;sg=1;const s=[];for(let i=1;i<wp.length;i++)s.push(...saw(wp[i-1],wp[i]));const v=rate(s);if(v>bs){bs=v;sky=s;bR=st}}R=rng(bR);
 const main=[...sky,...pts],cum=[0];for(let i=1;i<main.length;i++)cum[i]=cum[i-1]+Math.hypot(main[i][0]-main[i-1][0],main[i][1]-main[i-1][1]);const T=cum[cum.length-1],br=[];
 const hit=(x,y)=>hy&&((x>80&&x<153&&y>hy-186)||(x>205&&x<283&&y>hy-212));
 const branch=(p,ang,len,w,dp,t0)=>{let q=[...zig(p,[p[0]+Math.cos(ang)*len,p[1]+Math.sin(ang)*len],.30,9+6*w),[p[0]+Math.cos(ang)*len,p[1]+Math.sin(ang)*len]];const c=q.findIndex(([x,y],i)=>i&&(hit(x,y)||x>W+20));if(c>0)q=q.slice(0,c);{let n=q.length;for(const f of [main,...br.map(b=>b[0])])for(let i=1;i<n;i++)for(let j=1;j<f.length;j++)if(!(i<2&&(f[j]===p||f[j-1]===p))&&cross(q[i-1],q[i],f[j-1],f[j])){n=i;break}q=q.slice(0,n)}let ln=0;for(let i=1;i<q.length;i++)ln+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);if(q.length<3||ln<(w>.5?30:18))return 0;br.push([q,w,t0,len/T]);if(dp>0)for(let i=1;i<q.length-1;i++)if(R()<.15)branch(q[i],ang+(R()<.5?-1:1)*(.35+R()*.55),len*(1-i/q.length)*(.40+R()*.40),w*.58,dp-1,t0+len/T*i/q.length)};
 let last=-60;for(let i=2;i<sky.length-2;i++)if(cum[i]-last>40&&R()<.62){const s0=R()<.72?1:-1;for(const s of [s0,-s0,s0])if(branch(sky[i],Math.PI/2+s*(.50+R()*.60),(s>0?76:40)+R()*(s>0?130:50),.55+R()*.45,2,cum[i]/T)!==0){last=cum[i];break}}
 last=-40;for(let i=6;i<pts.length-4;i++)if(cum[i+sky.length]-cum[sky.length]-last>30&&R()<.30){last=cum[i+sky.length]-cum[sky.length];branch(pts[i],Math.PI/2+.15+R()*.75,26+R()*62,.42+R()*.3,1,cum[i+sky.length]/T)}
 return{main,cum,T,br,sky:sky.length,tail:pts[pts.length-1],mark:bs}}
// молния «Аниме»: ломаная лента переменной ширины. Каналы картинки: r — тело и сердцевина, g — ореол, b — ветви
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
function wide(B){const n=B.sky,g=rng(99);for(let i=0;i<9;i++)g();return B.main.map((p,i)=>{const s=ss(n+3,n-6,i);return 2.9*(1-s)+(4+3.4*g())*s})}
function rib(x,q,wd){const l=[],r=[],u=v=>{const s=Math.hypot(v[0],v[1])||1;return[v[0]/s,v[1]/s]};for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],p=q[i];let n1=[a[1]-p[1],p[0]-a[0]],n2=[p[1]-b[1],b[0]-p[0]];if(!i)n1=n2;if(i===q.length-1)n2=n1;n1=u(n1);n2=u(n2);const m=u([n1[0]+n2[0],n1[1]+n2[1]]),s=Math.min(1.7,1/Math.max(.35,m[0]*n1[0]+m[1]*n1[1]))*wd(i)/2;l.push([p[0]+m[0]*s,p[1]+m[1]*s]);r.push([p[0]-m[0]*s,p[1]-m[1]*s])}
 x.beginPath();for(let i=1;i<q.length;i++){const f=[l[i-1],l[i],r[i],r[i-1]];let ar=0;for(let j=0;j<4;j++){const a=f[j],b=f[(j+1)%4];ar+=a[0]*b[1]-a[1]*b[0]}if(ar<0)f.reverse();x.moveTo(...f[0]);x.lineTo(...f[1]);x.lineTo(...f[2]);x.lineTo(...f[3]);x.closePath()}x.fill()}
// размытое рисуется мелко и растягивается: на телефоне это в десятки раз быстрее
const soft=(x,k,q,b,paint)=>{const t=cnv(W*q,H*q),y=t.getContext('2d');y.setTransform(q,0,0,q,0,0);y.globalCompositeOperation='lighter';paint(y);x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingQuality='high';x.filter=`blur(${b*k}px)`;x.drawImage(t,0,0,W*k,H*k);x.restore()};
function boltTex(B,k){const c=cnv(W*k,H*k),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.setTransform(k,0,0,k,0,0);x.globalCompositeOperation='lighter';const w=wide(B),tw=(q,v)=>i=>(.9+v*2.5)*Math.pow(1-i/(q.length-1)*.93,.8);
 const small=cnv(W/2,H/2),wr={willReadFrequently:true},z=small.getContext('2d',wr);z.setTransform(.5,0,0,.5,0,0);z.filter='blur(4px)';z.fillStyle='rgb(0,110,0)';rib(z,B.main,i=>w[i]*2.6+5);x.imageSmoothingQuality='high';x.drawImage(small,0,0,W,H);
 const mid=cnv(W,H),m=mid.getContext('2d',wr);m.globalCompositeOperation='lighter';m.filter='blur(2.4px)';m.fillStyle='rgb(0,120,0)';rib(m,B.main,i=>w[i]*1.5+3);const br=cnv(W,H),h=br.getContext('2d',wr);h.globalCompositeOperation='lighter';h.fillStyle='rgb(0,0,60)';for(const[q,v]of B.br){const f=tw(q,v);rib(h,q,i=>f(i)*2.4+1.6)}m.filter='blur(1.6px)';m.drawImage(br,0,0);x.drawImage(mid,0,0,W,H);
 x.fillStyle='rgb(128,0,0)';rib(x,B.main,i=>w[i]+1.3);x.fillStyle='rgb(127,0,0)';rib(x,B.main,i=>w[i]*.62);
 for(const[q,v]of B.br){const f=tw(q,v),e=q[q.length-1],s=x.createLinearGradient(q[0][0],q[0][1],e[0],e[1]);s.addColorStop(0,'rgb(0,0,235)');s.addColorStop(.7,'rgb(0,0,185)');s.addColorStop(1,'rgb(0,0,70)');x.fillStyle=s;rib(x,q,i=>Math.max(.5,f(i)))}
 return c}
// та же молния поверх приложения, пока заставка гаснет
function boltTop(c,B){c.width=c.width;const k=c.width/W,x=c.getContext('2d'),w=wide(B),q=.5,t=cnv(W*q,H*q),y=t.getContext('2d');y.setTransform(q,0,0,q,0,0);y.filter='blur(4px)';y.fillStyle='rgba(22,110,220,.55)';rib(y,B.main,i=>w[i]*2.6+5);y.filter='blur(1.2px)';y.fillStyle='rgba(30,140,240,.5)';rib(y,B.main,i=>w[i]*1.5+3);x.setTransform(k,0,0,k,0,0);x.imageSmoothingQuality='high';x.drawImage(t,0,0,W,H);x.fillStyle='rgb(66,166,235)';rib(x,B.main,i=>w[i]+1.3);x.fillStyle='rgb(214,240,250)';rib(x,B.main,i=>w[i]*.62)}
function boltTime(B){const N=W*H,D=new Float32Array(N).fill(1e9),Q=new Uint8Array(N).fill(255);
 const seg=(a,b,t0,t1,r,mk=1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1e-6,x0=Math.max(0,Math.floor(Math.min(a[0],b[0])-r)),x1=Math.min(W-1,Math.max(a[0],b[0])+r),y1=Math.min(H-1,Math.max(a[1],b[1])+r);for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1])-r));y<=y1;y++)for(let x=x0;x<=x1;x++){const u=Math.min(1,Math.max(0,((x+.5-a[0])*dx+(y+.5-a[1])*dy)/l)),d=Math.hypot(x+.5-a[0]-u*dx,y+.5-a[1]-u*dy),j=y*W+x;if(d<r&&d+(mk?0:3.4)<D[j]){D[j]=d+(mk?0:3.4);Q[j]=Math.min(.98,t0+(t1-t0)*u)*255;}}};
 const M=B.main,c=B.cum,k=.96/B.T;for(let i=1;i<M.length;i++)seg(M[i-1],M[i],c[i-1]*k,c[i]*k,26);for(const [q,w,t0,l] of B.br)for(let i=1;i<q.length;i++)seg(q[i-1],q[i],(t0+l*(i-1)/q.length)*.96,(t0+l*i/q.length)*.96,6,0);const L=B.tl||[];for(let i=1;i<L.length;i++)seg(L[i-1],L[i],.96+.02*(i-1)/9,.96+.02*i/9,10);
 return Q}
const FRAG=`#version 300 es
precision highp float;
out vec4 o;uniform vec2 R;uniform float al,md,dm,rn,sy,HH,t,hy,fl,fs,rv;uniform vec3 sc,cs,fc;uniform float trv,dz,am,bb,by,bx,ax,hr;uniform sampler2D tB,tF,tS,tK,tA,tL,tT,tN,tR,tQ,tW;
float sq(float x){return x*x;}
float h1(float n){return fract(sin(n*91.345)*47453.545);}
float h2(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return textureLod(tN,(i+f+.5)/256.,0.).r;}
const float VX=205.5,PY=752.;
vec4 lay(sampler2D s,vec2 q,float k,vec4 b,float ts,float lb){vec2 u=vec2((792.+(q.x-VX)/k-b.x)/b.z,(PY+(q.y-hy)/k-b.y)/b.w);if(b.x<0.)u.x=max(u.x,.0005);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return textureLod(s,u,max(0.,log2(ts*411./(k*R.x))-.25)+lb);}
const vec4 BB4=vec4(-200.,430.,2123.,330.),BF=vec4(604.,430.,416.,330.),BS=vec4(-200.,697.,2123.,64.);
vec3 cl3(vec2 q,float s,float v,vec2 yr,float y0,float b){vec2 c=vec2((q.x-VX)/s+320.+v*t,(q.y-fc.x)/s+fc.x-b);if(c.y>yr.y)return vec3(0.);c.y=max(c.y,yr.x+.5);return textureLod(tK,vec2((4.+fract(c.x/640.)*1280.)/1288.0,(y0+(c.y-yr.x)*2.)/2996.0),0.).rgb;}
float sgd(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float bd(vec2 q){float a=length((q-vec2(330.,170.))*vec2(1.,.75))*.55,b=min(sgd(q,vec2(348.,-60.),vec2(346.,by)),sgd(q,vec2(346.,by),vec2(ax,by+70.))*1.25);return sqrt(sq(rv>0.?b:a)+500.);}
vec3 ramp(float a){vec3 c=mix(vec3(.022,.052,.118),vec3(.046,.106,.215),smoothstep(0.,.30,a));c=mix(c,vec3(.100,.200,.345),smoothstep(.20,.62,a));return mix(c,vec3(.330,.500,.665),smoothstep(.50,1.08,a));}
vec3 lit(float g){return (1.-.24*smoothstep(.45,.85,g))*mix(mix(vec3(.0),vec3(.040,.175,.48),smoothstep(0.,.32,g)),vec3(.46,.84,1.),smoothstep(.24,.72,g));}
vec3 sky(vec2 q){float h=(hy-q.y)/663.,D=bd(q),gl=1.35*exp(-D/62.);
 vec3 c=mix(vec3(.085,.185,.300),vec3(.026,.076,.185),smoothstep(0.,.40,h));c=mix(c,vec3(.010,.030,.092),smoothstep(.32,.98,h));
 {vec2 w=vec2((q.x-VX)*.0046+t*.010,(hy-q.y)*.026-(q.x-VX)*.0050);float b=vn(w+3.)*.55+vn(w*vec2(1.9,2.7)+9.)*.45;c+=vec3(.018,.050,.098)*smoothstep(.35,.85,b)*(1.-.6*h);}
 float dk=1.-.45*min(fl,1.);vec3 ft=mix(vec3(1.),vec3(.45,.80,1.25),min(fl,1.));c*=mix(dk,1.,.55);c+=fl*vec3(.040,.145,.38)*(gl*.9+.13);
 vec3 a=cl3(q,cs.x,.25,vec2(-430.0,0.0),4.0,fc.y);vec3 k=mix(ramp(a.r)*ft,vec3(.070,.150,.250),.55*smoothstep(.34,.0,h))*dk+fl*(lit(a.g)*.86+vec3(.022,.080,.210)*(gl+.16));c=mix(c,k,a.b);
 c+=(vec3(.018,.070,.092)*exp(-h*7.)+vec3(.200,.118,.045)*exp(-h*21.))*(1.-.4*min(fl,1.));
 a=cl3(q,cs.y,.55,vec2(-740.0,-60.0),868.0,fc.z);k=ramp(a.r*1.12)*dk*ft+fl*(lit(a.g)*.88+vec3(.028,.110,.290)*(gl*.9+.16));c=mix(c,k,a.b);
 a=cl3(q,cs.z,1.1,vec2(-780.0,-400.0),2232.0,fc.z);k=ramp(a.r*.8)*dk*.9+fl*(lit(a.g)*1.05+vec3(.028,.110,.290)*(gl*.8+.10));return mix(c,k,a.b);}
float ga=0.;
vec3 over(vec3 c,sampler2D s,vec2 q,float k,vec4 b,float ts,float rm,float hz){vec4 a=lay(s,q,k,b,ts,0.);if(a.a>.004){vec2 d=normalize(vec2(.55,-1.));float e=lay(s,q+d*1.3,k,b,ts,.0).a,up=clamp((hy-q.y)/(200.*k),0.,1.);vec3 w=a.rgb*mix(1.,dm,.35);w+=a.a*vec3(.030,.062,.105)*hz*(1.-up);w+=fl*(a.rgb*.10+a.a*vec3(.014,.048,.112)*(1.+.7*up));w+=(a.a-min(a.a,e))*(vec3(.05,.10,.17)+fl*vec3(.30,.66,.95))*rm;c=c*(1.-a.a)+w;ga=1.-(1.-ga)*(1.-a.a);}return c;}
vec3 glow(sampler2D s,vec2 q,float k,vec4 b,float ts,float l){vec4 a=lay(s,q,k,b,ts,l);return max(a.rgb-vec3(.10,.12,.17)*a.a,0.);}
vec3 town(vec2 q,vec3 c){
 c=over(c,tB,q,sc.y,BB4,1.92,.7,1.);c+=glow(tB,q,sc.y,BB4,1.92,3.)*.40;
 c+=vec3(.115,.085,.050)*exp(-max(hy-q.y,0.)/(34.*sc.z));
 c=over(c,tF,q,sc.x,BF,4.,1.,.45);c+=glow(tF,q,sc.x,BF,4.,4.)*.34;
 c=over(c,tS,q,sc.z,BS,1.92,.14,.3);c+=glow(tS,q,sc.z,BS,1.92,2.6)*.55;return c;}
const float KR=.36,FC=680.;
vec3 mir(vec2 v){float h=v.y*v.y*hr;vec2 q=vec2(v.x*411.,hy-h);vec3 c=texture(tA,vec2(v.x,1.-max(hy-h*1.3,0.)/HH)).rgb;c+=max(c-.16,0.)*.8;
 vec4 a=lay(tB,q,sc.y,BB4,1.92,0.);float d=mix(1.,dm,.35);vec3 f=fl*vec3(.014,.048,.112);c=c*(1.-a.a)+a.rgb*d+a.a*f+max(a.rgb-.30,0.)*1.5;
 a=lay(tF,q,sc.x,BF,4.,0.);c=c*(1.-a.a)+a.rgb*d+a.a*f+max(a.rgb-.34,0.)*1.5;
 a=lay(tS,q,sc.z,BS,1.92,0.);c=c*(1.-a.a)+a.rgb*d+max(a.rgb-.40,0.)*1.2;
 if(rv>0.){vec2 z=vec2(q.x,hy-h*1.6-sy)/vec2(411.,HH);vec3 b=textureLod(tL,z,0.).rgb;c+=step(textureLod(tT,z,0.).r,rv)*am*min(fs,1.4)*(vec3(.50,.95,1.25)*smoothstep(.05,.75,b.r)*1.6+vec3(.05,.22,.50)*b.g);}
 return c*KR;}
vec3 mirq(vec2 v){float h=v.y*v.y*hr,g=17.+h*.18,w=0.;vec3 c=vec3(0.);for(int i=-2;i<=2;i++){float x=float(i)*.95,k=exp(-x*x*.5);c+=k*textureLod(tR,vec2(v.x,sqrt(min(abs(h+x*g)/hr,1.))),0.).rgb;w+=k;}return c/w;}
const float HW=6.,OC=2.5;
vec3 water(vec2 q,float dy){dy=max(dy,.4);float a=dy/FC,Z=HW/a,X=(q.x-VX)*Z/FC,zw=Z+trv,mp=Z*Z/(HW*FC)*HH/R.y,far=exp(-dy/42.);
 float L=log(mp*5.)*1.0914,i0=ceil(L),w0=clamp((i0-L)*2.5-1.5,0.,1.),l=pow(OC,i0);vec2 s=vec2(0.);
 for(int j=0;j<4;j++){float fi=i0+float(j),w=(j==0?w0:j==3?1.-w0:1.)*smoothstep(.95,.30,dz/l);if(w>.01){float e=mod(fi,2.)*2.-1.;
  vec2 p=vec2(X*mix(.80,3.2,far)+e*zw*.16,zw-e*X*.12+t*1.1*sqrt(min(l,30.)))/(l*8.)+vec2(fi*.37,fi*.61);s+=w*(j==0?.6:1.)*(textureLod(tW,p,0.).rg*2.-1.);}l*=OC;}
 s*=mix(.042,.026,far);
 float g=a+s.y,h=abs(dy+2.*FC*s.y),x=q.x+clamp(2.*FC*g*s.x,-40.,40.);
 vec2 u=vec2(x/411.,sqrt(min(h/hr,1.)));
 vec3 m=mix(textureLod(tR,u,0.).rgb,textureLod(tQ,u,0.).rgb,mix(.60,.70,far))/KR;
 float F=.03+.97*pow(1.-clamp(abs(g),0.,1.),2.),cr=smoothstep(.015,-.050,s.y)*(1.-far);
 return vec3(.005,.016,.044)*(1.-F)+m*F+vec3(.014,.036,.074)*cr+fl*vec3(.004,.016,.046)*(1.+2.*cr);}
float rain(vec2 q){float s=0.;for(int i=0;i<2;i++){float fi=float(i),sz=1.1+1.1*fi;vec2 d=vec2(q.x+q.y*.13,q.y)/vec2(9.*sz,150.*sz);float cx=floor(d.x),rx=h1(cx+fi*71.),y=d.y-t*(4.6+1.2*rx)/sz-rx*17.,cy=floor(y),f=fract(y),h=h2(vec2(cx+fi*19.,cy)),L=.16+.24*h;if(h<.52||f<1.-L)continue;float w=abs(fract(d.x)-.2-.6*h1(h*31.))*9.*sz;
 s+=smoothstep(1.,.985,f)*smoothstep(1.-L,1.,f)*smoothstep(.36*sz,.12,w)*(.30+.45*h1(h*77.));}return s;}
float z1(float x){float i=floor(x);return mix(h1(i),h1(i+1.),x-i)-.5;}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R*vec2(411.,HH);float ys=hy+.45*sc.z;vec3 c=vec3(0.);
 if(md>=3.){o=vec4(md<4.?sky(q):md<5.?mir(gl_FragCoord.xy/R):mirq(gl_FragCoord.xy/R),1.);return;}
 if(md==1.)c=sky(q);else{if(q.y>=ys){c=water(q,q.y-ys);ga=1.;}else if(md<1.)c=texture(tA,gl_FragCoord.xy/R).rgb;if(q.y<hy+9.*sc.z)c=town(q,c);}
 if(rn>0.)c+=rain(q)*rn*(vec3(.085,.125,.175)+c*.35+fl*vec3(.10,.19,.27));
 {vec2 e=(q-vec2(205.5,HH*.55))/vec2(330.,HH*.72);c*=1.-.34*smoothstep(.35,1.2,dot(e,e));float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.12),0.);}
 if(rv>0.){float wz=smoothstep(by-34.,by-4.,q.y)*smoothstep(bx-8.,bx-34.,q.x)*smoothstep(ax,ax+30.,q.x)*am;vec2 z=(q-vec2(0.,sy)-wz*vec2(z1(q.y/9.3+3.)*6.5,z1(q.x/15.+7.)*16.+z1(q.x/6.3+40.)*5.))/vec2(411.,HH);vec4 b=texture(tL,z),m=texture(tT,z);float a=m.r,on=smoothstep(rv,rv-.014,a)*step(.0005,rv),hd=exp(-sq((a-rv)/.016))*step(a,rv)*step(rv,.99);
  float th=smoothstep(.60,.90,b.r),tk=smoothstep(.10,.40,b.r),hot=smoothstep(.5,1.4,fs),f1=min(fs,1.);
  vec3 hal=mix(vec3(.03,.22,.62),vec3(.16,.66,1.),smoothstep(.05,.75,b.g))*b.g*min(fs*fs*.6+fs*.25,1.7);
  vec3 bl=hal;bl=mix(bl,mix(vec3(.16,.52,.88),vec3(.44,.90,1.),hot),tk*f1);bl=mix(bl,vec3(.97,1.,1.),th*f1);
  vec3 br=mix(vec3(.06,.36,.95),vec3(.80,.97,1.),smoothstep(.30,.80,b.b)*smoothstep(.15,.9,bb))*smoothstep(.02,.62,b.b)*bb*min(fs,1.15);
  c=mix(c,vec3(0.),on*max(tk*f1,0.));c+=on*(bl+br*(1.-tk)+vec3(.8,.95,1.)*max(b.r,b.b)*hd*1.2);}
 if(md<1.)c+=(h2(gl_FragCoord.xy+fract(t)*91.)-.5)*.010;o=md==2.?vec4(c,max(ga,max(c.r,max(c.g,c.b)))):vec4(c,1.)*al;}`;
const LO=.62,RH=256,RQ=48,TEX=['tB','tF','tS','tK','tA','tL','tT','tN','','tR','tQ','tW'],tick=()=>new Promise(r=>{raf(r);setTimeout(r,40)});
class Scene{
 constructor(cv,ln){const G=this.G=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!G)throw Error('нет WebGL2');this.cv=cv;this.hE=this.hT=horizon(ln);this.kc=G.getExtension('KHR_parallel_shader_compile');this.span(ln);
  const sh=(t,s)=>{const o=G.createShader(t);G.shaderSource(o,s);G.compileShader(o);return o},P=this.P=G.createProgram();G.attachShader(P,sh(G.VERTEX_SHADER,`#version 300 es
void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(a,0,1);}`));G.attachShader(P,sh(G.FRAGMENT_SHADER,FRAG));G.linkProgram(P);G.flush();this.u={};
  const R=rng(4242),N=new Uint8Array(65536);for(let i=0;i<65536;i++)N[i]=R()*256;G.pixelStorei(G.UNPACK_ALIGNMENT,1);this.tex(7);G.texImage2D(G.TEXTURE_2D,0,G.R8,256,256,0,G.RED,G.UNSIGNED_BYTE,N);this.par(false,true);
  // наклоны ряби, плитка 128×128: сумма волн, которые повторяются без шва; гребни вытянуты поперёк взгляда
  {const n=128,A=new Float32Array(n*n*2),w=new Uint8Array(n*n*2);for(let i=0;i<32;i++){const ky=4+Math.floor(R()*13),kx=Math.round((R()+R()-1)*ky*.75),K=Math.hypot(kx,ky),a=Math.exp(-(((K-8)/5)**2))+.12,p=R()*6.2832,cx=Math.cos(6.2832*kx/n),sx=Math.sin(6.2832*kx/n);for(let y=0,j=0;y<n;y++){let c=Math.cos(6.2832*ky*y/n+p),s=Math.sin(6.2832*ky*y/n+p);for(let x=0;x<n;x++,j+=2){A[j]+=a*kx/K*c;A[j+1]+=a*ky/K*c;const q=c*cx-s*sx;s=s*cx+c*sx;c=q}}}let q=0;for(const v of A)q+=v*v;q=42/Math.sqrt(q/A.length);for(let i=0;i<A.length;i++)w[i]=Math.max(0,Math.min(255,127.5+A[i]*q));this.tex(11);G.texImage2D(G.TEXTURE_2D,0,G.RG8,n,n,0,G.RG,G.UNSIGNED_BYTE,w);this.par(false,true)}
  for(const i of[5,6]){this.tex(i);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,1,1,0,G.RGBA,G.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));this.par()}}
 span(ln){this.ln=ln;this.sy=this.st=0;this.by=Math.min(...ln.map(q=>q[1]));this.ax=ln[0][0];this.bx=ln[ln.length-1][0]}
 // удар уже начался, а график оказался выше или ниже: молния плавно переезжает на него
 shift(ln){const m=l=>l.reduce((a,q)=>a+q[1],0)/l.length;return this.st=Math.round((m(ln)-m(this.ln))*10)/10}
 tex(i){const G=this.G;G.activeTexture(G.TEXTURE0+i);G.bindTexture(G.TEXTURE_2D,G.createTexture())}
 par(mm,rep){const G=this.G,T=G.TEXTURE_2D;if(mm)G.generateMipmap(T);G.texParameteri(T,G.TEXTURE_MIN_FILTER,mm?G.LINEAR_MIPMAP_LINEAR:G.LINEAR);G.texParameteri(T,G.TEXTURE_MAG_FILTER,G.LINEAR);if(!rep){G.texParameteri(T,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);G.texParameteri(T,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)}}
 // картинка уходит в видеопамять полосами, по одной за кадр: целиком она задерживает экран на десятки миллисекунд («плавность подлагивает (фризы)», 31.12.2026). load отдаёт готовую текстуру, set ставит её на место прежней
 *load(b,mm,one){const G=this.G,T=G.TEXTURE_2D,o=G.createTexture(),w=b.width,st=Math.max(64,Math.floor((mm===undefined||one?12e5:3e6)/w/4)),F=one?G.RED:G.RGBA;G.activeTexture(G.TEXTURE0+8);G.bindTexture(T,o);G.texStorage2D(T,mm?1+Math.floor(Math.log2(Math.max(b.width,b.height))):1,one?G.R8:G.RGBA8,b.width,b.height);G.pixelStorei(G.UNPACK_ALIGNMENT,1);
  for(let y=0;y<b.height;y+=st){G.activeTexture(G.TEXTURE0+8);G.bindTexture(T,o);const n=Math.min(st,b.height-y);if(b.d)G.texSubImage2D(T,0,0,y,w,n,F,G.UNSIGNED_BYTE,b.d,y*w*(one?1:4));else{G.pixelStorei(G.UNPACK_SKIP_ROWS,y);G.texSubImage2D(T,0,0,y,w,n,F,G.UNSIGNED_BYTE,b);G.pixelStorei(G.UNPACK_SKIP_ROWS,0)}yield}
  G.activeTexture(G.TEXTURE0+8);G.bindTexture(T,o);this.par(mm);G.bindTexture(T,null);if(b.close)b.close();return o}
 set(i,o){const G=this.G,T=G.TEXTURE_2D;G.activeTexture(G.TEXTURE0+i);const was=G.getParameter(G.TEXTURE_BINDING_2D);G.bindTexture(T,o);if(was)G.deleteTexture(was)}
 *put(i,...a){this.set(i,yield*this.load(...a))}
 async made(){const G=this.G;if(this.kc)for(let i=0;i<200&&!G.isContextLost()&&!G.getProgramParameter(this.P,this.kc.COMPLETION_STATUS_KHR);i++)await tick()}
 link(){const G=this.G,P=this.P;if(!G.getProgramParameter(P,G.LINK_STATUS))throw Error(G.getProgramInfoLog(P)||'шейдер');G.useProgram(P);TEX.forEach((n,i)=>n&&G.uniform1i(this.U(n),i))}
 U(n){return n in this.u?this.u[n]:this.u[n]=this.G.getUniformLocation(this.P,n)}
 f(n,...a){this.G['uniform'+a.length+'f'](this.U(n),...a)}
 // md: 0 — весь кадр; для первого кадра-картинки он делится на два слоя, у каждого свой рост: 1 — небо, 2 — город с водой
 draw(c,l,t,tl=0,rn=1,al=1,md=0){const G=this.G,bk=dist(c),e=1-bk/1700,Z=2700/(1000+bk);this.hE+=(this.hT-this.hE)*.07;const F=aim(this.hE),hy=F+(HS()-F)*Z,S=(s,D)=>s*D/(D+bk),T=26*e+t*3,am=key(K5.AM,l),d=Math.min(2.5,Math.max(0,T-this.T0));this.D=this.T0===undefined?undefined:this.D===undefined?d:this.D+(d-this.D)*.1;this.T0=T;
  this.f('HH',H);this.f('t',t%600);this.f('hy',hy);const u=(Z-1)/1.7,F0=aim(CA);this.f('fc',F0+(F-F0)*u,CA+(this.hE-CA)*u,CA);this.f('cs',...CS.map(([a,g])=>a*Z**g));this.f('al',al);this.f('rn',rn);this.f('dm',key(DM,l)*(l?1:1-.14*tl));this.f('fl',key(K5.FL,l||Math.min(c,.59))+(l?0:key(PF,tl)));this.f('fs',key(K5.FS,l));this.f('bb',key(K5.BB,l));this.f('am',am*am*(3-2*am));this.sy+=(this.st-this.sy)*.14;this.f('sy',this.sy);this.f('by',this.by+this.sy);this.f('bx',this.bx);this.f('ax',this.ax);
  this.f('rv',l<.60?0:Math.min(1.02,((l-.60)/.155)**1.2));this.f('sc',S(.70,700),S(.605,1000),S(.725,650));this.f('dz',this.D||0);this.f('trv',T);const w=this.cv.width,h=this.cv.height,go=(m,b,x,y)=>{G.bindFramebuffer(G.FRAMEBUFFER,b);G.viewport(0,0,x,y);this.f('R',x,y);this.f('md',m);G.drawArrays(G.TRIANGLES,0,3)};G.activeTexture(G.TEXTURE4);G.bindTexture(G.TEXTURE_2D,null);
  // небо и вода мягкие — рисуются мельче (LO) и растягиваются, город, дождь и молния — в полную чёткость: кадр легче почти вдвое
  // потом небо, город и молния — перевёрнутой копией для воды (rt) и ею же, смазанной по вертикали (rq): вода берёт из них готовое
  const T2=G.TEXTURE_2D,on=(u,x)=>{G.activeTexture(G.TEXTURE0+u);G.bindTexture(T2,x)};this.f('hr',Math.min(hy,H-hy+130));
  if(md!==1){const y=Math.max(0,Math.floor((1-hy/H)*this.lh)-3);G.enable(G.SCISSOR_TEST);G.scissor(0,y,this.lw,this.lh-y);go(3,this.fb,this.lw,this.lh);G.disable(G.SCISSOR_TEST);on(4,this.lo);on(9,null);go(4,this.fr,this.rw,RH);on(9,this.rt);on(10,null);go(5,this.fq,this.rw,RQ);on(10,this.rq)}go(md,null,w,h)}
 // холст-текстура: куда рисовать и где потом читать
 pad(i,w,h,F){const G=this.G,T=G.TEXTURE_2D,o=G.createTexture(),b=G.createFramebuffer();G.activeTexture(G.TEXTURE0+i);G.bindTexture(T,o);G.texStorage2D(T,1,F,w,h);this.par();G.bindFramebuffer(G.FRAMEBUFFER,b);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,T,o,0);G.bindFramebuffer(G.FRAMEBUFFER,null);return[o,b]}
 size(k){const G=this.G,T=G.TEXTURE_2D;this.cv.width=Math.round(W*k);this.cv.height=Math.round(H*k);this.lw=Math.round(this.cv.width*LO);this.lh=Math.round(this.cv.height*LO);if(this.lo)G.deleteTexture(this.lo);this.fb=this.fb||G.createFramebuffer();this.lo=G.createTexture();G.activeTexture(G.TEXTURE4);G.bindTexture(T,this.lo);G.texStorage2D(T,1,G.RGBA8,this.lw,this.lh);this.par();G.bindFramebuffer(G.FRAMEBUFFER,this.fb);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,T,this.lo,0);G.bindFramebuffer(G.FRAMEBUFFER,null);
  if(this.rt){for(const q of[this.rt,this.rq])G.deleteTexture(q);for(const q of[this.fr,this.fq])G.deleteFramebuffer(q)}this.rw=Math.round(this.cv.width*.44);[this.rt,this.fr]=this.pad(9,this.rw,RH,G.RGB10_A2);[this.rq,this.fq]=this.pad(10,this.rw,RQ,G.RGB10_A2)}
 // чёткость под этот телефон: самая высокая, при которой кадр занимает треть своего времени — остальное нужно построению страницы (31.12.2026: было 11 мс, и при 9–11 мс заставка шла в 30 кадров)
 tune(max){const G=this.G,b=new Uint8Array(4),one=l=>{this.draw(.5,l,1,.5,1);G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,b)};let k=max,m;for(;;){this.size(k);one(0);m=1e9;for(const l of[0,.87,0,.87,0,.87]){const a=performance.now();one(l);m=Math.min(m,performance.now()-a)}if(m<6||k<=1.5)break;k=Math.max(1.5,k*Math.max(.6,Math.min(.9,Math.sqrt(5.4/m))))}return[k,m]}}
const pics=()=>Promise.all(['back','front','shore','sky'].map(async n=>{const r=await fetch(`s-${n}.webp${Q}`);if(!r.ok)throw Error('нет картинки '+n);return createImageBitmap(await r.blob(),{premultiplyAlpha:n==='sky'?'none':'premultiply',colorSpaceConversion:'none'})})).catch(e=>{throw Object.assign(e instanceof Error?e:Error(String(e)),{net:1})});
const fill=async(S,im)=>{for(let i=0;i<im.length;i++)for(const _ of S.put(i,im[i],i<3))await tick()};
// первый кадр — двумя картинками на устройство (небо; город с водой): при следующем открытии они видны и растут сразу, пока поток просыпается, каждая со своей скоростью — рисунок потом встаёт на них без сдвига
async function keep(S,f){const C=await caches.open('koshelek-1'),k0=S.cv.width/W;for(const[n,md,k]of[['s0',1,Math.min(k0,1.6)],['s-town',2,k0]]){S.size(k);S.T0=S.D=undefined;S.draw(0,0,0,0,0,1,md);const b=await S.cv.convertToBlob({type:'image/webp',quality:.92});await C.put(new URL(n+'.webp'+Q,self.location),new Response(b,{headers:{'content-type':'image/webp'}}))}postMessage({f})}
const raf=f=>self.requestAnimationFrame?requestAnimationFrame(f):setTimeout(()=>f(performance.now()),16);
let S=null,M=null,B=null,LC=null,c=0,l=0,tl=0,hit=0,late=0,job=null,tm=0,t0=0,pn=0,data=0,ready=0,n=0,gap=0,fade=0,pl=[];
const now=()=>performance.now()+performance.timeOrigin;let GL=null;
// сколько займёт построение страницы: обычное время, но не раньше наименьшего срока показа (min); страница уже готова — точно до till
const path=()=>(now()-M.st)/1000;      // секунд от первого кадра на экране
const build=()=>Math.max(60,M.till?M.till-data:Math.max(M.est[1],M.min-data));
function step(m){if(!S)return;if(n&&m-pn<(M.ms>15?28:10))return raf(step);      // не чаще 60–72 кадров в секунду, на совсем слабом телефоне 30: рисование делит телефон с построением страницы
 const d=Math.min(.05,(m-pn)/1000);if(n>2){gap=Math.max(gap,m-pn);if(m-pn>25){late++;if(pl.length<9)pl.push([Math.round(pn-t0),Math.round(m-pn)])}}pn=m;if(job&&job.next().done)job=null;tm=n++?tm+d:path();c=zoom(tm);
 // когда начаться удару, чтобы кончить к готовности; перед ним в тучах зарницы
 const TS=data&&M.on5?data+build()-((.895-.60)*LT+MO)*1000:1/0;if(tl||l||ready||now()>=TS-TL*1000)tl=Math.min(1,tl+d/(ready&&!l?.15:TL));
 // молния: второй удар приходится на миг готовности. Готово раньше — сразу удар; позже — линия светится и ждёт
 if(M.on5){if(!l&&now()>=TS)l=.60;if(ready&&l<.752)l=.858;if(l){const q=l+d/LT*(ready&&l<.858?2.4:l>=.895&&l<.985?.09*LT/(ready?.35:MO):1);l=ready?Math.min(1,q):Math.min(M.till?.985:.965,q)}if(!hit&&l>=.90)postMessage({hit:hit=1})}
 if(n===3)postMessage({live:1});S.draw(c,l,(m-t0)/1000,tl,Math.min(1,(m-t0)/600),M.pic?Math.min(1,(m-t0)/240):1);if(ready&&(fade?now()-fade>540:now()-ready>2500))return end();raf(step)}
async function end(){const s=S;S=null;postMessage({end:1,n,late,pl,gap:Math.round(gap),l:+l.toFixed(3),c:+c.toFixed(3)});try{if(M.f!==M.has)await keep(s,M.f)}catch{}postMessage({bye:1})}
onmessage=async({data:m})=>{try{
 if(m.began){if(M)M.st=m.began;return}if(m.data){data=m.data;return}if(m.ready){ready=m.ready;return}if(m.fade){fade=m.fade;return}if(m.till){M.till=m.till;return}if(m.p)return;
 if(m.bolt){H=m.H;return bolt(m)}
 if(m.use){CB=BS[m.use];drawBt(CB);return}if(m.shift!==undefined){drawBt(CB,m.shift);return}
 if(m.ln2){if(m.to){drawLn(m.ln2);if(m.re)make({...BM,ln:m.ln2},1);return}if(M)M.ln2=m.ln2;if(S)S.hT=horizon(m.ln2);if(B)B.postMessage({ln2:m.ln2,to:1,re:l<.60});if(S&&B&&l>=.60)B.postMessage({shift:S.shift(m.ln2)});return}
 if(m.warm||m.cv){M=m;H=m.H;const cv=m.cv||cnv(W*m.dpr,H*m.dpr),im=pics();
  // сразу отдать экрану прозрачный кадр: браузер подключает рисунок потока к экрану только через основной поток, а тот вот-вот займётся построением страницы (30.12.2026: город стоял неподвижно, если данные приходили раньше первого кадра)
  if(m.cv){const G=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!G)throw Error('нет WebGL2');G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT);await new Promise(r=>{raf(r);setTimeout(r,60)});postMessage({seen:1})}
  S=new Scene(cv,m.ln);const s=S;S=null;GL=s.G;
  if(m.cv){B=new Worker(self.location.href);B.onmessage=({data:e})=>{if(s.G.isContextLost())return;job=(function*(){if(e.re&&l>=.60)return B.postMessage({shift:s.shift(M.ln2)});const T=yield*s.load(e.T,0,1),L=yield*s.load(e.L);if(e.re&&l>=.60){s.G.deleteTexture(T);s.G.deleteTexture(L);return B.postMessage({shift:s.shift(M.ln2)})}s.set(6,T);s.set(5,L);s.span(e.ln);M.on5=1;if(e.re)B.postMessage({use:e.id})})()};      // график сдвинулся: новая молния годится, пока удар не начался
  B.postMessage({bolt:1,H,hy:s.hE,ln:m.ln,k:2,bt:m.bt,lc:m.lc},[m.bt,m.lc]);if(M.ln2)B.postMessage({ln2:M.ln2,to:1,re:1})}
  await fill(s,await im);await s.made();s.link();if(m.warm){const[k,ms]=s.tune(m.dpr);await new Promise(r=>setTimeout(r));if(s.G.isContextLost())return postMessage({bye:1});postMessage({k,ms:+ms.toFixed(1)});if(ms<26)try{await keep(s,m.f)}catch{}return postMessage({bye:1})}
  s.size(m.k);cv.addEventListener('webglcontextlost',()=>{S=null;postMessage({lost:1})});S=s;if(M.ln2)s.hT=horizon(M.ln2);if(!M.pic)M.st=now();s.draw(zoom(path()),0,0,0,0,M.pic?0:1);      // над картинкой рисунок проявляется за 0,24 с
  postMessage({on:1});raf(q=>{t0=pn=q;step(q)})}
}catch(e){postMessage(GL&&GL.isContextLost()?{lost:1}:{err:String(e&&e.message||e).slice(0,200),net:e&&e.net})}};
// второй поток: форма молнии и две накладки для перехода — сама молния (bt) и линия графика (lc), они гаснут уже поверх приложения
const pen=(cv,ln,cap)=>{const k=cv.width/W,x=cv.getContext('2d');x.setTransform(k,0,0,k,0,0);x.lineJoin=x.lineCap=cap;if(cap!=='round'){x.lineCap='butt';x.miterLimit=3}return(w,c,b)=>{x.filter=b?`blur(${b*k}px)`:'none';x.strokeStyle=c;x.lineWidth=w;x.beginPath();ln.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke()}};
function drawLn(ln){LC.width=LC.width;const l=pen(LC,ln,'round');l(4,'rgba(109,177,238,.7)',4.8);l(2.2,'#dff0ff')}
let BM=null,CB=null,BS=[0];      // BS — все посчитанные молнии: накладка берёт ту, что взял рисунок
function make(m,re){const B=boltPath6(m.ln,SEED,m.hy,WAY),c=boltTex(B,m.k),L={width:c.width,height:c.height,d:new Uint8Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)},T={width:W,height:H,d:boltTime(B)};postMessage({L,T,re,ln:m.ln,id:BS.push(B)-1},[L.d.buffer,T.d.buffer]);return B}      // голые точки: картинку с холста видеокарта сначала вернула бы процессору
function bolt(m){BM=m;LC=m.lc;drawBt(CB=make(m));drawLn(m.ln)}
function drawBt(B,dy=0){boltTop(BM.bt,dy?{...B,main:B.main.map((q,i)=>[q[0],i?q[1]+dy:q[1]])}:B)}
