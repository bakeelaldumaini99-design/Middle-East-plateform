/* Node side of the content policy: evaluates the policy block of opportunities/theme.js (the single source)
   so build scripts filter exactly what the browser filters. Usage: const P = require('./policy'); P.clean(rows) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'opportunities', 'theme.js'), 'utf8');
const m = src.match(/\/\*policy:start\*\/([\s\S]*?)\/\*policy:end\*\//);
if (!m) throw new Error('policy block not found in opportunities/theme.js');
const box = { window: {} }; box.globalThis = box;
vm.runInNewContext(m[1], box);
module.exports = box.window.MEPPOLICY;
