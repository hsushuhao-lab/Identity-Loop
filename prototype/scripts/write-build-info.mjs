import {writeFileSync} from 'node:fs';
const commit=process.env.DUTYNIGHT_SOURCE_SHA||process.env.GITHUB_SHA||'local-unpublished';
writeFileSync('public/build-info.json',JSON.stringify({commit,scope:'second-exposure',builtAt:new Date().toISOString()},null,2));
