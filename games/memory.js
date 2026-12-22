const memory = (() => {
  const FACES = ['🍋', '🐙', '🚲', '🌵', '🎈', '🦊', '🍉', '⛵']
  const NAMES = ['לימון', 'תמנון', 'אופניים', 'קקטוס', 'בלון', 'שועל', 'אבטיח', 'סירה']
  const isDone = s => s.found.length === FACES.length
  // Two cards that differ stay up until the next press: nothing runs on a timer.
  const flip = (s, i, set) => {
    if (s.found.includes(s.cards[i])) return
    if (s.up.length !== 1) return set({ ...s, up: s.up.includes(i) ? [] : [i] })
    if (s.up[0] === i) return
    const tries = s.tries + 1, isPair = s.cards[s.up[0]] === s.cards[i]
    const next = isPair ? { ...s, tries, up: [], found: [...s.found, s.cards[i]] } : { ...s, tries, up: [s.up[0], i] }
    set(isDone(next) ? { ...next, best: s.best ? Math.min(s.best, tries) : tries } : next)
  }

  return {
    id: 'memory', name: 'זיכרון', columns: 4, nudgeAfter: 20, isOver: isDone,
    fresh: prev => ({ cards: shuffled([...FACES.keys(), ...FACES.keys()]), up: [], found: [], tries: 0, best: prev ? prev.best : 0 }),
    valid: s => !!s && Array.isArray(s.cards) && s.cards.length === 16 && FACES.every((_, f) => s.cards.filter(c => c === f).length === 2) &&
      Array.isArray(s.up) && s.up.length < 3 && s.up.every(i => isCount(i) && i < 16) &&
      Array.isArray(s.found) && s.found.every(f => isCount(f) && f < 8) && isCount(s.tries) && isCount(s.best),
    restore: (last, now) => ({ ...last, best: now.best }),
    stats: s => [['ניסיונות', s.tries], ['שיא', s.best || '-']],
    message: s => isDone(s) ? `מצאת את כל הזוגות ב-${s.tries} ניסיונות!`
      : s.up.length === 2 ? 'לא זוג. הקלפים ייסגרו בלחיצה הבאה.' : 'הופכים שני קלפים ומחפשים זוגות.',
    draw: (s, set) => makeGrid('memory', 4, s.cards.map((face, i) => {
      const found = s.found.includes(face), up = found || s.up.includes(i)
      const card = makeButton(up ? FACES[face] : '', `קלף ${i + 1}: ${up ? NAMES[face] : 'הפוך'}`, () => flip(s, i, set))
      card.dataset.i = i
      if (up) card.classList.add(found ? 'found' : 'up')
      return card
    })),
  }
})()
