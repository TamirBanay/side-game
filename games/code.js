const readCode = (() => {
  // The first option is the right one; the page mixes the order.
  const CARDS = [
    ['JavaScript', "console.log(typeof null)", ['object', 'null', 'undefined', 'TypeError'], 'A bug from the first version of JavaScript. Fixing it would break too many pages, so it stayed.'],
    ['JavaScript', "console.log(0.1 + 0.2 === 0.3)", ['false', 'true', 'undefined', 'TypeError'], 'Neither 0.1 nor 0.2 is exact in binary. The sum is 0.30000000000000004.'],
    ['JavaScript', "const list = [10, 9, 1]\nconsole.log(list.sort().join(' '))", ['1 10 9', '1 9 10', '10 9 1', '9 10 1'], 'Without a compare function, sort() compares the items as text, and "10" comes before "9".'],
    ['JavaScript', "for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i))\n}", ['3 3 3', '0 1 2', '2 2 2', '0 0 0'], 'var makes one i for the whole loop, and the callbacks run after it has ended. With let, each round has its own i.'],
    ['JavaScript', "const out = [1, 2].map(n => { n * 2 })\nconsole.log(out)", ['[ undefined, undefined ]', '[ 2, 4 ]', '[ 1, 2 ]', '[]'], 'With curly braces an arrow function needs an explicit return.'],
    ['JavaScript', "console.log('5' - 2, '5' + 2)", ['3 52', '3 7', '52 52', 'NaN 52'], 'Minus works only on numbers, so the text is converted. Plus with a text joins texts.'],
    ['JavaScript', "const out = ['1', '2', '3'].map(parseInt)\nconsole.log(out.join(' '))", ['1 NaN NaN', '1 2 3', 'NaN NaN NaN', '1 2 NaN'], 'map also passes the index, and parseInt takes it as the number base: parseInt("2", 1) and parseInt("3", 2) are not valid.'],
    ['JavaScript', "console.log('A')\nsetTimeout(() => console.log('B'))\nPromise.resolve().then(() => console.log('C'))\nconsole.log('D')", ['A D C B', 'A B C D', 'A D B C', 'A C D B'], 'The plain code finishes first. Then promise callbacks run, and only then timers.'],
    ['JavaScript', "const { size = 5 } = { size: null }\nconsole.log(size)", ['null', '5', 'undefined', '0'], 'A default is used only for undefined. null is a value like any other.'],
    ['JavaScript', "console.log(Math.max())", ['-Infinity', '0', 'NaN', 'undefined'], 'It starts from the lowest possible value, so that any number you pass is larger.'],
    ['JavaScript', "function get() {\n  return\n  42\n}\nconsole.log(get())", ['undefined', '42', 'null', 'SyntaxError'], 'JavaScript adds a semicolon right after a return that ends its line.'],
    ['Python', "def add(x, items=[]):\n    items.append(x)\n    return items\n\nadd(1)\nprint(add(2))", ['[1, 2]', '[2]', '[1]', 'None'], 'The default list is made once, when the function is defined, and every call shares it.'],
    ['Python', "print(-7 // 2)", ['-4', '-3', '-3.5', '3'], 'Floor division rounds down, towards minus infinity, and not towards zero.'],
    ['Python', "print(list(range(10, 0, -3)))", ['[10, 7, 4, 1]', '[10, 7, 4]', '[10, 7, 4, 1, -2]', '[]'], 'The end is left out, but 1 is still above 0.'],
    ['Python', "grid = [[0] * 2] * 2\ngrid[0][0] = 1\nprint(grid)", ['[[1, 0], [1, 0]]', '[[1, 0], [0, 0]]', '[[1, 1], [0, 0]]', '[[1, 1], [1, 1]]'], 'The outer * 2 repeats the same inner list, so both rows are one object.'],
    ['Python', "print(round(2.5), round(3.5))", ['2 4', '3 4', '2 3', '3 3'], 'A number exactly in the middle is rounded to the even neighbour.'],
    ['Python', "print(bool('False'), bool(''))", ['True False', 'False False', 'False True', 'True True'], 'Any text that is not empty counts as true, whatever it says.'],
    ['Python', "items = [1, 2, 3]\nprint(items[5:])", ['[]', 'IndexError', 'None', '[3]'], 'A slice out of range is empty. Only a single index, such as items[5], is an error.'],
    ['Python', "calls = [lambda: i for i in range(3)]\nprint([call() for call in calls])", ['[2, 2, 2]', '[0, 1, 2]', '[3, 3, 3]', '[0, 0, 0]'], 'Each lambda looks i up when it is called, and by then i is 2.'],
    ['Python', "print('a,,b'.split(','))", ["['a', '', 'b']", "['a', 'b']", "['a', None, 'b']", "['a', ',b']"], 'With a separator given, two in a row leave an empty text between them. A plain split() skips empty parts.'],
  ]
  return makeDeck({
    id: 'code', name: 'Read Code', newLabel: 'Next question', cards: CARDS,
    extra: () => ({ mix: shuffled([0, 1, 2, 3]), picked: -1 }),
    validExtra: s => Array.isArray(s.mix) && s.mix.length === 4 && [0, 1, 2, 3].every(n => s.mix.includes(n)) && [-1, 0, 1, 2, 3].includes(s.picked),
    message: s => s.picked < 0 ? 'What does it print?' : s.picked === 0 ? 'Right!' : 'Not quite. The right one is marked.',
    controls: (s, set) => s.mix.map(n => {
      const button = makeButton(CARDS[s.at][2][n], '', () => { if (s.picked < 0) set({ ...s, picked: n }) })
      button.classList.add('option')
      if (s.picked >= 0 && n === 0) { button.classList.add('correct'); button.setAttribute('aria-label', button.textContent + ', the right answer') }
      if (s.picked === n && n > 0) button.classList.add('mistake')
      return button
    }),
    draw: s => makeCard([['small', CARDS[s.at][0]], ['pre', CARDS[s.at][1]], ...(s.picked < 0 ? [] : [['p', CARDS[s.at][3], 'answer']])]),
  })
})()
