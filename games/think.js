const think = (() => {
  const CARDS = [
    ['You have two ropes. Each takes exactly one hour to burn, but not at an even pace. How do you measure 45 minutes?', 'Light the first rope at both ends and the second at one end. The first is gone after 30 minutes. Now light the other end of the second rope: it burns out 15 minutes later.'],
    ['Three switches outside a closed room, one old-style light bulb inside. You may enter the room once. How do you find the right switch?', 'Turn on the first switch for a few minutes, then turn it off and turn on the second. Go in. Lit: the second. Dark but warm: the first. Dark and cold: the third.'],
    ['A bat and a ball cost $1.10 together. The bat costs $1 more than the ball. How much is the ball?', '5 cents. The bat is then $1.05, which is exactly $1 more. With a 10-cent ball the total would be $1.20.'],
    ['A patch of lilies doubles in size every day and covers the whole lake on day 48. When did it cover half?', 'On day 47. One more doubling fills the lake.'],
    ['Eight balls look the same, but one is heavier. How do you find it with only two weighings on a balance?', 'Weigh three against three. If they balance, weigh the two that are left. If not, take the heavier three and weigh one of them against another: the heavier one, or the one left out if they balance.'],
    ['Five machines make five parts in five minutes. How long do 100 machines need for 100 parts?', 'Five minutes. Each machine makes one part in five minutes, however many machines there are.'],
    ['Four people must cross a bridge at night with one torch, two at a time at most. They need 1, 2, 5 and 10 minutes, and a pair walks at the slower pace. What is the fastest total?', '17 minutes. 1 and 2 cross (2), 1 returns (1), 5 and 10 cross (10), 2 returns (2), 1 and 2 cross (2). The trick is to send the two slowest together.'],
    ['You have a 3-litre jug, a 5-litre jug and a tap. How do you get exactly 4 litres?', 'Fill the 5 and pour it into the 3, which leaves 2. Empty the 3 and pour the 2 in. Fill the 5 again and top up the 3, which takes 1 litre. The 5 now holds 4.'],
    ['Three doors, one prize. You pick a door. The host, who knows where the prize is, always opens another door with nothing behind it and offers you a switch. Should you?', 'Yes. Your first pick is right one time in three. The other two times the prize is behind the door he left closed, so switching wins two times in three.'],
    ['Roughly how many times does a heart beat in a year?', 'About 37 million. At 70 beats a minute: 70 × 60 × 24 × 365.'],
    ['Imagine folding a sheet of paper 42 times. About how thick would it be?', 'About 440,000 km, which is farther than the Moon. Each fold doubles the thickness: 0.1 mm × 2 to the power of 42.'],
    ['A million seconds is about 12 days. How long is a billion seconds?', 'Almost 32 years.'],
    ['Three boxes are labelled Apples, Oranges and Mixed. Every label is wrong. You may take one fruit from one box. How do you fix all the labels?', 'Take a fruit from the box labelled Mixed. It cannot be mixed, so that fruit tells you what it holds. Of the other two boxes, the one with the label of that fruit holds the other fruit, and the last one is mixed.'],
    ['How many people do you need in a room for a better than even chance that two share a birthday?', '23. What counts is the number of pairs, and 23 people make 253 pairs.'],
    ['How many times a day do the two hands of a clock overlap?', '22. In every 12 hours the minute hand laps the hour hand only 11 times.'],
    ['A snail climbs a 10-metre well. It goes up 3 metres each day and slips back 2 each night. On which day does it get out?', 'Day 8. After seven nights it is at 7 metres, and the next climb of 3 takes it out before it can slip.'],
    ['Two doors, one leads out. Two guards: one always lies, one always tells the truth, and you do not know which. You may ask one guard one question. What do you ask?', '"Which door would the other guard say leads out?" Both guards name the wrong door, so take the other one.'],
    ['100 closed lockers in a row. Person 1 flips every locker, person 2 every second one, person 3 every third, and so on up to 100. How many end up open?', '10. A locker is flipped once for each of its divisors. Only square numbers have an odd number of them: 1, 4, 9, up to 100.'],
    ['How do you cut a round cake into eight equal pieces with three straight cuts?', 'Two cuts from above that cross in the middle, then one flat cut through the side at half the height.'],
    ['You drive to a town at 60 km/h and come back the same way at 30 km/h. What was your average speed?', '40 km/h, not 45. You spend twice as long on the slow half. For 60 km each way: 120 km in 3 hours.'],
  ]
  return makeDeck({
    id: 'think', name: 'Think', newLabel: 'Next question', cards: CARDS,
    extra: () => ({ open: false }), validExtra: s => typeof s.open === 'boolean',
    message: s => s.open ? 'Did you get there another way?' : 'No rush. It can stay with you while you work.',
    controls: (s, set) => s.open ? [] : [makeButton('Show answer', '', () => set({ ...s, open: true }))],
    draw: s => makeCard([['p', CARDS[s.at][0], 'question'], ...(s.open ? [['p', CARDS[s.at][1], 'answer']] : [])]),
  })
})()
