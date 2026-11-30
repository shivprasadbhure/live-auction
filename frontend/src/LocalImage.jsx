import React,{useState} from 'react';
const extensions=['jpg','jpeg','png','webp','avif'];
const slug=name=>name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const base=import.meta.env.BASE_URL;
const known={
 'Virat Kohli':'virat-kolhi.jpg','MS Dhoni':'ms-dhoni.png','Rohit Sharma':'rohit-sharma.jpg',
 'Jasprit Bumrah':'jasprit-bumrah.avif','Rishabh Pant':'rishabh-pant.jpg','Ravindra Jadeja':'ravindra-jadeja.avif',
 'Pat Cummins':'pat-cummins.jpg','Sunil Narine':'sunil-narine.webp','Jos Buttler':'jos-buttler.jpg','Hardik Pandya':'hardik-pandya.jpg'
};
export function candidates(folder,name,preferred){
 const names=folder==='logos'&&name.toUpperCase()==='PBKS'?['pb','pbks']:[slug(name)];
 return [...new Set([preferred,folder==='players'&&known[name]?folder+'/'+known[name]:null,...names.flatMap(n=>extensions.flatMap(ext=>[folder+'/'+n+'.'+ext,folder+'/'+n+'.'+ext.toUpperCase()]))].filter(Boolean))];
}
function Asset({folder,name,preferred,className,fallback}){
 const paths=candidates(folder,name,preferred);
 const [index,setIndex]=useState(0);
 const src=paths[index];
 return <span className={'local-image '+(className||'')}>{src?<img key={src} src={base+src} alt={name} onError={()=>setIndex(i=>i+1)}/>:fallback}</span>;
}
export function PlayerImage({name,preferred,className='portrait-media'}){
 return <Asset key={name+'|'+(preferred||'')} folder="players" name={name} preferred={preferred} className={className} fallback={<span className="image-initials">{name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span>}/>;
}
export function TeamLogo({team}){
 return team?<Asset key={team} folder="logos" name={team} className="team-logo" fallback={<span className="image-initials">{team}</span>}/>:null;
}
