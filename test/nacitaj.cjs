// Načíta skripty hry do jedného spoločného priestoru, rovnako ako prehliadač.
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = (subory, mena) => {
  const kod = subory.map(f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8')).join('\n');
  return vm.runInThisContext(`(()=>{${kod}\nreturn {${mena}}})()`);
};
