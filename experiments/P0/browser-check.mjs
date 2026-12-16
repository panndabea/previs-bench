import { oracle } from "./oracle.mjs";
import { runSuite } from "./suite.mjs";

const status = document.getElementById("status");
const result = document.getElementById("result");
const run = document.getElementById("run");
const slider = document.getElementById("time");
const current = document.getElementById("current");
const canvas = document.getElementById("stage");
try {
  const {createScene,createRenderer} = await import("./scene.mjs");
  const model = createScene();
  let renderer = null;
  let renderError = null;
  try {renderer = createRenderer(canvas);}
  catch(error) {renderError = String(error);canvas.hidden=true;}
  function show(t) {
    const observed=model.seek(t);
    if(renderer)renderer.render(model.scene,model.camera);
    current.textContent=JSON.stringify({targetMs:t,...observed});
  }
  show(0);
  status.textContent=renderer
    ? "Three.js r180 initialized. Ready for a development check."
    : "Three.js scene initialized; WebGL renderer unavailable: "+renderError+" . State-only checks remain available.";
  slider.disabled=false;
  run.disabled=false;
  slider.addEventListener("input",()=>show(Number(slider.value)));
  run.addEventListener("click",()=>{
    run.disabled=true;
    try {
      const report=runSuite(model.seek,oracle);
      result.textContent=JSON.stringify({kind:"development-dry-run",threeRevision:"180",rendererAvailable:!!renderer,renderError,...report},null,2);
      status.textContent=report.oraclePassed+" / 20 oracle cases; "+report.historyPassed+" / 5 history checks passed. Not a pilot measurement.";
      slider.value=0;show(0);
    } catch(error) {
      status.textContent="Development check interrupted: "+String(error);
    } finally {run.disabled=false;}
  });
} catch(error) {
  status.textContent="Cannot initialize Three.js: "+String(error)+". Check connectivity and browser support; no results collected.";
}
