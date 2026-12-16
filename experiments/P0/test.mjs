import { evaluateAt } from "./evaluator.mjs";
import { oracle } from "./oracle.mjs";

export function runSuite(evaluateAt, oracle) {
  const cases=[], agreements=[];
  const tolerance=1e-6;
  function stepThrough(seek,end) { for(let t=0;t<=end;t+=10) seek(t); }
  const histories={
    H01:(seek,t)=>stepThrough(seek,t),
    H02:(seek,t)=>seek(t),
    H03:(seek,t)=>{stepThrough(seek,10000);seek(t);},
    H04:(seek,t)=>{for(const p of [10000,0,5010,4990,5000,t]) seek(p);}
  };
  for(const expected of oracle) {
    const observations=[];
    for(const [history,execute] of Object.entries(histories)) {
      let state, error=null;
      const seek=t=>{state=evaluateAt(t);};
      try {seek(0);execute(seek,expected.t);} catch(e){error=String(e);}
      const x=state?.x, intensity=state?.intensity;
      const pass=error===null && Number.isFinite(x) && Number.isFinite(intensity) &&
        Math.abs(x-expected.x)<=tolerance && intensity===expected.intensity;
      const result={history,targetMs:expected.t,expectedX:expected.x,observedX:x??null,expectedIntensity:expected.intensity,observedIntensity:intensity??null,pass,error};
      cases.push(result);observations.push(result);
    }
    const xs=observations.map(o=>o.observedX);
    agreements.push({targetMs:expected.t,pass:observations.every(o=>o.error===null && Number.isFinite(o.observedX) && o.observedIntensity===expected.intensity) && Math.max(...xs)-Math.min(...xs)<=tolerance});
  }
  return {cases,agreements,oraclePassed:cases.filter(c=>c.pass).length,historyPassed:agreements.filter(c=>c.pass).length};
}

const result = runSuite(evaluateAt, oracle);
const wrongBoundary = runSuite(t => ({x:t/1000,intensity:t>5000?1:0}),oracle);
const wrongPosition = runSuite(t => ({x:t/1000+0.01,intensity:t>=5000?1:0}),oracle);
console.log(JSON.stringify({result,negativeControls:{wrongBoundary:wrongBoundary.oraclePassed,wrongPosition:wrongPosition.oraclePassed}},null,2));
if(result.oraclePassed!==20 || result.historyPassed!==5 || wrongBoundary.oraclePassed!==16 || wrongPosition.oraclePassed!==0) process.exitCode=1;
