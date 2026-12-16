import {validateReport} from "./validator.mjs";
import {oracle} from "../oracle.mjs";
function selfTest(oracle){
 const make=()=>{
  const times=[100,1100,2100,2101,10101];
  return {manifest:{kind:"development-timing-dry-run",contract_version:"0.1",instrumentation_version:"0.1",run_id:"synthetic",status:"completed",three_revision:"180",renderer:{type:"WebGLRenderer",pixel_ratio:1,drawing_buffer:[960,540],shadows:false},visibility_focus_events:[{kind:"start",performance_now_ms:90,visibility:"visible",focused:true}]},
  frames:times.map((t,i)=>({run_id:"synthetic",frame_index:i,callback_timestamp_ms:t,elapsed_ms:[0,1000,2000,2001,10001][i],logical_time_ms:[0,1000,2000,2001,10000][i],interval_ms:[null,1000,1000,1,8000][i],phase:i<=2?"early":"post-initial"})),
  correctness:{cases:oracle.flatMap(o=>["H01","H02","H03","H04"].map(history=>({history,targetMs:o.t,expectedX:o.x,observedX:o.x,expectedIntensity:o.intensity,observedIntensity:o.intensity,pass:true,error:null}))),agreements:oracle.map(o=>({targetMs:o.t,pass:true})),oraclePassed:20,historyPassed:5},
  summary:{all:{count:4,median_ms:1000,p95_ms:8000,min_ms:1,max_ms:8000},early:{count:2,median_ms:1000,p95_ms:1000,min_ms:1000,max_ms:1000},post_initial:{count:2,median_ms:4000.5,p95_ms:8000,min_ms:1,max_ms:8000}}};
 };
 const checks=[];
 const run=(name,mutate,predicate)=>{const r=make();mutate(r);const v=validateReport(r,oracle);if(!predicate(v))throw Error(name+" "+JSON.stringify(v));checks.push(name);};
 const invalid=v=>!v.valid&&!v.completedDevelopmentRun;
 run("valid synthetic report",()=>{},v=>v.valid&&v.completedDevelopmentRun);
 run("changed interval",r=>r.frames[1].interval_ms=999,invalid);
 run("wrong summary",r=>r.summary.all.p95_ms=1000,invalid);
 run("missing terminal frame",r=>r.frames.pop(),invalid);
 run("wrong phase",r=>r.frames[3].phase="early",invalid);
 run("duplicate frame index",r=>r.frames[2].frame_index=1,invalid);
 run("false correctness verdict",r=>r.correctness.cases[0].observedX=1,invalid);
 run("duplicate correctness case",r=>r.correctness.cases[1]={...r.correctness.cases[0]},invalid);
 run("focus interruption mislabeled complete",r=>r.manifest.visibility_focus_events.push({kind:"blur",performance_now_ms:1000,visibility:"visible",focused:false}),invalid);
 run("wrong renderer buffer",r=>r.manifest.renderer.drawing_buffer=[480,270],invalid);
 run("record after terminal",r=>r.frames.push({...r.frames[4],frame_index:5}),invalid);
 run("valid interrupted classification",r=>r.manifest.status="interrupted",v=>v.valid&&!v.completedDevelopmentRun);
 run("valid partial interrupted report",r=>{r.manifest.status="interrupted";r.frames.splice(3);r.summary={all:{...r.summary.early},early:{...r.summary.early},post_initial:{count:0,median_ms:null,p95_ms:null,min_ms:null,max_ms:null}}},v=>v.valid&&!v.completedDevelopmentRun);
 run("wrong target oracle",r=>r.correctness.cases[8].expectedIntensity=0,invalid);
 return checks;
}
console.log(JSON.stringify({passed:selfTest(oracle)},null,2));
