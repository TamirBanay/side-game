// Each game: { id, name, fresh(prev), valid(state), stats, message, draw, controls?,
// key?, undoable?, restore? }. States are plain JSON and never changed in place.
const GAMES = [game2048, sudoku, mines, memory, fifteen, order, odd, think, readCode, learn, pause]
const MAX_UNDO = 50
const $ = id => document.getElementById(id)
const keyOf = game => 'side-game:' + game.id
let canSave = true

const readJson = key => { try { return JSON.parse(localStorage.getItem(key)) } catch { return null } }
const write = (key, value) => {
  try { localStorage.setItem(key, value); canSave = true } catch { canSave = false }
}

const load = game => {
  const saved = readJson(keyOf(game))
  if (saved && game.valid(saved.state)) {
    const undo = Array.isArray(saved.undo) ? saved.undo.filter(game.valid) : []
    return { state: saved.state, undo }
  }
  // The first version of the page kept its only game under this key.
  const old = game.id === '2048' && readJson('side-game')
  if (old && game.valid(old)) {
    const { cells, score, best } = old
    return { state: { cells, score, best }, undo: [] }
  }
  return { state: game.fresh(null), undo: [] }
}

let current = GAMES.find(game => game.id === readJson('side-game:current')) || GAMES[0]
let held = load(current)

const save = () => write(keyOf(current), JSON.stringify(held))

// quiet: a change that is not a move, such as picking a cell.
const set = (state, { quiet = false, hint } = {}) => {
  const undo = quiet ? held.undo : current.undoable ? [...held.undo, held.state].slice(-MAX_UNDO) : []
  held = { state, undo }
  save()
  render(hint)
}

const render = hint => {
  const { state, undo } = held
  const active = document.activeElement
  const at = $('board').contains(active) ? active.dataset.i : undefined
  const control = $('controls').contains(active) ? [...$('controls').children].indexOf(active) : -1

  for (const button of $('games').children) button.setAttribute('aria-pressed', button.dataset.id === current.id)
  $('stats').replaceChildren(...current.stats(state).map(([label, value]) => {
    const box = document.createElement('div'), name = document.createElement('span'), number = document.createElement('b')
    name.textContent = label
    number.textContent = value
    box.append(name, number)
    return box
  }))
  $('new').textContent = current.newLabel || 'New game'
  $('undo').style.visibility = undo.length ? 'visible' : 'hidden'
  $('board').replaceChildren(current.draw(state, set, hint))
  $('controls').replaceChildren(...(current.controls ? current.controls(state, set) : []))
  $('controls').style.gridTemplateColumns = `repeat(${current.controlColumns || 1}, 1fr)`
  $('message').textContent = canSave ? current.message(state) : 'Saving is off here. Closing the page loses this game.'

  if (at !== undefined) $('board').querySelector(`[data-i="${current.picked ? current.picked(state) : at}"]`)?.focus()
  if (control >= 0) $('controls').children[control]?.focus()
}

const choose = game => {
  current = game
  held = load(game)
  write('side-game:current', JSON.stringify(game.id))
  save()
  render()
}

$('games').append(...GAMES.map(game => {
  const button = document.createElement('button')
  button.textContent = game.name
  button.dataset.id = game.id
  button.onclick = () => choose(game)
  return button
}))
$('new').onclick = () => {
  // One step back returns the game that was left, in every game.
  held = { state: current.fresh(held.state), undo: current.keepsPrevious === false ? [] : [held.state] }
  save()
  render()
}
$('undo').onclick = () => {
  const last = held.undo.at(-1)
  if (!last) return
  held = { state: current.restore ? current.restore(last, held.state) : last, undo: held.undo.slice(0, -1) }
  save()
  render()
}

const ARROWS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }
const STEPS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const direction = ARROWS[e.key]
  if (current.key?.(held.state, direction || e.key, set)) return e.preventDefault()
  if (!direction || !current.columns) return
  e.preventDefault()
  const cells = [...$('board').querySelectorAll('[data-i]')], n = current.columns
  const at = cells.indexOf(document.activeElement)
  if (at < 0) return cells[0].focus()
  const x = at % n + STEPS[direction][0], y = Math.floor(at / n) + STEPS[direction][1]
  if (x >= 0 && x < n && y >= 0 && y < cells.length / n) cells[y * n + x].focus()
})
addEventListener('storage', e => { if (e.key === keyOf(current)) { held = load(current); render() } })

save()
render()

// server.py knows when Claude Code is done; the public page has no such thing.
const TEXT = {
  idle: 'Connected to Claude. No answer on the way.',
  working: 'Claude is working. Take your time.',
  ready: 'Your answer is ready!',
  waiting: 'Claude is waiting for your reply.',
}
const TITLE = document.title
let known = new Map(), shown = 'idle'
const show = state => {
  shown = state
  const calls = state === 'ready' || state === 'waiting'
  $('claude').hidden = false
  if ($('claude').textContent !== TEXT[state]) $('claude').textContent = TEXT[state]
  document.body.classList.toggle('calls', calls)
  document.title = calls ? '● ' + TEXT[state] : TITLE
}
const follow = sessions => {
  // A reply that was already there when the page opened is no news.
  const changed = state => sessions.some(s => s.state === state && known.has(s.id) && known.get(s.id) !== state)
  const has = state => sessions.some(s => s.state === state)
  const next = changed('waiting') ? 'waiting' : changed('ready') ? 'ready'
    : changed('working') || !['ready', 'waiting'].includes(shown) ? (has('working') ? 'working' : 'idle') : shown
  known = new Map(sessions.map(s => [s.id, s.state]))
  show(next)
}
const poll = async () => {
  try {
    const reply = await fetch('status')
    // Another server on this computer, one that only serves files.
    if (reply.status === 404) return
    follow((await reply.json()).sessions)
  } catch {
    $('claude').hidden = true
    document.body.classList.remove('calls')
    document.title = TITLE
  }
  setTimeout(poll, 1500)
}
if (['localhost', '127.0.0.1'].includes(location.hostname)) poll()
// Leaving the page is going to look.
addEventListener('blur', () => { if (!$('claude').hidden) show(known.size && [...known.values()].includes('working') ? 'working' : 'idle') })
