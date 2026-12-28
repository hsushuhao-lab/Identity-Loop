// Runs a list of checks, one command to a line on standard input, several at a time, and says which failed
// and what they printed. The deployment waits for all of them; none is left out when one fails.
//   node scripts/run-checks.mjs [how many at once] < list
// CHECK_PART=2/3: only every third line, beginning with the second, for a machine that shares the list with two others.
// The list has its longest checks first and side by side, so each machine gets its share of them.
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
const [part,parts]=(process.env.CHECK_PART||'1/1').split('/').map(Number);if(!(part>=1&&part<=parts)){console.error('CHECK_PART is not a part: '+process.env.CHECK_PART);process.exit(1);}
const commands=readFileSync(0,'utf8').split('\n').map(line=>line.trim()).filter(line=>line&&!line.startsWith('#')).filter((_,i)=>i%parts===part-1),workers=Math.max(1,Number(process.argv[2])||Math.min(4,availableParallelism()));
if(!commands.length){console.error('no checks to run');process.exit(1);}
const failed=[],began=Date.now();let next=0,done=0;
const run=command=>new Promise(finish=>{
  const from=Date.now(),child=spawn(command,{shell:true,stdio:['ignore','pipe','pipe']}),out=[];child.stdout.on('data',d=>out.push(d));child.stderr.on('data',d=>out.push(d));
  child.on('close',(code,signal)=>{done++;const seconds=((Date.now()-from)/1000).toFixed(0)+'s';if(code){failed.push(command);console.log(`::group::FAIL ${command} (${signal||code}, ${seconds})\n${Buffer.concat(out).toString().slice(-12000)}\n::endgroup::`);}else console.log(`ok ${String(done).padStart(3)}/${commands.length} ${seconds.padStart(5)} ${command}`);finish();});
});
await Promise.all(Array.from({length:workers},async()=>{while(next<commands.length)await run(commands[next++]);}));
console.log(`${commands.length-failed.length} of ${commands.length} checks passed in ${((Date.now()-began)/1000).toFixed(0)}s`);
if(failed.length){console.error('FAILED:\n'+failed.join('\n'));process.exit(1);}
