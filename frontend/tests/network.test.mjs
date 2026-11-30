import assert from 'node:assert/strict';
import {hostUrl} from '../src/network.js';
assert.equal(hostUrl('192.168.1.5:5173'),'http://192.168.1.5:5173');
assert.equal(hostUrl('10.0.0.5'),'http://10.0.0.5:5173');
assert.throws(()=>hostUrl('example.com'));
assert.throws(()=>hostUrl('http://192.168.1.5:5173/api'));
assert.throws(()=>hostUrl('172.32.1.2'));
console.log('LAN URL checks passed');
