// The checks before a release run on several machines (run-checks.mjs, CHECK_PART). Together they run every line of the list once,
// each machine has its share of the long ones, one failure is a failure, and nothing is published without all of them.
// node scripts/test-check-parts.mjs
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const flow=readFileSync(new URL('../../.github/workflows/deploy-pages.yml',import.meta.url),'utf8'),list=flow.split("run-checks.mjs <<'CHECKS'\n")[1].split(/^ *CHECKS$/m)[0].split('\n').map(l=>l.trim()).filter(Boolean);
assert(list.length>=190,'only '+list.length+' checks');assert.equal(new Set(list).size,list.length,'a check stands there twice');
const parts=flow.match(/part: \[([\d, ]+)\]/)[1].split(',').map(Number);assert.deepEqual(parts,parts.map((_,i)=>i+1));assert(flow.includes(`CHECK_PART: \${{ matrix.part }}/${parts.length}`));
const run=(part,lines)=>spawnSync(process.execPath,[fileURLToPath(new URL('./run-checks.mjs',import.meta.url))],{input:lines.join('\n'),encoding:'utf8',env:{...process.env,CHECK_PART:part}});
const seen=[],long=[];
for(const part of parts){
  const out=run(`${part}/${parts.length}`,list.map((_,i)=>'echo line-'+i));assert.equal(out.status,0,out.stderr);
  const mine=[...out.stdout.matchAll(/echo line-(\d+)/g)].map(m=>+m[1]);assert.match(out.stdout,new RegExp(`${mine.length} of ${mine.length} checks passed`));seen.push(...mine);long.push(mine.filter(i=>/stalker-fair/.test(list[i])).length);
}
assert.deepEqual(seen.sort((a,b)=>a-b),list.map((_,i)=>i),'a check is left out');assert(Math.max(...long)-Math.min(...long)<=1);
assert.equal(run('2/2',['true','false']).status,1);assert.equal(run('1/2',['true','false']).status,0);assert.equal(run('4/3',['true']).status,1);
// The publishing waits for all of them.
const publish=flow.slice(flow.indexOf('\n  fast-deploy:'));assert.match(publish,/^\n {2}fast-deploy:\n {4}needs: checks\n/);assert(publish.includes('actions/deploy-pages')&&!flow.slice(0,flow.indexOf('\n  fast-deploy:')).includes('actions/deploy-pages'));assert.doesNotMatch(flow,/continue-on-error|if: \$\{\{ *(?:always|!cancelled)/);
console.log(`PASS ${list.length} checks on ${parts.length} machines, none left out`);
