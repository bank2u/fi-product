const {Lib,chk,grab,done}=require('./common');
const {bs,N}=Lib;
// 1) textbook values (Hull): S=100,K=100,T=1,r=5%,v=20% -> call 10.4506, put 5.5735
chk('1a BS call textbook',bs('call',100,100,1,.05,0,.2).price,10.4506,1e-3);
chk('1b BS put textbook',bs('put',100,100,1,.05,0,.2).price,5.5735,1e-3);
// Hull ex 15.6: S=42,K=40,T=.5,r=10%,v=20% -> call 4.76, put 0.81
chk('1c Hull 42/40 call',bs('call',42,40,.5,.1,0,.2).price,4.7594,1e-3);
chk('1d Hull 42/40 put',bs('put',42,40,.5,.1,0,.2).price,0.8086,1e-3);
// 2) N() accuracy
chk('2 N(1.96)',N(1.96),0.9750021,1e-6);
// 3) put-call parity across many points
let worst=0;for(const S of[60,90,100,120,140])for(const K of[70,100,130])for(const T of[.05,.5,1])for(const v of[.1,.3,.6]){
  const r=.03,c=bs('call',S,K,T,r,0,v).price,p=bs('put',S,K,T,r,0,v).price;worst=Math.max(worst,Math.abs(c-p-(S-K*Math.exp(-r*T))));}
chk('3 put-call parity max error',worst,0,1e-5);
// 4) Greeks vs finite differences
const g=bs('call',105,100,.4,.03,0,.25),h=1e-3,f=(S,T,v)=>bs('call',S,100,T,.03,0,v).price;
chk('4a delta FD',g.delta,(f(105+h,.4,.25)-f(105-h,.4,.25))/(2*h),1e-5);
chk('4b gamma FD',g.gamma,(f(105+h,.4,.25)-2*f(105,.4,.25)+f(105-h,.4,.25))/(h*h),1e-3);
chk('4c vega FD (per 1pt)',g.vega,(f(105,.4,.2501)-f(105,.4,.2499))/0.02,1e-5);
chk('4d theta FD (per day)',g.theta,(f(105,.4-1/365,.25)-f(105,.4,.25)),1e-4);
const gp=bs('put',95,100,.4,.03,0,.25);chk('4e put delta FD',gp.delta,(bs('put',95+h,100,.4,.03,0,.25).price-bs('put',95-h,100,.4,.03,0,.25).price)/(2*h),1e-5);
// 5) expiry: price = intrinsic
chk('5 T=0 call intrinsic',bs('call',110,100,0,.03,0,.25).price,10,0);
// 6) page position logic
eval(grab('option.html','function position','function draw'));
const base={pos:'lc',S:100,K:100,d:90,v:25,r:2};
const o=position(base);chk('6a long call breakeven = K+prem*e^rT',o.be,100+o.prem*Math.exp(.02*90/365),1e-9);
chk('6b P&L at breakeven = 0',o.atExp(o.be),0,1e-9);
chk('6c short put = -long put',position({...base,pos:'sp'}).atExp(80),-position({...base,pos:'lp'}).atExp(80),1e-12);
chk('6d today P&L at spot = 0',o.today(100),0,1e-12);
// 7) delta hedge: E[hedged P&L] ~ (BS(iv)-BS(rv))*e^rT, SD small vs unhedged
const {rng,gauss}=Lib;eval(grab('option.html','function hedgeSim','function hedge()'));
const P={...base,K:100,d:90,v:25,r:2},T=90/365,mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
for(const rv of[25,15,40]){const {out}=hedgeSim(P,rv,4000,9);const H=out.map(x=>x.h),U=out.map(x=>x.u);
  const exp=(bs('call',100,100,T,.02,0,.25).price-bs('call',100,100,T,.02,0,rv/100).price)*Math.exp(.02*T);
  chk(`7 hedged mean, realized ${rv}%`,mean(H),exp,0.12);
  const sd=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2)));
  chk(`7 hedged SD << unhedged SD (${rv}%)`,sd(H)<sd(U)/3?1:0,1,0);}
done();
