import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8');
const write=(f,s)=>fs.writeFileSync(f,s);
const mkdir=f=>fs.mkdirSync(f,{recursive:true});
const lib='/*! '+read('vendor/three-LICENSE')+' */\n'+read('vendor/three.min.js');
const template=read('src/shared/template.html');
const standalone=process.argv.includes('--offline');
const titles={village:'村落',town:'集镇',fields:'田园'};
const maps=Object.keys(titles);
mkdir('public');
mkdir('public/assets');
if(standalone)mkdir('offline');
write('public/assets/three.min.js',lib);
for(const name of maps){
  const files=[name+'/config','shared/obstacles','shared/engine','shared/architecture','shared/vegetation',
    name+'/layout',name+'/street',name+'/land','shared/character','shared/walk-sky','shared/explorer','shared/controls'];
  const js="requestAnimationFrame(()=>requestAnimationFrame(()=>{\n'use strict';\n"+files.map(s=>read('src/'+s+'.js').replace(/^export /gm,'')).join('\n')+'\n}));';
  new vm.Script(js);
  const version=createHash('sha256').update(js).digest('hex').slice(0,12);
  const asset=name+'.webp';
  const photo=fs.readFileSync('assets/'+asset);
  const page=(local)=>{
    const base=local?'':'../assets/';
    const links=maps.map((map,i)=>{
      const href=local?map+'-3d.html':'../'+map+'/';
      const current=map===name?' aria-current="page"':'';
      return `<a href="${href}"${current}><span>${String(i+1).padStart(2,'0')}</span>${titles[map]}</a>`;
    }).join('');
    return template.replace('__MAPS__',links)
      .replace('__TITLE__',titles[name]+'漫游')
      .replace('__PHOTO__',()=>local?'data:image/webp;base64,'+photo.toString('base64'):base+asset)
      .replace('__SCRIPTS__',()=>local?'<script>'+lib+'</script>\n<script>'+js+'</script>':'<script src="'+base+'three.min.js"></script>\n<script src="'+base+name+'.js?v='+version+'"></script>');
  };
  mkdir('public/'+name);
  write('public/assets/'+name+'.js',js);
  write('public/assets/'+asset,photo);
  write('public/'+name+'/index.html',page(false));
  if(standalone)write('offline/'+name+'-3d.html',page(true));
  console.log(name,'ready');
}
write('public/index.html',read('public/village/index.html').replaceAll('"../','"./'));

// The courtyard includes its own renderer and generates all textures locally.
mkdir('public/courtyard');
fs.copyFileSync('src/courtyard/index.html','public/courtyard/index.html');
if(standalone)fs.copyFileSync('src/courtyard/index.html','offline/courtyard-3d.html');
