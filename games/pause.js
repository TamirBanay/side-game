// Not a game: one small thing to do away from the screen.
const pause = (() => {
  const IDEAS = [
    ['👀', 'להרחיק מבט', 'להסתכל על הדבר הכי רחוק שרואים מכאן, עד שהעיניים נרגעות.'],
    ['🙆', 'לשחרר כתפיים', 'להרים את הכתפיים לאט, להחזיק רגע ולשחרר. עוד פעמיים.'],
    ['💧', 'לשתות מים', 'כמה לגימות, או סיבוב קצר למלא את הכוס.'],
    ['🌬️', 'לנשום לאט', 'שלוש נשימות רגילות, כשהנשיפה ארוכה קצת מהשאיפה.'],
    ['🚶', 'לקום לרגע', 'לעמוד, ללכת כמה צעדים ולחזור.'],
    ['✋', 'לתת לידיים לנוח', 'להוריד את הידיים מהמקלדת ולפתוח ולסגור את האצבעות לאט.'],
    ['🪟', 'להביט החוצה', 'למצוא שלושה דברים שלא שמת לב אליהם היום.'],
    ['🧭', 'לחשוב על הצעד הבא', 'מה הדבר הראשון שכדאי לבדוק בתשובה כשהיא תגיע?'],
  ]

  return {
    id: 'pause', name: 'הפסקה', newLabel: 'רעיון אחר', keepsPrevious: false,
    fresh: prev => ({ idea: pickRandom([...IDEAS.keys()].filter(i => i !== prev?.idea)) }),
    valid: s => !!s && isCount(s.idea) && s.idea < IDEAS.length,
    stats: () => [],
    message: () => 'בלי ניקוד ובלי שעון.',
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
