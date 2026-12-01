import React,{useEffect,useRef,useState} from 'react';
import {TeamLogo,PlayerImage} from './LocalImage.jsx';
import './effects.css';
export const colors={CSK:'#f8d34a',MI:'#5299ff',RCB:'#ef545e',KKR:'#b99aff',RR:'#ff81bd',SRH:'#ff9a49',DC:'#63b8ff',PBKS:'#ff626f'};
export function money(n){return n>=100?'₹'+(n/100).toFixed(2)+' Cr':'₹'+n+' L';}
export function AnimatedMoney({value}){
 const [shown,setShown]=useState(value),last=useRef(value);
 useEffect(()=>{let id;const from=last.current,start=performance.now();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(t){const k=reduced?1:Math.min(1,(t-start)/450);last.current=Math.round(from+(value-from)*k);setShown(last.current);if(k<1)id=requestAnimationFrame(frame);}
 id=requestAnimationFrame(frame);return()=>cancelAnimationFrame(id);},[value]);
 return <span>{money(shown)}</span>;
}
let audio;
function unlock(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});}catch{}}
function play(notes){if(!audio||audio.state!=='running')return;notes.forEach(([freq,offset,duration,type='sine',volume=.08])=>{const t=audio.currentTime+offset,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration+.02);});}
const sounds={reveal:[[220,0,.25],[330,.15,.3],[440,.3,.35]],open:[[880,0,.25],[1320,.1,.2]],bid:[[660,0,.12],[880,.08,.15]],tick:[[460,0,.09,'triangle']],strike:[[110,0,.16,'triangle',.18],[65,.02,.22,'triangle',.12]],sold:[[523,.25,.3],[659,.42,.3],[784,.6,.4],[1047,.78,.5]],unsold:[[220,.3,.25],[165,.5,.35]]};
export function AuctionAudio({state:s}){
 const [enabled,setEnabled]=useState(()=>localStorage.getItem('auction-sound')==='on'),[voice,setVoice]=useState(false);
 const previous=useRef(null);
 useEffect(()=>{if(!s)return;const current={lot:s.lotId,phase:s.status,price:s.price,seconds:s.seconds};const old=previous.current;previous.current=current;if(!enabled)return;
 if(!old||old.lot!==current.lot){if(s.status==='REVEAL')play(sounds.reveal);}
 else if(old.phase!==current.phase&&s.status==='RUNNING')play(sounds.open);
 else if(s.status==='RUNNING'&&current.price>old.price)play(sounds.bid);
 else if(s.status==='RUNNING'&&s.seconds>=1&&s.seconds<=3&&s.seconds!==old.seconds)play(sounds.tick);
 if(s.status==='RESULT'&&(!old||old.lot!==current.lot||!old.phase.includes('RESULT'))){play([...sounds.strike,...(s.leader?sounds.sold:sounds.unsold)]);if(voice&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(s.leader?s.player.name+' sold to '+s.leader+' for '+(s.price/100)+' crore':s.player.name+' unsold');window.speechSynthesis.speak(u);}}
 },[s?.lotId,s?.status,s?.price,s?.seconds,enabled,voice]);
 return <div className="audio-tools"><button type="button" className="ghost" onClick={()=>{unlock();const next=!enabled;setEnabled(next);localStorage.setItem('auction-sound',next?'on':'off');if(next)play(sounds.open);}}>Sound {enabled?'ON':'OFF'}</button>{enabled&&'speechSynthesis' in window&&<button type="button" className="ghost" onClick={()=>{setVoice(v=>!v);if(voice)window.speechSynthesis.cancel();}}>Voice {voice?'ON':'OFF'}</button>}</div>;
}
function Gavel({phase}){return <svg className={'gavel '+phase} viewBox="0 0 220 130" aria-hidden="true"><defs><linearGradient id="wood" x2="0" y2="1"><stop stopColor="#e2a962"/><stop offset="1" stopColor="#75401d"/></linearGradient></defs><ellipse cx="110" cy="113" rx="72" ry="12" fill="#35251f"/><rect x="52" y="92" width="116" height="20" rx="8" fill="url(#wood)"/><g className="gavel-arm"><rect x="98" y="35" width="98" height="13" rx="6" fill="#b97c43"/><rect x="66" y="17" width="54" height="49" rx="8" fill="url(#wood)" stroke="#e5b96e" strokeWidth="3"/><rect x="65" y="26" width="56" height="8" rx="3" fill="#d6a94f"/><rect x="65" y="49" width="56" height="8" rx="3" fill="#d6a94f"/></g></svg>}
export function CountdownGavel({state:s}){return s.status==='RUNNING'&&s.seconds<=3?<div className="gavel-count"><Gavel phase={'count-'+s.seconds}/><b>{s.seconds===3?'GOING ONCE':s.seconds===2?'GOING TWICE':'FINAL CALL'}</b></div>:null;}
export function ResultShow({state:s}){const sold=Boolean(s.leader);return <div className={'result-show '+(sold?'sold':'unsold')} style={{'--team-color':colors[s.leader]||'#aab9d4'}}><Gavel phase="strike"/>{sold&&<div className="confetti" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i} style={{'--x':(i*37%100)+'%','--delay':(i%6)*.09+'s','--spin':(i%2?360:-360)+'deg'}}/>)}</div>}<strong className="result-stamp">{sold?'SOLD':'UNSOLD'}</strong><div className="result-pair"><PlayerImage name={s.player.name} className="mini-portrait"/><b>{s.player.name}</b>{sold&&<><TeamLogo team={s.leader}/><b>{s.leader}</b></>}</div>{sold&&<div className="result-price"><AnimatedMoney value={s.price}/></div>}</div>}
export function Battle({state:s}){const teams=[...new Set(s.bids.map(b=>b.team))];return teams.length>1?<div className="battle">BID BATTLE {teams.map(t=><TeamLogo key={t} team={t}/>)}</div>:null;}
export function PresentationButton(){const [active,setActive]=useState(false);useEffect(()=>{const f=()=>setActive(!!document.fullscreenElement);document.addEventListener('fullscreenchange',f);return()=>document.removeEventListener('fullscreenchange',f)},[]);return document.fullscreenEnabled?<button className="ghost" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen().catch(()=>{});}}>{active?'Exit fullscreen':'Fullscreen'}</button>:null;}
