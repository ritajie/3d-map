import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8');
const write=(f,s)=>fs.writeFileSync(f,s);
const mkdir=f=>fs.mkdirSync(f,{recursive:true});
const lib='/*! '+read('vendor/three-LICENSE')+' */\n'+read('vendor/three.min.js');
const template=read('src/shared/template.html');
const standalone=process.argv.includes('--offline');
const maps=['village','town'].filter(name=>fs.existsSync('src/'+name+'/config.js'));
mkdir('public');
mkdir('public/assets');
if(standalone)mkdir('offline');
write('public/assets/three.min.js',lib);
for(const name of maps){
  const files=[name+'/config','shared/engine','shared/architecture','shared/vegetation',name+'/layout',name+'/street',name+'/land','shared/controls'];
  const js="requestAnimationFrame(()=>requestAnimationFrame(()=>{\n'use strict';\n"+files.map(s=>read('src/'+s+'.js').replace(/^export /gm,'')).join('\n')+'\n}));';
  new vm.Script(js);
  const alt=name==='town'?'village':'town';
  const asset=name+'.webp';
  const photo=fs.readFileSync('assets/'+asset);
  const page=(local)=>{
    const base=local?'':'../assets/';
    const link=local?alt+'-3d.html':'../'+alt+'/';
    const swap=maps.length<2?'':'<a id="swap" class="card" href="'+link+'" title="切换到另一张地图"><svg viewBox="0 0 24 24"><path d="M4 7h16l-4-4M20 17H4l4 4"/></svg>'+(alt==='village'?'看村落':'看集镇')+'</a>';
    return template.replace('__SWAP__',swap)
      .replace('__TITLE__',name==='town'?'集镇漫游':'村落漫游')
      .replace('__PLACE__',name==='town'?'集镇全景':'村落全景')
      .replace('__PHOTO__',()=>local?'data:image/webp;base64,'+photo.toString('base64'):base+asset)
      .replace('__SCRIPTS__',()=>local?'<script>'+lib+'</script>\n<script>'+js+'</script>':'<script src="'+base+'three.min.js"></script>\n<script src="'+base+name+'.js"></script>');
  };
  mkdir('public/'+name);
  write('public/assets/'+name+'.js',js);
  write('public/assets/'+asset,photo);
  write('public/'+name+'/index.html',page(false));
  if(standalone)write('offline/'+name+'-3d.html',page(true));
  console.log(name,'ready');
}
const first=maps.at(-1);
write('public/index.html',read('public/'+first+'/index.html').replaceAll('"../','"./'));
