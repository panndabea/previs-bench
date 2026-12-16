import { createRecorder, summarize, toCsv } from "./recorder.mjs";
function selfTest(){
 const tests=[];
 function check(name,condition){tests.push({name,pass:!!condition});if(!condition)throw Error(name);}
 const rec=createRecorder("synthetic");
 const f=[100,116,132,2100,2100.5,10200].map(t=>rec.add(t));
 check("origin and missing first interval",f[0].row.elapsed_ms===0&&f[0].row.interval_ms===null);
 check("callback difference",f[1].row.interval_ms===16);
 check("early boundary inclusive",f[3].row.phase==="early");
 check("post-initial fractional timestamp",f[4].row.phase==="post-initial"&&f[4].row.logical_time_ms===2000);
 check("last interval retained despite clamp",f[5].done&&f[5].row.logical_time_ms===10000&&f[5].row.interval_ms===8099.5);
 let rejected=false;try{rec.add(10201)}catch{rejected=true}check("reject post-completion",rejected);
 const bad=createRecorder("bad");bad.add(20);rejected=false;try{bad.add(19)}catch{rejected=true}check("reject decreasing timestamp",rejected&&bad.frames.length===1);
 const a=summarize(rec.frames);check("median and nearest rank p95",a.all.count===5&&a.all.median_ms===16&&a.all.p95_ms===8099.5);
 check("phase counts",a.early.count===3&&a.post_initial.count===2);
 check("empty statistics",summarize([]).all.median_ms===null&&summarize([]).all.count===0);
 check("CSV first missing value and escaping",toCsv([{x:null,y:'a"b'}],["x","y"])==='x,y\n,"a""b"\n');
 const equal=createRecorder("equal");equal.add(0);equal.add(0);check("retain zero interval",summarize(equal.frames).all.min_ms===0);
 return tests;
}
console.log(JSON.stringify(selfTest(),null,2));
