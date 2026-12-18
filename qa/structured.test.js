const {Lib,chk,grab,done}=require('./common');
const {bs}=Lib;
// ---- FX forward
eval(grab('fxfwd.html','const fwd=','function draw('));
const p={sd:'ex',amt:1,m:3,S:34,h:100,rt:1.5,ru:4,sp:5};
chk('F 3m = 34*1.00375/1.01',fwd(34,1.5,4,3),34*1.00375/1.01,1e-12);
chk('quiz value ~33.79',fwd(34,1.5,4,3),33.79,0.005);
chk('exporter rate = F - 0.05',cust(p),fwd(34,1.5,4,3)-0.05,1e-12);
chk('importer rate = F + 0.05',cust({...p,sd:'im'}),fwd(34,1.5,4,3)+0.05,1e-12);
chk('100% hedge independent of S_T',thb(p,30)-thb(p,38),0,1e-12);
chk('0% hedge = amt*S_T',thb({...p,h:0},36),36,1e-12);
chk('50% hedge blend',thb({...p,h:50},36),0.5*cust(p)+18,1e-12);
const r=rep(p);chk('bank replication gives fair F',r.F,fwd(34,1.5,4,3),1e-12);
const rr=roll(p,{dl:1,S2:35});
chk('roll total = F1 - S2 + F2',rr.total,cust(p)-35+fwd(35,1.5,4,1),1e-12);
chk('equal rates -> F = S',fwd(34,3,3,6),34,1e-12);
// ---- IRS
eval(grab('irs.html','const z=','function draw('));
const q={N:500,T:5,r0:1.5,rL:2.5,cs:150,mg:0,sh:0};
const c0=curve(q);
chk('par swap PV fixed = PV float',c0.par*c0.ann,1-c0.df[5],1e-12);
chk('float leg PV = sum DF*f',c0.f.reduce((a,f,i)=>a+f*c0.df[i+1],0),1-c0.df[5],1e-12);
let w=swap(q);chk('MTM day 1 at par = 0',w.mtm0,0,1e-9);
chk('MTM no shift = MTM day1',w.mtm,0,1e-9);
w=swap({...q,mg:10});chk('margin MTM = -N*mg*ann',w.mtm0,-500*0.001*c0.ann,1e-9);
chk('bank PV = -customer day1 MTM',w.bank,-w.mtm0,1e-9);
const up=swap({...q,sh:100});chk('payer gains when rates up',up.mtm>0?1:0,1,0);
chk('MTM ~ DV01*100 (convexity small)',up.mtm/(up.dv01*100),1,0.03);
chk('MTM = sum DF\'*net',up.net.reduce((a,v,i)=>a+v*up.c1.df[i+1],0),up.mtm,1e-9);
chk('flat curve par = e^r-1 (annual)',curve({T:5,r0:3,rL:3}).par,Math.exp(.03)-1,1e-12);
// ---- PPN
eval(grab('ppn.html','function build(','function draw('));
const pp={T:2,pr:100,fee:1.5,cap:100,r:2.5,vol:20,q:3};let b=build(pp);
chk('PPN budget identity',pp.pr*b.DF+b.PR*b.call,100-pp.fee,1e-9);
chk('PPN bond = 100 e^-rT',b.bond,100*Math.exp(-.05),1e-12);
chk('PPN downside = protection',pay(pp,b,-.4),0,1e-12);
chk('PPN upside = PR*R',pay(pp,b,.3),b.PR*.3,1e-12);
const bc=build({...pp,cap:20});chk('cap raises PR',bc.PR>b.PR?1:0,1,0);
chk('cap limits payoff',pay({...pp,cap:20},bc,.5),bc.PR*.2,1e-12);
chk('cap budget identity',100*bc.DF+bc.PR*bc.call,98.5,1e-9);
chk('lower protection raises PR',build({...pp,pr:95}).PR>b.PR?1:0,1,0);
chk('higher vol lowers PR',build({...pp,vol:30}).PR<b.PR?1:0,1,0);
chk('breakeven: PR*be = deposit',b.PR*b.be,Math.exp(.05)-1,1e-12);
// ---- Perp
eval(grab('perp.html','const H=','function draw('));
const pq={px:100,g0:2,s0:3.5,N:5,g1:2,up:0,d:2};let y=yields(pq);
chk('YTC at par = coupon',y.ytc,0.055,1e-9);
chk('no call, reset = coupon, at par: y = coupon',y.ync,0.055,1e-9);
chk('deferral lowers yield',y.ydf<y.ytc?1:0,1,0);
chk('deferral cash total unchanged',y.df.reduce((a,b)=>a+b,0),y.call.reduce((a,b)=>a+b,0),1e-9);
y=yields({...pq,px:95});chk('discount price -> YTC above coupon',y.ytc>0.055?1:0,1,0);
{const yy=y.ytc;let v=0;for(let t=1;t<=5;t++)v+=5.5/(1+yy)**t;v+=100/(1+yy)**5;chk('YTC reprices to 95',v,95,1e-6);}
y=yields({...pq,d:4});chk('deferral d=N-1 includes principal at N',y.df[4],5.5*5+100,1e-9);
const wf=waterfall(75);chk('waterfall senior full',wf[1].got,40,0);chk('waterfall sub got 5',wf[2].got,5,1e-12);chk('perp got 0',wf[3].got,0,0);
chk('waterfall sums to A',waterfall(105).reduce((a,o)=>a+o.got,0),105,1e-12);
done();
