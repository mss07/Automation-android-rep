const { execSync } = require('child_process')
const fs = require('fs')

const sleep = (ms) => execSync(`powershell -Command "Start-Sleep -Milliseconds ${ms}"`)
const SERIALS = ['192.168.3.250:5555', '4a64d881745d']
let serialIdx = 0

function run(cmd) {
  const serial = SERIALS[serialIdx]
  const full = cmd.replace(/^adb\s/, `adb -s ${serial} `)
  return execSync(full, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).trim()
}

function sh(cmd, retries = 60) {
  for (let i = 0; ; i++) {
    try {
      return run(cmd)
    } catch (e) {
      const msg = String(e.stderr || e.message)
      if (i >= retries || !/no devices|not found|offline|closed|broken pipe|device still|more than one/i.test(msg)) throw e
      serialIdx = (serialIdx + 1) % SERIALS.length
      sleep(2000)
    }
  }
}

function dump() {
  sh('adb shell uiautomator dump /sdcard/ui.xml')
  sh('adb pull /sdcard/ui.xml dump.xml')
  const xml = fs.readFileSync('dump.xml', 'utf8')
  const nodes = []
  const re = /<node ([^>]*?)\/?>/g
  let m
  while ((m = re.exec(xml))) {
    const a = {}
    for (const kv of m[1].match(/([\w-]+)="([^"]*)"/g) || []) {
      const i = kv.indexOf('=')
      a[kv.slice(0, i)] = kv.slice(i + 2, -1)
    }
    const b = (a.bounds || '').match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/)
    if (b) a.box = b.slice(1).map(Number)
    nodes.push(a)
  }
  return nodes
}

const textOf = (n) => n.text || n['content-desc'] || ''

function find(nodes, needle, opts = {}) {
  const exact = opts.exact !== false
  return nodes.find(n => {
    const t = textOf(n)
    return exact ? t === needle : t.includes(needle)
  })
}

function findLast(nodes, needle, opts = {}) {
  const exact = opts.exact !== false
  return [...nodes].reverse().find(n => {
    const t = textOf(n)
    return exact ? t === needle : t.includes(needle)
  })
}

function center(n) {
  const [x1, y1, x2, y2] = n.box
  return [Math.round((x1 + x2) / 2), Math.round((y1 + y2) / 2)]
}

function tap(n) {
  if (!n || !n.box) throw new Error('tap: element not found')
  const [x, y] = center(n)
  sh(`adb shell input tap ${x} ${y}`)
  return [x, y]
}

function tapText(nodes, text, opts) {
  return tap(find(nodes, text, opts))
}

function swipeUp() { sh('adb shell input swipe 800 1900 800 700 400') }
function swipeDown() { sh('adb shell input swipe 800 700 800 1900 400') }
function back() { sh('adb shell input keyevent 4') }
function wait(ms) { sleep(ms) }

function shot(name) {
  const safe = name.replace(/[\\/]/g, '_')
  sh(`adb shell screencap -p /sdcard/${safe}.png`)
  sh(`adb pull /sdcard/${safe}.png ${safe}.png`)
}

function texts(nodes) {
  return nodes.map(textOf).filter(Boolean)
}

function log(name, nodes) {
  const t = texts(nodes)
  fs.writeFileSync(name, t.join('\n'))
  return t
}

function waitForText(text, timeoutMs = 30000) {
  const step = 2000
  for (let t = 0; t <= timeoutMs; t += step) {
    const nodes = dump()
    if (texts(nodes).some(x => x.includes(text))) return nodes
    sleep(step)
  }
  throw new Error(`waitForText timeout: ${text}`)
}

module.exports = { sh, dump, find, findLast, tap, tapText, center, swipeUp, swipeDown, back, wait, shot, texts, textOf, log, waitForText }
