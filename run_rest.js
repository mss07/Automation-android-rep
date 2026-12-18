const a = require('./lib/adb')
const f = require('./lib/flow')
const fs = require('fs')

const sections = [
  { key: 'genre', name: 'Books by Genre', drill: true },
  { key: 'age', name: 'Books by Age Group', drill: true },
  { key: 'authors', name: 'Books by Authors', drill: true },
  { key: 'publisher', name: 'Books by Publisher', drill: true },
  { key: 'learn', name: 'Learn New Language' },
]

const results = []
for (const sec of sections) {
  const r = { section: sec.name }
  try {
    f.goHomeTab()
    if (!f.viewAllOf(sec.name)) { r.status = 'VIEWALL_FAIL'; results.push(r); console.log(sec.name, 'VIEWALL_FAIL'); continue }
    a.wait(4000)
    let n = a.dump()
    if (sec.drill) {
      const skipHdr = new Set(['Navigate up', sec.name, 'Search Books', 'Filter'])
      const first = n.find(x => x.text && !skipHdr.has(x.text) && x.box && x.box[1] > 300 && x.text.length > 1)
      r.drilledInto = first && first.text
      if (first) { a.tap(first); a.wait(7000) }
    }
    n = a.dump()
    r.screen = a.texts(n).slice(0, 14)
    const s = f.openFilter()
    if (!s) {
      r.filter = false
      r.status = 'OK_NO_FILTER'
    } else {
      const sum = f.sheetSummary(s)
      r.filter = true
      r.cats = sum.cats
      r.counts = sum.counts
      a.back(); a.wait(1200)
      r.picks = {}
      for (const cat of sum.cats) {
        const sh = f.openFilter()
        if (!sh) break
        r.picks[cat] = f.checkedInSheet(cat)
      }
      r.status = 'OK'
    }
  } catch (e) { r.status = 'ERROR'; r.error = e.message }
  results.push(r)
  fs.writeFileSync('results_rest.json', JSON.stringify(results, null, 2))
  console.log(sec.name, '=>', JSON.stringify({ status: r.status, filter: r.filter, cats: r.cats, counts: r.counts, picks: r.picks, drilled: r.drilledInto, err: r.error }))
}
console.log('DONE')
