import React,{useState} from 'react';
import {Capacitor} from '@capacitor/core';
import {CapacitorBarcodeScanner} from '@capacitor/barcode-scanner';
import jsQR from 'jsqr';
import {hostUrl} from './network.js';
export function parseJoinQR(raw){
 const u=new URL(raw);
 const room=u.searchParams.get('room');
 if(!/^\d{6}$/.test(room||'')||u.pathname!=='/'||u.username||u.password||u.hash)throw Error('Not a valid auction room QR.');
 return {room,host:u.protocol==='https:'&&u.origin===location.origin?u.origin:hostUrl(u.origin)};
}
export default function JoinScanner({onJoin}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function accept(raw){await onJoin(parseJoinQR(raw));}
 async function scanNative(){
  setBusy(true);setError('');
  try{const result=await CapacitorBarcodeScanner.scanBarcode({hint:0,scanInstructions:'Scan auction room QR'});if(result.ScanResult)await accept(result.ScanResult);}
  catch(e){setError(e.message||'Scan cancelled or unavailable.');}finally{setBusy(false);}
 }
 async function scanFile(e){
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  setBusy(true);setError('');
  const url=URL.createObjectURL(file);
  try{
   const img=new Image();img.src=url;await img.decode();
   const scale=Math.min(1,1600/Math.max(img.width,img.height));
   const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
   const result=jsQR(pixels.data,pixels.width,pixels.height);
   if(!result)throw Error('No QR found. Try a clear photo of the full code.');
   await accept(result.data);
  }catch(e){setError(e.message||'Unable to read QR.');}
  finally{URL.revokeObjectURL(url);setBusy(false);}
 }
 return <div className="scanner-tools">
 {Capacitor.isNativePlatform()&&<button type="button" disabled={busy} onClick={scanNative}>Scan room QR with camera</button>}
 <label>Scan QR from photo<input type="file" accept="image/*" capture="environment" disabled={busy} onChange={scanFile}/></label>
 <small>Or scan the admin QR using your phone camera and open the link. Manual room entry remains available.</small>
 {error&&<p role="alert">{error}</p>}
 </div>;
}
