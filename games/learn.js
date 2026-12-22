const learn = (() => {
  const CARDS = [
    ['Jump back to the last branch', 'git switch -', 'The dash means "where I was before". Run it again to return.'],
    ['Add a forgotten file to the last commit', 'git commit --amend --no-edit', 'Stage the file first. This rewrites the commit, so use it before you push.'],
    ['Unstage a file and keep its changes', 'git restore --staged app.js', 'The file leaves the next commit, and your edits stay on disk.'],
    ['See how all branches connect', 'git log --oneline --graph --all', 'One line per commit, with the branches drawn at the side.'],
    ['Put work aside with a name', 'git stash push -m "half-done menu"', 'git stash list shows the names, and git stash pop brings back the latest.'],
    ['Find the commit that broke it', 'git bisect start', 'Mark one bad and one good commit. Git halves the range each time: 1,000 commits take about 10 checks.'],
    ['Review what you are about to commit', 'git diff --staged', 'A plain git diff shows only what is not staged yet.'],
    ['See who last changed a few lines', 'git blame -L 10,20 app.js', 'Only lines 10 to 20, each with its commit, author and date.'],
    ['Find a commit you thought you lost', 'git reflog', 'It lists where HEAD has been on this computer, even after a reset or a deleted branch.'],
    ['Commit only part of a file', 'git add -p', 'Git shows one change at a time and asks whether to stage it.'],
    ['Work on two branches at once', 'git worktree add ../hotfix', 'A second folder on a new branch called hotfix, in the same repository. No stashing needed.'],
    ['Search the commands you have run', 'Ctrl+R', 'In bash and zsh, start typing part of an old command. Press Ctrl+R again for an earlier match.'],
    ['Go back to the previous folder', 'cd -', 'Handy for moving between two folders far apart.'],
    ['Run the last command again', 'sudo !!', 'In bash and zsh, !! stands for the whole previous command. Useful when it needed sudo.'],
    ['Jump to the ends of a command', 'Ctrl+A  /  Ctrl+E', 'Start and end of the line, in most terminals. Ctrl+U clears it.'],
    ['See the output and save it too', 'npm test | tee out.txt', 'tee writes to the file and to the screen. Add -a to append.'],
    ['Find what is using a port', 'lsof -i :3000', 'On macOS and Linux. The PID column is the process to look at.'],
    ['Look at the headers alone', 'curl -I https://example.com', 'It asks for the status and headers without the body.'],
    ['Use the selected element in the console', '$0', 'In the browser DevTools, $0 is the element you last picked in the Elements panel.'],
    ['Print a list as a table', 'console.table(users)', 'An array of objects becomes rows and columns, and you can sort by clicking a header.'],
  ]
  return makeDeck({
    id: 'learn', name: 'Learn', newLabel: 'Next tip', cards: CARDS,
    message: () => 'One small thing to try today.',
    draw: s => makeCard([['h2', CARDS[s.at][0]], ['pre', CARDS[s.at][1]], ['p', CARDS[s.at][2]]]),
  })
})()
