const a = require('./lib/adb')
const f = require('./lib/flow')
const fs = require('fs')

const sections = [
  { key: 'language', name: 'Books by Language', drill: true },
  { key: 'newly', name: 'Newly Added Books', drill: false },
  { key: 'genre', name: 'Books by Genre', drill: true },
  { key: 'age', name: 'Books by Age Group', drill: true },
  { key: 'authors', name: 'Books by Authors', drill: true },
  { key: 'publisher', name: 'Books by Publisher', drill: true },
  { key: 'kavitaye', name: 'Kavitaye', drill: false },
  { key: 'exam', name: 'Exam Warriors', drill: false },
  { key: 'learn', name: 'Learn New Language', drill: false },
  { key: 'readsmart', name: 'ReadSmart', drill: false },
  { key: 'rhymes', name: 'Rhymes Corner', drill: false },
]

function inspectSheet() {
  const s = f.openFilter()
  if (!s) return { filter: false }
  const sum = f.sheetSummary(s)
  const picks = {}
  a.back(); a.wait(1200)
  for (const cat of sum.cats) {
    const sh = f.openFilter()
    if (!sh) break
    picks[cat] = f.checkedInSheet(cat)
  }
  return { filter: true, cats: sum.cats, counts: sum.counts, picks }
}

const results = []
for (const sec of sections) {
  const r = { section: sec.name }
  try {
    f.freshHome()
    const opened = f.viewAllOf(sec.name)
    r.viewAllFound = opened
    if (!opened) { r.status = 'SECTION_MISSING'; results.push(r); console.log(sec.name, r.status); continue }
    const n0 = a.waitForText('Navigate up', 25000)
    a.wait(4000)
    let n = a.dump()
    r.tiles = a.texts(n).filter(t => t === 'Language' || t === 'Genre').length
    if (sec.drill) {
      const skipHdr = new Set(['Navigate up', sec.name, 'Search Books', 'Filter'])
      const first = n.find(x => x.text && !skipHdr.has(x.text) && x.box && x.box[1] > 300)
      r.drilledInto = first && first.text
      if (first) { a.tap(first); a.wait(6000) }
    }
    n = a.dump()
    r.screenTexts = a.texts(n).slice(0, 12)
    Object.assign(r, inspectSheet())
  } catch (e) {
    r.status = 'ERROR'
    r.error = e.message
  }
  results.push(r)
  fs.writeFileSync('results_all.json', JSON.stringify(results, null, 2))
  console.log(sec.name, '=>', JSON.stringify({ viewAll: r.viewAllFound, filter: r.filter, cats: r.cats, picks: r.picks, err: r.error }))
}
console.log('DONE')
