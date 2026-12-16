export function createRecorder(runId){
  const frames=[];
  let origin=null,previous=null,done=false;
  return {frames,add(timestamp){
    if(done)throw new Error("Recording already complete");
    if(!Number.isFinite(timestamp)||timestamp<0||(previous!==null&&timestamp<previous))throw new Error("Invalid callback timestamp");
    if(origin===null)origin=timestamp;
    const elapsed=timestamp-origin, logical=Math.min(10000,Math.floor(elapsed));
    const row={run_id:runId,frame_index:frames.length,callback_timestamp_ms:timestamp,elapsed_ms:elapsed,logical_time_ms:logical,interval_ms:previous===null?null:timestamp-previous,phase:elapsed<=2000?"early":"post-initial"};
    frames.push(row);previous=timestamp;done=logical===10000;
    return {row,done};
  }};
}

export function summarize(frames){
  function stats(rows){
    const a=rows.map(r=>r.interval_ms).filter(v=>v!==null).sort((a,b)=>a-b),n=a.length;
    return n?{count:n,median_ms:n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2,p95_ms:a[Math.ceil(.95*n)-1],min_ms:a[0],max_ms:a[n-1]}:{count:0,median_ms:null,p95_ms:null,min_ms:null,max_ms:null};
  }
  return {all:stats(frames),early:stats(frames.filter(r=>r.phase==="early")),post_initial:stats(frames.filter(r=>r.phase==="post-initial"))};
}

export function toCsv(rows,columns){
  const quote=v=>v===null||v===undefined?"":'"'+String(v).replace(/"/g,'""')+'"';
  return [columns.join(","),...rows.map(r=>columns.map(k=>quote(r[k])).join(","))].join("\n")+"\n";
}
