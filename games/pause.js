// Not a game: one small thing to do without leaving the chair.
const pause = (() => {
  const IDEAS = [
    ['👀', 'Look away', 'Look at the farthest thing you can see from here until your eyes relax.'],
    ['🙆', 'Loosen your shoulders', 'Raise your shoulders slowly, hold for a moment and let go. Twice more.'],
    ['🌬️', 'Breathe slowly', 'Three normal breaths, each a little longer out than in.'],
    ['✋', 'Rest your hands', 'Take your hands off the keyboard, then open and close your fingers slowly.'],
    ['🧭', 'Think one step ahead', 'What is the first thing to check in the answer when it arrives?'],
  ]

  return {
    id: 'pause', name: 'Break', newLabel: 'Another idea', keepsPrevious: false,
    fresh: prev => ({ idea: pickRandom([...IDEAS.keys()].filter(i => i !== prev?.idea)) }),
    valid: s => !!s && isCount(s.idea) && s.idea < IDEAS.length,
    stats: () => [],
    message: () => 'No score and no clock.',
    draw: s => {
      const [icon, title, text] = IDEAS[s.idea]
      const card = document.createElement('div')
      card.className = 'pause'
      card.append(...[['span', icon], ['h2', title], ['p', text]].map(([tag, content]) => {
        const el = document.createElement(tag)
        el.textContent = content
        return el
      }))
      card.firstChild.setAttribute('aria-hidden', 'true')
      return card
    },
  }
})()
