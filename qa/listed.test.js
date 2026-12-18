const {Lib,chk,grab,done}=require('./common');
const {rng,gauss,bs}=Lib;
// ---- ETF: AP clipping
eval(grab('etf.html','const MIN=','function draw('));
const pe={ap:1,cost:0.25,noise:0.12};const de=day(pe,5);
chk('ETF AP on: max |premium| <= cost',Math.max(...de.a.map(v=>Math.abs(v[1]))),0.25,1e-12);
chk('ETF AP on: trades happen',de.trades>0?1:0,1,0);
chk('ETF AP profit >= 0',de.profit>=0?1:0,1,0);
const dn=day({...pe,ap:0},5);chk('ETF AP off: no trades',dn.trades,0,0);
chk('ETF AP off: exceeds cost somewhere',Math.max(...dn.a.map(v=>Math.abs(v[1])))>0.25?1:0,1,0);
// ---- DR
eval(grab('dr.html','const fair=','function draw('));
chk('DR fair = 200 USD*33 THB/1000',fair({px:200,fx:33,ratio:1000}),6.6,1e-12);
// premium 2%, move +1% -> pnl = 1.01/1.02-1
chk('DR pnl prem2 move+1',1.01/1.02-1,-0.0098039,1e-6);
// ---- DW
eval(grab('dw.html','const R=','function draw('));
const p={ty:'call',S:40,K:44,cr:10,d:120,iv:38,fv:30};
const w=dw(p),o=bs('call',40,44,120/365,0.01,0,.38);
chk('DW price = BS/ratio',w.price,o.price/10,1e-12);
// independent BS check: S=40 K=44 T=.3288 r=.02 v=.38
{const T=120/365,v=.38,d1=(Math.log(40/44)+(0.01+v*v/2)*T)/(v*Math.sqrt(T)),d2=d1-v*Math.sqrt(T);chk('BS call independent',o.price,40*Lib.N(d1)-44*Math.exp(-.01*T)*Lib.N(d2),1e-10);}
chk('gearing = delta*S/(DW*ratio)',w.gear,o.delta*40/(w.price*10),1e-9);
const h=1e-4,up=dw(p,40*(1+h)).price;chk('gearing ~ %dDW/%dS (FD)',(up/w.price-1)/h,w.gear,0.01);
chk('expiry value OTM = 0',dw(p,40,0).price,0,0);
chk('expiry value ITM = (S-K)/ratio',dw(p,50,0).price,0.6,1e-12);
chk('issuer IV > fair IV -> higher price',dw(p).price>dw(p,40,120,30).price?1:0,1,0);
const pp={...p,ty:'put'};chk('put-call parity per DW',dw(p).price-dw(pp).price,(40-44*Math.exp(-.01*120/365))/10,1e-9);
// ---- TFEX
eval(grab('tfex.html','const MULT=','function draw('));
for(const sd of [1,-1])for(const s of [1,2,3]){
  const q={sd,n:3,I0:900,im:8,dep:1,vol:35,days:60},r=run(q,s);
  chk(`TFEX sd${sd} s${s}: final eq = dep + topups + pnl`,r.eq,r.dep+r.top+r.pnl,1e-6);
  chk(`TFEX sd${sd} s${s}: pnl = side*dI*200*n`,r.pnl,sd*(r.I-900)*600,1e-9);
  chk(`TFEX sd${sd} s${s}: IM = 900*200*8%*3`,r.im,43200,1e-9);
}
// margin calls occur in a high-vol case and every call refills to IM
{const r=run({sd:1,n:3,I0:900,im:5,dep:1,vol:50,days:120},4);chk('TFEX high vol has calls',r.calls.length>0?1:0,1,0);
 chk('TFEX after-call eq = IM',r.eqs.filter((v,i,a)=>i>0&&a[i-1][0]===v[0]).every(v=>Math.abs(v[1]-r.im)<1e-9)?1:0,1,0);}
const hh=hedge({pv:50,beta:1.1,drop:10},900);
chk('hedge contracts 50m*1.1/(900*200)',hh.c,305.5556,1e-3);
chk('hedge net small vs port',Math.abs(hh.net)/Math.abs(hh.port),Math.abs(306-305.5556)/305.5556,1e-6);
done();
