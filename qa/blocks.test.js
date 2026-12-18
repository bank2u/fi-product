const {Lib,chk,grab,done}=require('./common');
// ---- Forward ----
eval(grab('forward.html','function fwd','function draw'));
let o=fwd({S:100,m:6,r:2.5,q:3,dev:0});chk('fwd fair price S*e^((r-q)T)',o.F0,100*Math.exp(-0.005*0.5),1e-12);
o=fwd({S:100,m:12,r:5,q:0,dev:2});chk('fwd arbitrage profit = F-F*',o.profit,o.F-o.F0,1e-12);
// replicate cash-and-carry numerically: borrow S e^{-qT}, buy e^{-qT} units; units grow at q to 1; loan grows at r
{const p={S:100,m:9,r:3,q:1.5,dev:1.2},T=.75,x=fwd(p);const loan=p.S*Math.exp(-.015*T)*Math.exp(.03*T),units=Math.exp(-.015*T)*Math.exp(.015*T);
 chk('fwd carry replication units=1',units,1,1e-12);chk('fwd carry profit F - loan',x.F-loan,x.profit,1e-9);}
// ---- Swap ----
eval(grab('swap.html','const NOT=','function draw'));
let f=flows({k:2.5,n:5,f0:1.75,sl:0.3});chk('swap year1 net = 100*(1.75-2.5)%',f[0].net,-0.75,1e-12);chk('swap year5 float',f[4].f,2.95,1e-12);
chk('swap floating floored at 0',flows({k:1,n:5,f0:0.5,sl:-1})[4].f,0,0);
const c=ca({af:3,as:.2,bf:4.5,bs:.8,fee:.1});chk('CA total gain',c.gain,0.9,1e-12);chk('CA each saves',c.each,0.4,1e-12);
// conservation: what A and B pay after the swap = their actual loans (A fixed 3, B spread .8) + the bank's fee
chk('CA conservation',c.aAfter+c.bAfter,3+.8+.1,1e-12);
done();
