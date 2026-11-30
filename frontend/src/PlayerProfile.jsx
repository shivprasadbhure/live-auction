import React,{useEffect,useState} from 'react';
import {PlayerImage,TeamLogo} from './LocalImage.jsx';
export default function PlayerProfile({player:p,phase,remainingMs,revealMs=5000}){
 const [catalog,setCatalog]=useState(null);
 useEffect(()=>{let active=true;fetch(import.meta.env.BASE_URL+'player-data.json').then(r=>r.ok?r.json():null).then(v=>{if(active)setCatalog(v)}).catch(()=>{});return()=>{active=false}},[]);
 const [startOffset]=useState(()=>phase?.includes('REVEAL')?Math.min(revealMs,Math.max(0,revealMs-(remainingMs??revealMs))):0);
 const revealing=phase?.includes('REVEAL');
 const d=catalog?.players?.[p.name];
 const stats=[['Matches',d?.matches],['Runs',d?.runs],['Batting strike rate',d?.strikeRate],['Wickets',d?.wickets],['Economy',d?.economy]];
 return <div className={"player-profile "+(revealing?"profile-reveal":"")} style={{"--reveal-offset":`-${startOffset}ms`,animationPlayState:phase?.startsWith("PAUSED")?"paused":"running"}}><div className="portrait-panel"><PlayerImage name={p.name} preferred={d?.image}/><h1>{p.name}</h1><p>{p.role} · {p.overseas?'Overseas':'India'} · Former {p.previousTeam} <TeamLogo team={p.previousTeam}/></p>{d?.credit&&<small>{d.credit}</small>}</div><div className="performance-panel"><div className="eyebrow">IPL 2024 · T20 SEASON</div><div className="performance-grid">{stats.map(([label,value])=><div key={label}><small>{label}</small><strong>{value??'—'}</strong></div>)}</div><p className="stats-note">{d?.matches!=null?'Source: Cricsheet match data (IPL 2024).':'Season data not imported for this player.'}</p></div></div>
}
