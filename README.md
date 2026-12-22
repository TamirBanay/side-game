# Side Game

Five calm puzzle games for the moments when you are waiting for something else.

**[Play it here](https://tamirbanay.github.io/side-game/)**

## Why

The idea came from waiting for an AI assistant to finish a reply. A wait like that can last a few seconds or several minutes, so most games fit it badly: they run on a clock, or they punish you for leaving.

Side Game is built to be interrupted:

- **No timers.** Nothing moves until you do.
- **Saved after every move.** Close the tab mid-game and pick up where you left off.
- **Each game is saved separately.** Switch between them without losing progress.

It also helps you get back to work, which is the harder part of a wait:

- **A note to yourself.** Above the game, write what you will do when the answer arrives. It stays in view while you play.
- **A gentle reminder.** After a number of moves, or when a game ends, the note's label asks whether the answer is ready. There is no sound or pop-up, and the game goes on. The page cannot tell when your answer has really arrived.
- **A break without a game.** The last button suggests one small thing to do away from the screen, such as looking into the distance or drinking some water.

There are no streaks, leaderboards or notifications, on purpose. They would make this one more thing to escape to.

Keep it open in a browser tab or in a narrow window next to your work.

## The games

The interface is in Hebrew.

| Game | Goal | How to play |
| --- | --- | --- |
| **2048** | Merge equal tiles into bigger ones | Arrow keys, drag on the board, or the on-screen arrows |
| **Sudoku** | Fill the grid with no repeats in any row, column or box | Pick a cell, then type a number or use the number pad |
| **Minesweeper** | Open every safe cell on a 9×9 board with 10 mines | Click to open; right-click or press `F` to flag |
| **Memory** | Find all eight pairs in as few tries as possible | Flip two cards at a time |
| **15 Puzzle** | Put the tiles in order from 1 to 15 | Click a tile or use the arrow keys |

A few details:

- **Sudoku** puzzles are generated in the browser, and each has exactly one solution. Notes mode (הערות) records small candidate numbers, and repeated numbers are marked.
- **Minesweeper** never puts a mine on or next to your first click. Clicking an open number with all its flags placed opens the cells around it. There is also a flag mode button for touch screens.
- **Memory** leaves two mismatched cards face up until your next click, so you can look for as long as you like.
- **15 Puzzle** boards are shuffled with legal moves only, so they can always be solved.

### Undo

2048, Sudoku and 15 Puzzle keep up to 50 steps of undo (ביטול). In every game, undo also brings back the previous game if you press New game (משחק חדש) by mistake, as long as you have not made a move in the new one.

## Your data

Progress and your note are stored in your browser's `localStorage`. The page has no accounts, analytics or server of its own, and it does not send your games or your note anywhere. This also means that progress does not follow you to another browser or computer, and clearing the site's data erases it.

## Run it locally

There is nothing to install or build.

```bash
git clone https://github.com/TamirBanay/side-game.git
```

Then open `index.html` in a browser. To serve it from a local address instead, run this inside the folder and open `http://localhost:8000`:

```bash
python3 -m http.server 8000
```

## How it is built

Plain HTML, CSS and JavaScript, with no dependencies. It follows the system's light or dark theme.

```
index.html      Page structure and script order
style.css       Layout, themes and the look of each game
app.js          Game switcher, saving, undo and keyboard handling
games/          One file per game, plus pause.js for the break (2048.js also holds the shared helpers)
```

### Adding a game

Each game is one object with plain JSON state that is never changed in place. `app.js` handles saving, undo and switching.

1. Create `games/my-game.js`:

   ```js
   const myGame = {
     id: 'my-game',            // used in the storage key
     name: 'My game',          // shown on the button
     undoable: true,           // optional: keep a history of moves
     fresh: previous => ({ count: 0 }),
     valid: state => !!state && Number.isInteger(state.count),
     stats: state => [['Count', state.count]],
     message: state => 'Press the button.',
     draw: (state, set) =>
       makeButton(state.count, 'Add one', () => set({ ...state, count: state.count + 1 })),
   }
   ```

2. Load it in `index.html`, after `games/2048.js` and before `app.js`.
3. Add `myGame` to the `GAMES` list at the top of `app.js`.

`valid` checks a saved game before it is loaded; if it returns `false`, a new game starts. Games can also define `key` for keyboard input, `controls` for buttons under the board, `restore` to adjust a state after undo, and `isOver` and `nudgeAfter` (a number of moves) to time the reminder.
