const fs=require('fs');
const html=fs.readFileSync(''+require("path").join(__dirname,"..","autocallable.html")+'','utf8');
global.window={};eval(fs.readFileSync(require('path').join(__dirname,'..','assets','lib.js'),'utf8'));const Lib=window.Lib;
const code='const {rng,gauss}=Lib;'+html.slice(html.indexOf('function settle'),html.indexOf('function scenarioPath'));
const D=21;
eval(code);
const N=40000;
function price(p){ // replicates issuer() exactly
  const rn=sim(p,p.r,N,11,0),n=rn.length,d1=(p.r+p.cs)/100;let A=0,B=0,P=0,calls=0,ki=0;
  for(const o of rn){const a=Math.exp(-d1*o.t);A+=100*a;B+=o.cpn*a;if(o.kind==='loss')P+=(100-o.pay)*a;if(o.kind==='call')calls++;if(o.ki)ki++}
  A/=n;B/=n;P/=n;return{A,B,P,FV:A+p.c*B-P,fair:(100-A+P)/B,calls:calls/n,ki:ki/n};
}
const Ncdf=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),q=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-q:q};
const base={T:12,obs:1,c:18,ac:100,ki:65,nc:0,vol:30,mu:6,r:2,cs:1,q:2};
let ok=0,bad=0;const chk=(name,got,exp,tol)=>{const pass=Math.abs(got-exp)<=tol;pass?ok++:bad++;console.log((pass?'PASS':'FAIL'),name,'got',got.toFixed(4),'expected',exp.toFixed(4),'tol',tol)};

// 1) never call, never KI -> pure zero-coupon bond 100*e^-(r+cs)T
let p={...base,ac:1e9,ki:0};let r=price(p);
chk('1 bond only',r.FV,100*Math.exp(-.03*1),1e-9);

// 2) AC very low -> called at first obs (1 month): (100+c/12)*e^-(r+cs)/12
p={...base,ac:0};r=price(p);
chk('2 call at first obs',r.FV,(100+18/12)*Math.exp(-.03/12),1e-9);

// 3) KI=100 (always counts once below start), never call -> P = Black-Scholes put, K=100, discount at r+cs
p={...base,ac:1e9,ki:100};r=price(p);
{const T=1,s=.3,F=100*Math.exp((.02-.02)*T),d1=(Math.log(F/100)+s*s/2*T)/(s*Math.sqrt(T)),d2=d1-s*Math.sqrt(T);
 const put=Math.exp(-.03*T)*(100*Ncdf(-d2)-F*Ncdf(-d1));
 chk('3 DI put with KI=100 equals vanilla put (MC)',r.P,put,0.25);}

// 4) DI put vs closed form (Reiner-Rubinstein, continuous barrier, H<K): compare monitoring-adjusted barrier (BGK shift H*e^{-0.5826 s sqrt(dt)})
p={...base,ac:1e9,ki:65};r=price(p);
{const T=1,s=.3,rr=.02,q=.02,S=100,K=100;
 const di=H=>{const lam=(rr-q+s*s/2)/(s*s),y=Math.log(H*H/(S*K))/(s*Math.sqrt(T))+lam*s*Math.sqrt(T),x1=Math.log(S/H)/(s*Math.sqrt(T))+lam*s*Math.sqrt(T),y1=Math.log(H/S)/(s*Math.sqrt(T))+lam*s*Math.sqrt(T);
  // down-and-in put, H<K (Hull)
  return -S*Math.exp(-q*T)*Ncdf(-x1)+K*Math.exp(-rr*T)*Ncdf(-x1+s*Math.sqrt(T))+S*Math.exp(-q*T)*Math.pow(H/S,2*lam)*(Ncdf(y)-Ncdf(y1))-K*Math.exp(-rr*T)*Math.pow(H/S,2*lam-2)*(Ncdf(y-s*Math.sqrt(T))-Ncdf(y1-s*Math.sqrt(T)))};
 // page discounts at r+cs, closed form at r -> rescale
 const Hadj=65*Math.exp(-.5826*s*Math.sqrt(1/252));
 chk('4 DI put KI 65 vs closed form (daily-monitoring adj.)',r.P,di(Hadj)*Math.exp(-.01*T),0.12);}

// 5) linearity: FV at fair coupon == 100
p={...base};r=price(p);const p2={...p,c:r.fair};const r2=price(p2);
chk('5 FV at fair coupon = 100',r2.FV,100,1e-6);

// 6) payoff rule spot checks via settle()
const pp={...base};
chk('6a call pays 100+c*t',settle(pp,105,63,false).pay,100+18*0.25,1e-9);
chk('6b mid-life below AC continues',settle(pp,95,63,true)===null?1:0,1,0);
chk('6c maturity KI hit, S<100 -> S',settle(pp,70,252,true).pay,70,1e-9);
chk('6d maturity KI hit, 100<=S<AC -> par',settle({...pp,ac:105},101,252,true).pay,100,1e-9);
chk('6e maturity no KI, S<100 -> par',settle(pp,80,252,false).pay,100,1e-9);

// 7) real-world drift: martingale check of simulated S_T mean = 100*e^{(mu-q)T}
{const g=sim({...base,ac:1e9,ki:0,T:12},6,N,3,0);/* no S kept beyond res.S at maturity */
 const m=g.reduce((a,o)=>a+o.S,0)/N;chk('7 E[S_T] under mu=6%,q=2%',m,100*Math.exp(.04),0.4);}

// 8) monotonicity: higher vol -> higher fair coupon; lower KI -> lower fair coupon
const f=o=>price({...base,...o}).fair;
const v20=f({vol:20}),v40=f({vol:40}),k55=f({ki:55}),k75=f({ki:75});
console.log('fair coupon vol20',v20.toFixed(2),'vol40',v40.toFixed(2),'KI55',k55.toFixed(2),'KI75',k75.toFixed(2));
chk('8a vol up -> fair coupon up',v40>v20?1:0,1,0);chk('8b KI down -> fair coupon down',k55<k75?1:0,1,0);

// 9) quarterly obs with first non-call: realistic product fair coupon
console.log('fair coupon base monthly',price(base).fair.toFixed(2),'quarterly',price({...base,obs:3}).fair.toFixed(2),'vol 20 quarterly',price({...base,obs:3,vol:20}).fair.toFixed(2));
// 10) non-call period: with AC=0 and nc=3, call happens exactly at month 3
{const r=price({...base,ac:0,nc:3});chk('10 non-call 3m -> call at month 3',r.FV,(100+18*0.25)*Math.exp(-.03*0.25),1e-9);}
console.log('fair coupon nc3 monthly vol30',price({...base,nc:3}).fair.toFixed(2),'nc3 vol25',price({...base,nc:3,vol:25}).fair.toFixed(2));
console.log(`\n${ok} passed, ${bad} failed`);
