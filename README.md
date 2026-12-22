# Side Game

Seven calm games for the moments when you are waiting for something else.

**[Play it here](https://tamirbanay.github.io/side-game/)**

## Why

The idea came from waiting for an AI assistant to finish a reply. A wait like that can last a few seconds or several minutes, so most games fit it badly: they run on a clock, or they punish you for leaving.

Side Game is built to be interrupted:

- **No timers.** Nothing moves until you do.
- **Saved after every move.** Close the tab mid-game and pick up where you left off.
- **Each game is saved separately.** Switch between them without losing progress.

It also helps you stay at the screen and get back to work:

- **It tells you when the answer is ready.** Run it on your own computer and a line above the game follows Claude Code: working, ready, or waiting for you. See [Know when Claude is done](#know-when-claude-is-done).
- **Short focus exercises.** In Order and Odd One Out take a minute or two and keep your eyes on the board.
- **Something to think about.** Riddles, short code questions and practical tips, 20 of each. None repeats until you have seen them all.
- **A break without a game.** The last button suggests one small thing to do in your chair, such as slow breaths or loosening your shoulders.

There are no streaks, leaderboards or notifications, on purpose. They would make this one more thing to escape to.

Keep it open in a browser tab or in a narrow window next to your work.

## The games

| Game | Goal | How to play |
| --- | --- | --- |
| **2048** | Merge equal tiles into bigger ones | Arrow keys, drag on the board, or the on-screen arrows |
| **Sudoku** | Fill the grid with no repeats in any row, column or box | Pick a cell, then type a number or use the number pad |
| **Minesweeper** | Open every safe cell on a 9×9 board with 10 mines | Click to open; right-click or press `F` to flag |
| **Memory** | Find all eight pairs in as few tries as possible | Flip two cards at a time |
| **15 Puzzle** | Put the tiles in order from 1 to 15 | Click a tile or use the arrow keys |
| **In Order** | Find the numbers from 1 to 25 on a mixed-up board | Click them one after the other |
| **Odd One Out** | Find the line that leans differently, for ten rounds | Click it; the difference gets smaller each round |

There are also three decks of cards:

| Deck | What you get |
| --- | --- |
| **Think** | A riddle or an estimate, with the answer behind a button |
| **Read Code** | A few lines of JavaScript or Python: what do they print? Pick one of four answers and see why |
| **Learn** | One small tip for git, the terminal or the browser's developer tools |

A few details:

- **Sudoku** puzzles are generated in the browser, and each has exactly one solution. Notes mode records small candidate numbers, and repeated numbers are marked.
- **Minesweeper** never puts a mine on or next to your first click. Clicking an open number with all its flags placed opens the cells around it. There is also a flag mode button for touch screens.
- **Memory** leaves two mismatched cards face up until your next click, so you can look for as long as you like.
- **15 Puzzle** boards are shuffled with legal moves only, so they can always be solved.

### Undo

2048, Sudoku and 15 Puzzle keep up to 50 steps of undo. In every game, undo also brings back the previous game if you press New game by mistake, as long as you have not made a move in the new one.

## Your data

Progress is stored in your browser's `localStorage`. The page has no accounts or analytics, and it does not send your games anywhere. This also means that progress does not follow you to another browser or computer, and clearing the site's data erases it.

## Run it locally

There is nothing to install or build.

```bash
git clone https://github.com/TamirBanay/side-game.git
```

Then open `index.html` in a browser.

### Know when Claude is done

This needs Python 3 and Claude Code on the same computer. Run this inside the folder and open `http://localhost:4827`:

```bash
python3 server.py
```

When a reply is finished, the line above the game says so, the board gets a bright border and the tab's title changes. There is no sound, and the game goes on.

- `server.py` reads the end of Claude Code's session logs in `~/.claude/projects` to see whether a reply is still being written. It passes only that state to the page, never any text, and it listens on your computer only.
- It follows every Claude Code session that was active in the last hour, so the line can be about another session.
- It can tell when Claude asks you a question, but not when it waits for a permission.
- The log format is internal to Claude Code and may change in a later version.
- The public page cannot do this, since a website has no access to those logs.

## How it is built

Plain HTML, CSS and JavaScript, plus one optional Python file, with no dependencies. It follows the system's light or dark theme.

```
index.html      Page structure and script order
style.css       Layout, themes and the look of each game
app.js          Game switcher, saving, undo and keyboard handling
server.py       Optional local server that reports when Claude Code is done
games/          One file per game or deck, plus pause.js for the break and cards.js for the decks (2048.js also holds the shared helpers)
```

### Adding a question or a tip

Add it at the end of the `CARDS` list in `games/think.js`, `games/code.js` or `games/learn.js`. Saved progress points at cards by number, so do not reorder them. In `code.js` the first option is the right one, and the page mixes the order.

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

When you publish a change, raise the `?v=` number on every file in `index.html`. Otherwise browsers may keep using the old files for a few minutes.

`valid` checks a saved game before it is loaded; if it returns `false`, a new game starts. Games can also define `key` for keyboard input, `controls` for buttons under the board, and `restore` to adjust a state after undo.
