const boxes = Array.from(document.querySelectorAll('.box'));
const boxTexts = Array.from(document.querySelectorAll('.box-text'));
const info = document.querySelector('.info');
const resetButton = document.querySelector('#reset');
const nextGameButton = document.querySelector('#next-game');
const excited = document.querySelector('.excited');
const seriesOptions = Array.from(document.querySelectorAll('.series-option[data-games]'));
const customSeriesButton = document.querySelector('#custom-series');
const customSeriesForm = document.querySelector('#custom-series-form');
const customGamesInput = document.querySelector('#custom-games');
const matchScore = document.querySelector('#match-score');
const moveSound = new Audio('assets/ting.mp3');
const backgroundMusic = new Audio('assets/music.mp3');
const gameOverSound = new Audio('assets/gameover.mp3');
const victorySound = new Audio('assets/victory.mp3');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.2;

const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

let board = ['', '', '', '', '', '', '', '', ''];
let turn = 'X';
let gameOver = false;
let musicStarted = false;
let totalGames = 3;
let gamesPlayed = 0;
let wins = { X: 0, O: 0 };

function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch((error) => {
        console.warn('Could not play game audio:', error);
    });
}

function playTurn(index) {
    if (gameOver || board[index]) return;

    if (!musicStarted) {
        musicStarted = true;
        playSound(backgroundMusic);
    }

    board[index] = turn;
    boxTexts[index].textContent = turn;
    boxes[index].setAttribute('aria-label', `Cell ${index + 1}: ${turn}`);

    const winner = getWinner();
    if (winner) {
        finishGame(turn, winner);
        playSound(victorySound);
        return;
    }

    if (board.every(Boolean)) {
        finishGame(null);
        playSound(gameOverSound);
        return;
    }

    playSound(moveSound);
    turn = turn === 'X' ? 'O' : 'X';
    info.textContent = `Player ${turn}'s turn`;
}

function getWinner() {
    for (const line of winningLines) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return line;
        }
    }
    return null;
}

function finishGame(roundWinner, winningLine = null) {
    gameOver = true;
    gamesPlayed += 1;
    if (roundWinner) wins[roundWinner] += 1;
    boxes.forEach((box) => box.disabled = true);

    if (winningLine) {
        winningLine.forEach((index) => boxes[index].classList.add('win'));
        excited.classList.add('show');
    }

    const seriesWinner = wins.X > wins.O ? 'X' : wins.O > wins.X ? 'O' : null;
    const seriesFinished = wins.X > totalGames / 2 || wins.O > totalGames / 2 || gamesPlayed >= totalGames;
    if (seriesFinished) {
        info.textContent = seriesWinner
            ? `Player ${seriesWinner} wins the series!`
            : 'The series is tied!';
        nextGameButton.hidden = true;
    } else {
        info.textContent = roundWinner
            ? `Player ${roundWinner} wins this game!`
            : 'This game is a draw!';
        nextGameButton.hidden = false;
    }
    updateMatchScore();
}

function resetBoard() {
    board = ['', '', '', '', '', '', '', '', ''];
    turn = 'X';
    gameOver = false;
    boxTexts.forEach((text) => text.textContent = '');
    boxes.forEach((box, index) => {
        box.disabled = false;
        box.classList.remove('win');
        box.setAttribute('aria-label', `Cell ${index + 1}`);
    });
    excited.classList.remove('show');
    info.textContent = "Player X's turn";
    nextGameButton.hidden = true;
}

function updateMatchScore() {
    const format = totalGames === 3 ? 'Best of 3' : totalGames === 5 ? 'Best of 5' : `Custom · ${totalGames} games`;
    const gamesLabel = gameOver && nextGameButton.hidden
        ? `Finished after ${gamesPlayed} of ${totalGames}`
        : `Game ${gamesPlayed + 1} of ${totalGames}`;
    matchScore.textContent = `${format} · X ${wins.X} – ${wins.O} O · ${gamesLabel}`;
}

function startSeries(numberOfGames) {
    totalGames = numberOfGames;
    gamesPlayed = 0;
    wins = { X: 0, O: 0 };
    resetBoard();
    seriesOptions.forEach((option) => {
        const selected = Number(option.dataset.games) === totalGames;
        option.classList.toggle('active', selected);
        option.setAttribute('aria-pressed', String(selected));
    });
    const isCustom = ![3, 5].includes(totalGames);
    customSeriesButton.classList.toggle('active', isCustom);
    customSeriesButton.setAttribute('aria-pressed', String(isCustom));
    customSeriesForm.hidden = !isCustom;
    updateMatchScore();
}

boxes.forEach((box, index) => {
    box.addEventListener('click', () => playTurn(index));
});

seriesOptions.forEach((option) => {
    option.addEventListener('click', () => startSeries(Number(option.dataset.games)));
});

customSeriesButton.addEventListener('click', () => {
    seriesOptions.forEach((option) => {
        option.classList.remove('active');
        option.setAttribute('aria-pressed', 'false');
    });
    customSeriesButton.classList.add('active');
    customSeriesButton.setAttribute('aria-pressed', 'true');
    customSeriesForm.hidden = false;
    customGamesInput.focus();
});

customSeriesForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!customGamesInput.reportValidity()) return;
    startSeries(Number(customGamesInput.value));
});

nextGameButton.addEventListener('click', resetBoard);
resetButton.addEventListener('click', () => startSeries(totalGames));

updateMatchScore();