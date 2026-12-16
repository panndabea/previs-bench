import { evaluateAt } from "../experiments/P0/evaluator.mjs";
import { oracle } from "../experiments/P0/oracle.mjs";
const $=id=>document.getElementById(id);
const slider=$("time"), play=$("play");
let animation=null, mode="correct";
function stop(){if(animation!==null)cancelAnimationFrame(animation);animation=null;play.textContent="Play from start";}
function update(){
 const t=Number(slider.value), state=evaluateAt(t), expected=oracle.find(row=>row.t===t);
 if(mode==="boundary")state.intensity=t>5000?1:0;
 if(mode==="position")state.x+=0.01;
 $("clock").textContent=(t/1000).toFixed(2)+" s";
 slider.setAttribute("aria-valuetext",(t/1000).toFixed(2)+" seconds");
 $("cube").setAttribute("transform","translate("+(60+state.x*44)+" 145)");
 $("beam").setAttribute("opacity",state.intensity?".36":"0");
 $("shade").setAttribute("fill",state.intensity?"#dabb71":"#a6aaa6");
 $("lamp-label").textContent=state.intensity?"LIGHT ON":"LIGHT OFF";
 $("actual-x").textContent=state.x.toFixed(3);
 $("actual-light").textContent=String(state.intensity);
 $("expected-x").textContent=expected?expected.x.toFixed(3):"—";
 $("expected-light").textContent=expected?String(expected.intensity):"—";
 const verdict=$("verdict");verdict.className="verdict";
 const message=expected?Math.abs(state.x-expected.x)<=1e-6&&state.intensity===expected.intensity?"PASS — matches independent fixture":"FAIL — differs from independent fixture":"Illustrative state — no oracle value at this timestamp";
 if(expected)verdict.classList.add(message.startsWith("PASS")?"pass":"fail");
 if(verdict.textContent!==message)verdict.textContent=message;
}
slider.addEventListener("input",()=>{stop();update();});
document.querySelectorAll("[data-time]").forEach(b=>b.addEventListener("click",()=>{stop();slider.value=b.dataset.time;update();}));
document.querySelectorAll("[name=mode]").forEach(r=>r.addEventListener("change",()=>{mode=r.value;update();}));
play.addEventListener("click",()=>{
 if(animation!==null){stop();return;}
 let start=null;slider.value=0;update();play.textContent="Pause";
 function tick(now){if(start===null)start=now;slider.value=Math.min(10000,Math.floor((now-start)/10)*10);update();if(Number(slider.value)>=10000)stop();else animation=requestAnimationFrame(tick);}
 animation=requestAnimationFrame(tick);
});
update();
