const a = require('./lib/adb')
const f = require('./lib/flow')
f.goHomeTab()
let n = a.dump()
a.tap(a.find(n, 'Wish a Book', { exact: false }))
a.wait(4000)
n = a.dump()
console.log('WISH:', a.texts(n).slice(0, 15).join(' | '))
a.back(); a.wait(2500)
f.goHomeTab()
const ok = f.viewAllOf('Rhymes Corner')
console.log('RHYMES VA:', ok)
if (ok) {
  a.wait(4000)
  const s = f.openFilter()
  if (!s) console.log('RHYMES NO FILTER')
  else {
    const sum = f.sheetSummary(s)
    console.log('RHYMES CATS:', sum.cats.join(', '), '| COUNTS:', sum.counts.join(','))
    a.back(); a.wait(1200)
    for (const cat of sum.cats) {
      const sh = f.openFilter(); if (!sh) break
      console.log(' ', cat, '=>', f.checkedInSheet(cat).join(', ') || '(none)')
    }
  }
}
