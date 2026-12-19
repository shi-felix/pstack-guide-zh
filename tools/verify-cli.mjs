// Optional release check. Only invoke "skills use", never install skills or execute their output.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,existsSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join,resolve,dirname,relative,basename} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {catalog,sources} from '../src/guide.mjs';
import {cliVersion,selectorFor} from '../src/invoke.mjs';
import {verifyUpstreams} from './validate.mjs';

const [root,cliPath,...flags]=process.argv.slice(2);
assert(root&&cliPath,'用法 node tools/verify-cli.mjs <上游快照根目录> <skills/bin/cli.mjs> [--sources=key1,key2] [--online-samples] [--record]');
const online=flags.includes('--online-samples');
const record=flags.includes('--record');
const selection=flags.find(x=>x.startsWith('--sources='))?.slice('--sources='.length).split(',');
for(const key of selection||[])assert(Object.hasOwn(sources,key),'未知来源 '+key);
assert(!record||online,'写入核实清单前需要完成联网抽查');
const cli=resolve(cliPath);
const git=(dir,...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'}).trim();
const normalize=value=>value.replaceAll('\r\n','\n').trim();
const read=file=>normalize(readFileSync(file,'utf8'));
const selectedSources=selection?Object.fromEntries(selection.map(key=>[key,sources[key]])):sources;
verifyUpstreams({sources:selectedSources,catalog},root);
const dest=new URL('../src/cli-checks.json',import.meta.url);
const checked=selection&&record?JSON.parse(read(dest)):{version:cliVersion,repositories:{}};
assert.equal(checked.version,cliVersion,'CLI 版本改变，请完整复核所有来源');
const scratchRoot=resolve(tmpdir());
const temp=resolve(mkdtempSync(join(scratchRoot,'guide-check-')));
const env={...process.env,DO_NOT_TRACK:'1',DISABLE_TELEMETRY:'1',SKILLS_NO_CONFIG:'1',GIT_TERMINAL_PROMPT:'0',
  GITHUB_TOKEN:'',GH_TOKEN:'',
  GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'credential.helper',GIT_CONFIG_VALUE_0:'',
  TMPDIR:temp,TEMP:temp,TMP:temp};
function run(args,settings=env) {
  return normalize(execFileSync(process.execPath,[cli,...args],{
    cwd:temp,env:settings,encoding:'utf8',timeout:90000,maxBuffer:2**22,
    windowsHide:true,stdio:['ignore','pipe','pipe']
  }));
}
try {
  assert.equal(run(['--version']),cliVersion);
  for(const [key,src] of Object.entries(selectedSources)){
    const mirror=resolve(root,key);
    assert.equal(git(mirror,'status','--porcelain'),'','请使用干净的上游快照');
    const offline={...env,GIT_CONFIG_COUNT:'2',GIT_CONFIG_KEY_1:'url.'+pathToFileURL(mirror).href+'.insteadOf',
      GIT_CONFIG_VALUE_1:'https://github.com/'+src.repo+'.git'};
    const tracked=git(mirror,'ls-files').split(/\r?\n/);
    const rows={repo:src.repo,rev:src.rev,date:src.date,remote:[],files:{}};
    checked.repositories[key]=rows;
    for(const s of catalog.filter(s=>s.source===key)){
      if(!['skill','principle'].includes(s.kind))continue;
      const args=['use',...selectorFor(s,src).split(' ')];
      assert.deepEqual(args,['use','https://github.com/'+src.repo+'/tree/'+src.rev+'/'+dirname(s.path).replaceAll('\\','/'),'--skill',s.slug]);
      const matchText=out=>assert.equal(normalize(out.match(/<SKILL\.md>\n([\s\S]+)\n<\/SKILL\.md>/)?.[1]||''),read(join(mirror,s.path)),s.id);
      const output=run(args,offline);
      matchText(output);
      const extras=tracked.filter(path=>path.startsWith(dirname(s.path)+'/')&&path!==s.path);
      const missing=[];
      if(extras.length) {
        const copy=output.match(/downloaded to:\s*([^\n]+)/)?.[1].trim();
        assert(copy&&relative(temp,copy).split(/[\\/]/)[0].startsWith('skills-use-'),s.id);
        for(const extra of extras){
          const copied=join(copy,relative(dirname(s.path),extra));
          if(s.fileOnly&&extra===dirname(s.path)+'/'+s.fileOnly&&!existsSync(copied)){
            missing.push(extra);
            continue;
          }
          assert(existsSync(copied),extra);
          assert.equal(read(copied),read(join(mirror,extra)),extra);
        }
      }
      // A deliberately unavailable command must reproduce its exact omission. It never receives a positive record.
      if(s.fileOnly){
        assert.equal(s.fileOnly,'metadata.json');
        assert.deepEqual(missing,[dirname(s.path)+'/'+s.fileOnly],s.id+' 请重新核对 CLI 缺失范围');
        assert(!s.cli&&!src.remote.includes(s.slug));
        console.log(s.id+' 仅使用原文件，CLI 缺少 '+missing[0]);
        continue;
      }
      rows.files[s.path]=extras.length;
      if(online&&src.remote.includes(s.slug)){
        matchText(run(args));
        rows.remote.push(s.slug);
      }
    }
    console.log(src.label,Object.keys(rows.files).length+' 个入口',Object.values(rows.files).reduce((a,b)=>a+b,0)+' 个随附文件',rows.remote.length+' 个联网样本');
  }
  if(record){
    checked.repositories=Object.fromEntries(Object.keys(sources).filter(k=>checked.repositories[k]).map(k=>[k,checked.repositories[k]]));
    writeFileSync(dest,JSON.stringify(checked,null,2)+'\n');
  }
}finally{
  // Only remove the isolated scratch directory created by this process.
  assert(dirname(temp)===scratchRoot&&/^guide-check-[a-zA-Z0-9]{6}$/.test(basename(temp)));
  rmSync(temp,{recursive:true,force:true,maxRetries:2});
}
