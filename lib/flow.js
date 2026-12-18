const a = require('./adb')

function freshHome() {
  a.sh('adb shell am force-stop national.digital.library')
  a.sh('adb shell monkey -p national.digital.library -c android.intent.category.LAUNCHER 1')
  const n = a.waitForText('Popular Books', 60000)
  for (let i = 0; i < 3; i++) { a.swipeDown(); a.wait(400) }
  return n
}

function goHome() {
  for (let i = 0; i < 4; i++) {
    let n = a.dump()
    const close = a.find(n, 'Close chatbot')
    if (close) { a.tap(close); a.wait(1500); n = a.dump() }
    if (a.find(n, 'Hi Meharpreet', { exact: false }) || (a.find(n, 'Home') && a.find(n, 'Popular Books', { exact: false }))) break
    a.back(); a.wait(2000)
  }
  for (let i = 0; i < 6; i++) { a.swipeDown(); a.wait(400) }
  return a.dump()
}

function findSection(nodes, name) {
  return nodes.find(x => x.text && x.text.startsWith(name) && x.box)
}

function goHomeTab() {
  for (let i = 0; i < 6; i++) {
    const n = a.dump()
    const close = a.find(n, 'Close chatbot')
    if (close) { a.tap(close); a.wait(1200); continue }
    if (a.find(n, 'Navigate up')) { a.back(); a.wait(2000); continue }
    const homes = n.filter(x => x.text === 'Home' && x.box && x.box[1] > 2300)
    if (homes.length) { a.tap(homes[homes.length - 1]); a.wait(2500); break }
    a.back(); a.wait(1800)
  }
  for (let i = 0; i < 6; i++) { a.swipeDown(); a.wait(400) }
  return a.dump()
}

function viewAllOf(name) {
  for (let i = 0; i < 25; i++) {
    const n = a.dump()
    const title = findSection(n, name)
    if (title) {
      const vas = n.filter(x => (x.text || x['content-desc']) === 'View All' && x.box)
      if (vas.length) {
        vas.sort((x, y) => Math.abs(x.box[1] - title.box[1]) - Math.abs(y.box[1] - title.box[1]))
        a.tap(vas[0])
        for (let j = 0; j < 4; j++) {
          a.wait(4000)
          if (a.find(a.dump(), 'Navigate up')) return true
        }
      }
    }
    a.sh('adb shell input swipe 800 1600 800 1250 300')
    a.wait(900)
  }
  return false
}

function openFilter() {
  const n = a.dump()
  const f = a.find(n, 'Filter')
  if (!f) return null
  a.tap(f); a.wait(3000)
  return a.dump()
}

function sheetSummary(nodes) {
  const cats = nodes.filter(x => /tvCategoryName/.test(x['resource-id'] || '')).map(x => x.text)
  const counts = nodes.filter(x => /tvSelectedCount/.test(x['resource-id'] || '')).map(x => x.text)
  return { cats, counts }
}

function checkedInSheet(cat) {
  let n = a.dump()
  a.tap(a.find(n, cat))
  a.wait(2200)
  n = a.dump()
  const out = n.filter(x => /cbOption/.test(x['resource-id'] || '') && x.checked === 'true').map(x => {
    const label = n.find(y => y.box && x.box && Math.abs(y.box[1] - x.box[1]) < 40 && /tvOption/.test(y['resource-id'] || ''))
    return label ? label.text.trim() : '?'
  })
  a.back(); a.wait(1800)
  return out
}

module.exports = { freshHome, goHome, goHomeTab, viewAllOf, openFilter, sheetSummary, checkedInSheet, findSection }
