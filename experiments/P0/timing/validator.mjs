export function validateReport(report, oracle){
 const errors=[],warnings=[];
 const check=(ok,message)=>{if(!ok)errors.push(message);};
 const object=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const finite=x=>typeof x==="number"&&Number.isFinite(x);
 if(!object(report))return {valid:false,completedDevelopmentRun:false,errors:["Report must be an object"],warnings,recomputed:null};
 const m=report.manifest, f=report.frames, c=report.correctness;
 if(!object(m)||!Array.isArray(f)){return {valid:false,completedDevelopmentRun:false,errors:["Manifest object and frames array required"],warnings,recomputed:null};}
 check(m.kind==="development-timing-dry-run","Unexpected report kind");
 check(m.contract_version==="0.1"&&m.instrumentation_version==="0.1","Unsupported report version");
 check(typeof m.run_id==="string"&&m.run_id.length>0,"Missing run ID");
 check(["completed","interrupted","failed"].includes(m.status),"Invalid run status");
 check(m.three_revision==="180","Unexpected Three.js revision");
 check(m.renderer?.type==="WebGLRenderer"&&m.renderer?.pixel_ratio===1&&Array.isArray(m.renderer?.drawing_buffer)&&m.renderer.drawing_buffer.length===2&&m.renderer.drawing_buffer[0]===960&&m.renderer.drawing_buffer[1]===540,"Renderer configuration mismatch");
 check(m.renderer?.shadows===false,"Shadows must be disabled");
 const events=m.visibility_focus_events;
 check(Array.isArray(events)&&events.length>0,"Missing visibility/focus log");
 let eventOK=Array.isArray(events)&&events.length>0;
 if(eventOK){
  check(events[0]?.kind==="start","First visibility event must be start");
  let prev=-Infinity;
  for(const [i,e] of events.entries()){
   const ok=object(e)&&finite(e.performance_now_ms)&&e.performance_now_ms>=prev&&typeof e.focused==="boolean"&&typeof e.visibility==="string"&&["start","visibilitychange","blur","focus"].includes(e.kind);
   check(ok,"Invalid visibility event "+i); if(!ok){eventOK=false;continue;}prev=e.performance_now_ms;
  }
  if(m.status==="completed")check(events.every(e=>e?.focused===true&&e?.visibility==="visible"),"Completed run has recorded focus/visibility interruption");
 }
 for(const k of ["hardware_label","os_label","session_id","source_commit_claimed","dependency_checksum","driver_version","refresh_rate_hz"])if(m[k]===null||m[k]===undefined||m[k]==="")warnings.push("Missing metadata: "+k);
 if(m.source_commit_verified!==true)warnings.push("Source revision not verified");
 warnings.push("Internal consistency only; provenance, browser execution and dependency integrity are not authenticated.");
 if(m.status!=="completed")warnings.push("Non-completed development run: preserve separately.");
 const phases={all:[],early:[],post_initial:[]};
 let origin=null,previous=null,frameOK=true,terminal=false;
 for(let i=0;i<f.length;i++){
  const r=f[i]; const prefix="Frame "+i+": ";
  if(!object(r)||!finite(r.callback_timestamp_ms)||r.callback_timestamp_ms<0){check(false,prefix+"invalid timestamp or row");frameOK=false;continue;}
  const t=r.callback_timestamp_ms;
  if(origin===null)origin=t;
  const elapsed=t-origin,interval=previous===null?null:t-previous;
  const logical=Math.min(10000,Math.floor(elapsed)),early=elapsed<=2000;
  check(!terminal,prefix+"callback after terminal target");
  check(r.run_id===m.run_id,prefix+"run ID mismatch");
  check(r.frame_index===i,prefix+"index mismatch");
  if(interval!==null&&interval<0){check(false,prefix+"decreasing timestamps");frameOK=false;}
  check(r.elapsed_ms===elapsed,prefix+"elapsed time mismatch");
  check(r.interval_ms===interval,prefix+"interval mismatch");
  check(r.logical_time_ms===logical,prefix+"logical time mismatch");
  check(r.phase===(early?"early":"post-initial"),prefix+"phase mismatch");
  if(interval!==null){phases.all.push(interval);phases[early?"early":"post_initial"].push(interval);}
  terminal=logical===10000;previous=t;
 }
 if(m.status==="completed")check(f.length>=2&&terminal,"Completed run must reach 10000 ms");
 const stats=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return {count:n,median_ms:n?(s[Math.floor((n-1)/2)]+s[Math.floor(n/2)])/2:null,p95_ms:n?s[Math.ceil(n*95/100)-1]:null,min_ms:n?s[0]:null,max_ms:n?s[n-1]:null};};
 const recomputed=frameOK?Object.fromEntries(Object.entries(phases).map(([k,a])=>[k,stats(a)])):null;
 if(recomputed)for(const [phase,s] of Object.entries(recomputed))for(const [k,v] of Object.entries(s))check(report.summary?.[phase]?.[k]===v,"Summary mismatch: "+phase+"."+k);
 let correctnessPassed=false;
 if(c===null&&m.status!=="completed"&&f.length===0)warnings.push("No correctness report available for this failed/interrupted run.");
 else if(!object(c)||!Array.isArray(c.cases)||!Array.isArray(c.agreements))check(false,"Missing correctness report");
 else {
  const histories=["H01","H02","H03","H04"];
  const expectedMap=new Map(oracle.map(o=>[o.t,o]));
  const seen=new Set(), byTarget=new Map();let nPass=0,nAgree=0;
  for(const row of c.cases){
   if(!object(row)){check(false,"Invalid correctness case");continue;}
   const o=expectedMap.get(row.targetMs),key=row.targetMs+"/"+row.history;
   if(!o||!histories.includes(row.history)||seen.has(key)){check(false,"Unexpected or duplicate correctness case: "+key);continue;}
   seen.add(key);
   check(row.expectedX===o.x&&row.expectedIntensity===o.intensity,"Oracle fixture mismatch: "+key);
   check(row.error===null||typeof row.error==="string","Invalid case error field: "+key);
   const pass=row.error===null&&finite(row.observedX)&&finite(row.observedIntensity)&&Math.abs(row.observedX-o.x)<=1e-6&&row.observedIntensity===o.intensity;
   check(row.pass===pass,"Incorrect case verdict: "+key);if(pass)nPass++;
   if(!byTarget.has(o.t))byTarget.set(o.t,[]);byTarget.get(o.t).push(row);
  }
  check(seen.size===oracle.length*histories.length&&c.cases.length===seen.size,"Incorrect case coverage");
  const agreeSeen=new Set();
  for(const a of c.agreements){
   if(!object(a)||!expectedMap.has(a.targetMs)||agreeSeen.has(a.targetMs)){check(false,"Unexpected or duplicate history agreement");continue;}
   agreeSeen.add(a.targetMs);
   const rows=byTarget.get(a.targetMs)??[],o=expectedMap.get(a.targetMs),xs=rows.map(r=>r.observedX);
   const pass=rows.length===4&&rows.every(r=>r.error===null&&finite(r.observedX)&&r.observedIntensity===o.intensity)&&Math.max(...xs)-Math.min(...xs)<=1e-6;
   check(a.pass===pass,"Incorrect history agreement: "+a.targetMs);if(pass)nAgree++;
  }
  check(agreeSeen.size===oracle.length,"Missing history agreement");
  check(c.oraclePassed===nPass&&c.historyPassed===nAgree,"Correctness totals mismatch");
  correctnessPassed=nPass===20&&nAgree===5;
 }
 if(m.status==="completed"||f.length>0)check(correctnessPassed,"Playback requires successful correctness checks");
 return {valid:errors.length===0,completedDevelopmentRun:errors.length===0&&m.status==="completed"&&correctnessPassed&&eventOK,errors,warnings,recomputed};
}
