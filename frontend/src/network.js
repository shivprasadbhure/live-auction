export function hostUrl(value){
 const raw=String(value||'').trim();
 const u=new URL(raw.includes('://')?raw:'http://'+raw);
 const parts=u.hostname.split('.').map(Number);
 const privateIP=parts.length===4&&parts.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&(parts[0]===10||parts[0]===192&&parts[1]===168||parts[0]===172&&parts[1]>=16&&parts[1]<=31);
 if(!privateIP||!['http:','https:'].includes(u.protocol)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Enter a private Wi-Fi IPv4 address, for example 192.168.1.5:5173');
 if(!u.port&&u.protocol==='http:')u.port='5173';
 return u.origin;
}
