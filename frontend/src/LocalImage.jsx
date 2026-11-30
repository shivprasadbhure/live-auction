import React,{useEffect,useState} from 'react';
const extensions=['jpg','jpeg','png','webp','avif'];
const slug=name=>name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const base=import.meta.env.BASE_URL;
const resolved=new Map();
export function candidates(folder,name,preferred){
 const names=folder==='logos'&&name.toUpperCase()==='PBKS'?['pb','pbks']:[slug(name)];
 return [...new Set([preferred,...names.flatMap(n=>extensions.flatMap(ext=>[folder+'/'+n+'.'+ext,folder+'/'+n+'.'+ext.toUpperCase()]))].filter(Boolean))];
}
function Asset({folder,name,preferred,className,fallback}){
 const key=folder+'/'+name;
 const [src,setSrc]=useState(()=>resolved.get(key)||null);
 useEffect(()=>{
  let active=true;
  const paths=candidates(folder,name,preferred);
  const cached=resolved.get(key);
  const ordered=cached?[cached,...paths.filter(p=>p!==cached)]:paths;
  async function resolve(){
   for(const path of ordered){
    const ok=await new Promise(done=>{const img=new Image();img.onload=()=>done(img.naturalWidth>0);img.onerror=()=>done(false);img.src=base+path;});
    if(!active)return;
    if(ok){resolved.set(key,path);setSrc(path);return;}
   }
   if(active)setSrc(null);
  }
  resolve();return()=>{active=false};
 },[key,folder,name,preferred]);
 return <span className={'local-image '+(className||'')}>{src?<img src={base+src} alt={name}/>:fallback}</span>;
}
export function PlayerImage({name,preferred,className='portrait-media'}){
 return <Asset key={name} folder="players" name={name} preferred={preferred} className={className} fallback={<span className="image-initials">{name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span>}/>;
}
export function TeamLogo({team}){
 return team?<Asset key={team} folder="logos" name={team} className="team-logo" fallback={<span className="image-initials">{team}</span>}/>:null;
}
