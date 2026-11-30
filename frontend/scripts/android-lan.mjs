import fs from 'node:fs';
const path='android/app/src/main/AndroidManifest.xml';
let xml=fs.readFileSync(path,'utf8');
if(!xml.includes('android:usesCleartextTraffic='))xml=xml.replace(/<application\b/,'<application android:usesCleartextTraffic="true"');
if(!xml.includes('android.permission.INTERNET'))xml=xml.replace('</manifest>','<uses-permission android:name="android.permission.INTERNET" />\n</manifest>');
fs.writeFileSync(path,xml);
console.log('Configured Android LAN HTTP access. Use trusted private Wi-Fi only.');

const variables='android/variables.gradle';
if(fs.existsSync(variables)){let gradle=fs.readFileSync(variables,'utf8');gradle=gradle.replace(/minSdkVersion\s*=\s*(\d+)/,(_,n)=>'minSdkVersion = '+Math.max(26,Number(n)));fs.writeFileSync(variables,gradle);}
if(!xml.includes('android.permission.CAMERA')){xml=xml.replace('</manifest>','<uses-permission android:name="android.permission.CAMERA" />\n</manifest>');fs.writeFileSync(path,xml);}
