import { exec } from './sandbox.js';
self.onmessage = e => self.postMessage(exec(e.data));
self.postMessage('ready');
