import {createRecorder,summarize,toCsv} from "./recorder.mjs";
import {oracle} from "../oracle.mjs";
import {runSuite} from "../suite.mjs";
const $=id=>document.getElementById(id);
const start=$("start"),stop=$("stop"),status=$("status"),canvas=$("stage");
const downloads=$("downloads");
let model,renderer,THREE,report=null,rec=null,handle=null,running=false,events=[],manifest=null,correctness=null;
function download(name,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function event(kind){
 if(!running)return;
 events.push({kind,performance_now_ms:performance.now(),visibility:document.visibilityState,focused:document.hasFocus()});
}
function finish(outcome,reason=null){
 if(!running)return;
 running=false;if(handle!==null)cancelAnimationFrame(handle);handle=null;
 manifest.ended_at=new Date().toISOString();
 manifest.status=outcome==="completed"&&events.some(e=>e.visibility!=="visible"||!e.focused)?"interrupted":outcome;
 manifest.reason=reason;manifest.visibility_focus_events=events;
 const frames=rec.frames;
 report={manifest,correctness,frames,summary:summarize(frames)};
 status.textContent="Development recording: "+manifest.status+". "+frames.length+" callbacks captured. Reload for another dry run.";
 $("output").textContent=JSON.stringify({manifest,oraclePassed:correctness?.oraclePassed??null,historyPassed:correctness?.historyPassed??null,summary:report.summary},null,2);
 stop.disabled=true;downloads.hidden=false;
}
document.addEventListener("visibilitychange",()=>event("visibilitychange"));
window.addEventListener("blur",()=>event("blur"));
window.addEventListener("focus",()=>event("focus"));
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();if(running)finish("failed","WebGL context lost");else{start.disabled=true;status.textContent="WebGL context lost; reload."; }});
stop.addEventListener("click",()=>finish("interrupted","User cancelled"));
for(const b of downloads.querySelectorAll("button"))b.addEventListener("click",()=>{
 if(!report)return;
 const name=b.dataset.file, id=report.manifest.run_id;
 const frameCols=["run_id","frame_index","callback_timestamp_ms","elapsed_ms","logical_time_ms","interval_ms","phase"];
 const correctnessCols=["run_id","history_id","target_ms","expected_x","observed_x","expected_intensity","observed_intensity","absolute_x_error","oracle_pass","error"];
 const cases=(report.correctness?.cases??[]).map(c=>({run_id:id,history_id:c.history,target_ms:c.targetMs,expected_x:c.expectedX,observed_x:c.observedX,expected_intensity:c.expectedIntensity,observed_intensity:c.observedIntensity,absolute_x_error:Number.isFinite(c.observedX)?Math.abs(c.observedX-c.expectedX):null,oracle_pass:c.pass,error:c.error}));
 if(name==="frames.csv")download(id+"-"+name,toCsv(report.frames,frameCols),"text/csv");
 else if(name==="correctness.csv")download(id+"-"+name,toCsv(cases,correctnessCols),"text/csv");
 else download(id+"-"+name,JSON.stringify(name==="manifest.json"?report.manifest:report,null,2)+"\n","application/json");
});
try{
 THREE=await import("three");
 const scene=await import("../scene.mjs");
 model=scene.createScene();renderer=scene.createRenderer(canvas);
 start.disabled=false;status.textContent="Ready. This is a development dry run only.";
 start.addEventListener("click",()=>{
  start.disabled=true;stop.disabled=false;
  const id=crypto.randomUUID?.()??("dev-"+Date.now());
  rec=createRecorder(id);events=[];correctness=null;
  const gl=renderer.getContext(),buffer=renderer.getDrawingBufferSize(new THREE.Vector2());
  const debug=gl.getExtension("WEBGL_debug_renderer_info");
  manifest={kind:"development-timing-dry-run",contract_version:"0.1",instrumentation_version:"0.1",run_id:id,session_id:$("session").value.trim()||null,source_commit_claimed:$("revision").value.trim()||null,source_commit_verified:false,started_at:new Date().toISOString(),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,browser_user_agent:navigator.userAgent,three_revision:THREE.REVISION,dependency:"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js",dependency_checksum:null,hardware_label:$("machine").value.trim()||null,os_label:$("os").value.trim()||null,gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),driver_version:null,refresh_rate_hz:null,renderer:{type:"WebGLRenderer",pixel_ratio:renderer.getPixelRatio(),drawing_buffer:[buffer.x,buffer.y],context_attributes:gl.getContextAttributes(),shadows:renderer.shadowMap.enabled,tone_mapping:renderer.toneMapping,output_color_space:renderer.outputColorSpace},execution_order:["correctness","reset","continuous playback"],missing_metadata_reason:"Manual fields optional for development; deployed commit, dependency checksum, driver and refresh rate not verified."};
  for(const input of document.querySelectorAll("input"))input.disabled=true;
  running=true;event("start");
  try{
   correctness=runSuite(model.seek,oracle);
   if(correctness.oraclePassed!==20||correctness.historyPassed!==5){finish("failed","Correctness prerequisite failed");return;}
   model.seek(0);
   status.textContent="Recording. Keep the tab visible and focused. Do not interact until it finishes.";
   const tick=timestamp=>{
    if(!running)return;
    try{
     const {row,done}=rec.add(timestamp);
     model.seek(row.logical_time_ms);
     renderer.render(model.scene,model.camera);
     if(renderer.getContext().isContextLost()){finish("failed","WebGL context lost");return;}
     if(done)finish("completed");else handle=requestAnimationFrame(tick);
    }catch(error){finish("failed",String(error));}
   };
   handle=requestAnimationFrame(tick);
  }catch(error){finish("failed",String(error));}
 });
}catch(error){status.textContent="Cannot initialize instrument: "+String(error);}
