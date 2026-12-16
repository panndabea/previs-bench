import {readFileSync} from "node:fs";
import {validateReport} from "./validator.mjs";
import {oracle} from "../oracle.mjs";
try { if(process.argv.length!==3)throw Error("Usage: node experiments/P0/timing/validate.mjs report.json"); const result=validateReport(JSON.parse(readFileSync(process.argv[2],"utf8")),oracle); console.log(JSON.stringify(result,null,2)); if(!result.valid)process.exitCode=1; } catch(e){console.error(String(e));process.exitCode=1;}
