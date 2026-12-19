// One registration wires the same pack into the catalogue, scenario picker and search.
import * as design from './design-library.mjs';
import * as work from './work-library.mjs';
import * as charts from './charts-library.mjs';

// A source may be re-verified without making its entire catalogue look new.
export const packs=[
  {...design,added:'2026-12-19'},
  {...work,added:'2026-12-19'},
  {...charts,added:'2026-12-19'}
];

export function latestEntries(core={},batches=packs) {
  let latest='';
  const entries=[];
  for(const {libraries,added} of [{libraries:core,added:''},...batches]){
    for(const [key,items] of Object.entries(libraries)){
      for(const item of items){
        const date=item.added??added;
        if(!date)continue;
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('无效收录日期 '+key+':'+item.slug);
        if(date>latest){latest=date;entries.length=0;}
        if(date===latest)entries.push(key+':'+item.slug);
      }
    }
  }
  return entries;
}

export function combinePacks(core,additions=packs) {
  const sources={...core.sources},libraries={...core.libraries};
  for(const pack of additions) {
    for(const key of Object.keys(pack.sources)) {
      if(Object.hasOwn(sources,key)||!pack.libraries[key]?.length)throw new Error('重复或缺少条目的来源 '+key);
      sources[key]=pack.sources[key];
      libraries[key]=pack.libraries[key];
    }
    for(const key of Object.keys(pack.libraries)){
      if(!Object.hasOwn(pack.sources,key))throw new Error('缺少来源 '+key);
    }
  }
  return {sources,libraries};
}
