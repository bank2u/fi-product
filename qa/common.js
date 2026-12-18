const fs=require('fs'),path=require('path');
global.window={};eval(fs.readFileSync(path.join(__dirname,'..','assets','lib.js'),'utf8'));
const Lib=window.Lib;let ok=0,bad=0;
function chk(name,got,exp,tol){const pass=Math.abs(got-exp)<=tol;pass?ok++:bad++;console.log(pass?'PASS':'FAIL',name,'got',(+got).toFixed(4),'expected',(+exp).toFixed(4),'tol',tol);}
// pull a function's source out of a page so tests run the exact shipped code
function grab(file,startMarker,endMarker){const h=fs.readFileSync(path.join(__dirname,'..',file),'utf8');const i=h.indexOf(startMarker),j=h.indexOf(endMarker,i);if(i<0||j<0)throw new Error('marker not found '+startMarker);return h.slice(i,j).replace(/(^|\n)(\s*)const /g,'$1$2var ');}
function done(){console.log(`\n${ok} passed, ${bad} failed`);process.exitCode=bad?1:0;}
module.exports={Lib,chk,grab,done};
