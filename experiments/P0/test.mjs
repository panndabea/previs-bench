import { evaluateAt } from "./evaluator.mjs";
import { oracle } from "./oracle.mjs";
import { runSuite } from "./suite.mjs";
export { runSuite } from "./suite.mjs";

const result = runSuite(evaluateAt, oracle);
const wrongBoundary = runSuite(t => ({x:t/1000,intensity:t>5000?1:0}),oracle);
const wrongPosition = runSuite(t => ({x:t/1000+0.01,intensity:t>=5000?1:0}),oracle);
console.log(JSON.stringify({result,negativeControls:{wrongBoundary:wrongBoundary.oraclePassed,wrongPosition:wrongPosition.oraclePassed}},null,2));
if(result.oraclePassed!==20 || result.historyPassed!==5 || wrongBoundary.oraclePassed!==16 || wrongPosition.oraclePassed!==0) process.exitCode=1;
