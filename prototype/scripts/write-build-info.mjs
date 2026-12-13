import {writeFileSync} from 'node:fs';
const commit=process.env.DUTYNIGHT_SOURCE_SHA||process.env.GITHUB_SHA||'local-unpublished';
writeFileSync('public/build-info.json',JSON.stringify({commit,scope:'old-ward-night',builtAt:new Date().toISOString()},null,2));
