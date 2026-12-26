import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
const cmd=process.platform==='win32'?'tsc.cmd':'tsc';
const args=['-p','tsconfig.runtime.json','--noEmitOnError'];
if(process.env.PT_NODE_TYPE_ROOT)args.push('--typeRoots',process.env.PT_NODE_TYPE_ROOT);
const r=spawnSync(fs.existsSync('node_modules/.bin/'+cmd)?'node_modules/.bin/'+cmd:cmd,args,{stdio:'inherit',shell:process.platform==='win32'});
if(r.error||r.status!==0){if(r.error)console.error(r.error.message);process.exit(r.status||1)}
const source=fs.readFileSync('standalone/generated/core/tokens.js','utf8');
const begin=source.indexOf('function chunks('),end=source.indexOf('function approximateCount(',begin);
if(begin<0||end<=begin)throw Error('Missing compiled estimator');
const segment=source.slice(begin,end).replace('function chunks(','function localChunks(');
const file='public/app.js',old=fs.readFileSync(file,'utf8'),marker=/\/\* BEGIN GENERATED LOCAL ESTIMATOR \*\/[\s\S]*?\/\* END GENERATED LOCAL ESTIMATOR \*\//;
if(!marker.test(old))throw Error('Browser estimator marker is missing');
const block='/* BEGIN GENERATED LOCAL ESTIMATOR */\n'+segment+'function localCount(s){return localChunks(s).length}\nfunction localWords(s){return Array.from(new Intl.Segmenter(undefined,{granularity:\'word\'}).segment(s)).filter(x=>x.isWordLike).length}\n/* END GENERATED LOCAL ESTIMATOR */';
fs.writeFileSync(file,old.replace(marker,()=>block));
