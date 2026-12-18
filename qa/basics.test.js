const {Lib,chk,grab,done}=require('./common');
var N=Lib.N;
// ---- TVM ----
eval(grab('tvm.html','const jm=','function draw'));
// 100,000 at 5% annual compounding for 20y = 265,329.77 ; no monthly saving
let g=grow({P:100000,m:0,r:5,y:20,c:1,inf:0});chk('tvm FV lump annual',g[g.length-1].fv,265329.77,0.01);
// monthly compounding 6% 10y on 1000: 1000*(1.005)^120 = 1819.40
g=grow({P:1000,m:0,r:6,y:10,c:12,inf:0});chk('tvm FV monthly comp',g[g.length-1].fv,1819.3967,1e-3);
// annuity: 1000/month at 6% monthly comp 10y = 1000*((1.005^120-1)/0.005)=163,879.35
g=grow({P:0,m:1000,r:6,y:10,c:12,inf:0});chk('tvm FV annuity',g[g.length-1].fv,163879.35,0.01);
// inflation: real = FV/(1.02^20)
g=grow({P:100000,m:0,r:5,y:20,c:1,inf:2});chk('tvm real value',g[g.length-1].real,265329.77/Math.pow(1.02,20),0.01);
// mortgage: 1,000,000 at 6% 30y monthly payment = 5995.51
chk('tvm loan payment',payment(1e6,.06,30),5995.51,0.01);
chk('tvm zero-rate payment',payment(120000,0,10),1000,1e-9);
// ---- Stock ----
eval(grab('stock.html','const Z=','function draw'));
const sp={mu:8,s:20,y:10};
// median = 100*exp((ln1.08 - .02)*10)
chk('stock median',q(sp,10,0),100*Math.exp((Math.log(1.08)-.02)*10),1e-9);
// MC check of 5th percentile and loss prob
{const r=Lib.gauss(Lib.rng(1)),n=200000,v=[];for(let i=0;i<n;i++)v.push(100*Math.exp((Math.log(1.08)-.02)*10+.2*Math.sqrt(10)*r()));v.sort((a,b)=>a-b);
 chk('stock p5 vs MC',q(sp,10,Z[5]),v[Math.floor(n*.05)],0.6);chk('stock loss prob vs MC',ploss(sp,10),v.filter(x=>x<100).length/n,0.003);
 chk('stock mean = 100*1.08^10 vs MC',v.reduce((a,b)=>a+b,0)/n,100*Math.pow(1.08,10),0.6);}
// ---- Bond ----
eval(grab('bond.html','function bond','const RATINGS'));
chk('bond par when y=c',bond(.05,.05,10,2).price,100,1e-9);
chk('bond 5y 5% annual at 6% = 95.7876',bond(.05,.06,5,1).price,95.7876,1e-4);
// zero coupon duration = maturity
chk('bond zero-coupon Macaulay = n',bond(0,.04,7,1).mac,7,1e-9);
// hand calc: CFs 10,10,110 at 12% -> PV 8.9286+7.9719+78.2958=95.1963, sum t*PV=259.760 -> 2.7287
chk('bond Macaulay 3y 10%@12%',bond(.10,.12,3,1).mac,2.7287,1e-3);
// mod duration vs finite difference
{const b=bond(.04,.05,10,2),h=1e-5,fd=-(bond(.04,.05+h,10,2).price-bond(.04,.05-h,10,2).price)/(2*h)/b.price;chk('bond modD vs FD',b.mod,fd,1e-4);
 const cfd=(bond(.04,.05+h,10,2).price-2*b.price+bond(.04,.05-h,10,2).price)/(h*h)/b.price;chk('bond convexity vs FD',b.conv,cfd,0.05);}
// ---- Fund ----
eval(grab('fund.html','const valA=','function draw'));
const fp={P:500000,y:20,g:7,fa:.3,fb:1.6,front:1,alpha:0};
chk('fund index value',valA(fp,20),500000*Math.pow(1.07*0.997,20),1e-6);
chk('fund breakeven alpha equalises',valB(fp,20,breakeven(fp)),valA(fp,20),1e-6);
// ---- FX ----
eval(grab('fx.html','const S0=','function draw'));
const xp={rt:1.75,ru:4};
chk('fx unhedged = (1+R)(1+d)-1',ret(xp,.1,-.08,0),1.1*0.92-1,1e-12);
chk('fx full hedge, R=0 => F/S-1',ret(xp,0,.13,1),1.0175/1.04-1,1e-12);
chk('fx full hedge independent of fx when R=0',ret(xp,0,-.2,1)-ret(xp,0,.2,1),0,1e-12);
done();
