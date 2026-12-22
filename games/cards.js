// Shared by the card decks: one card at a time, none repeated until all were seen.
// Add new cards at the end of a deck, since saved games point at them by number.
const makeDeck = ({ cards, extra = () => ({}), validExtra = () => true, ...rest }) => ({
  keepsPrevious: false,
  fresh: prev => {
    const all = [...cards.keys()]
    const queue = prev?.queue.length ? prev.queue : shuffled(all.filter(i => i !== prev?.at))
    return { at: queue[0], queue: queue.slice(1), ...extra() }
  },
  valid: s => !!s && isCount(s.at) && s.at < cards.length && Array.isArray(s.queue) &&
    s.queue.every(i => isCount(i) && i < cards.length) && validExtra(s),
  stats: () => [],
  ...rest,
})
const makeCard = parts => {
  const card = document.createElement('div')
  card.className = 'card'
  card.append(...parts.map(([tag, text, name]) => {
    const el = document.createElement(tag)
    el.textContent = text
    if (name) el.className = name
    return el
  }))
  return card
}
