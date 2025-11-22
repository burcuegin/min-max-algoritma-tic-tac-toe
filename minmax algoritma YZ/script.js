
// Oyun Durumu
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let gameMode = 'humanVsAi';
let difficulty = 'medium';
let algorithm = 'minimax';
let moveHistory = [];
let correctMoves = 0;
let moveCount = 0;

// DOM Elementleri
const cells = document.querySelectorAll('.cell');
const turnText = document.getElementById('turnText');
const correctMovesEl = document.getElementById('correctMoves');
const timeElapsedEl = document.getElementById('timeElapsed');
const moveCountEl = document.getElementById('moveCount');

// Mod Seçimi
document.getElementById('humanVsAi').addEventListener('click', () => {
    setGameMode('humanVsAi');
});
document.getElementById('aiVsAi').addEventListener('click', () => {
    setGameMode('aiVsAi');
});
document.getElementById('humanVsHuman').addEventListener('click', () => {
    setGameMode('humanVsHuman');
});

// Zorluk Seçimi
document.getElementById('easy').addEventListener('click', () => {
    setDifficulty('easy');
});
document.getElementById('medium').addEventListener('click', () => {
    setDifficulty('medium');
});
document.getElementById('hard').addEventListener('click', () => {
    setDifficulty('hard');
});

// Algoritma Seçimi
document.getElementById('minimax').addEventListener('click', () => {
    setAlgorithm('minimax');
});
document.getElementById('alphabeta').addEventListener('click', () => {
    setAlgorithm('alphabeta');
});

// Kontrol Butonları
document.getElementById('newGameBtn').addEventListener('click', resetGame);
document.getElementById('undoBtn').addEventListener('click', undoMove);
document.getElementById('scoreBtn').addEventListener('click', resetScore);

// Hücre Tıklama
cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
});

function setGameMode(mode) {
    gameMode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    resetGame();
}

function setDifficulty(diff) {
    difficulty = diff;
    document.querySelectorAll('.diff-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function setAlgorithm(algo) {
    algorithm = algo;
    document.querySelectorAll('.algo-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function handleCellClick(e) {
    const index = e.target.dataset.index;
    
    if (board[index] !== '' || !gameActive) return;
    
    if (gameMode === 'humanVsHuman') {
        makeMove(index, currentPlayer);
    } else if (gameMode === 'humanVsAi' && currentPlayer === 'X') {
        makeMove(index, currentPlayer);
    }
}

function makeMove(index, player) {
    moveHistory.push([...board]);
    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add('taken');
    moveCount++;
    moveCountEl.textContent = moveCount;
    
    const result = checkWinner();
    if (result) {
        endGame(result);
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateTurnText();
    
    if (gameMode === 'humanVsAi' && currentPlayer === 'O') {
        setTimeout(aiMove, 500);
    } else if (gameMode === 'aiVsAi') {
        setTimeout(aiMove, 1000);
    }
}

function aiMove() {
    if (!gameActive) return;
    
    let move;
    const startTime = performance.now();
    
    if (difficulty === 'easy') {
        move = getRandomMove();
    } else if (difficulty === 'medium') {
        move = Math.random() < 0.5 ? getBestMove() : getRandomMove();
    } else {
        move = getBestMove();
    }
    
    const endTime = performance.now();
    timeElapsedEl.textContent = Math.round(endTime - startTime);
    
    if (move !== null) {
        makeMove(move, currentPlayer);
    }
}

function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = null;
    
    for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
            board[i] = currentPlayer;
            let score;
            
            if (algorithm === 'alphabeta') {
                score = alphaBeta(board, 0, false, -Infinity, Infinity);
            } else {
                score = minimax(board, 0, false);
            }
            
            board[i] = '';
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }
    
    correctMoves++;
    correctMovesEl.textContent = correctMoves;
    return bestMove;
}

function minimax(newBoard, depth, isMaximizing) {
    const result = checkWinnerForBoard(newBoard);
    
    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (isBoardFull(newBoard)) return 0;
    
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = 'O';
                let score = minimax(newBoard, depth + 1, false);
                newBoard[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = 'X';
                let score = minimax(newBoard, depth + 1, true);
                newBoard[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function alphaBeta(newBoard, depth, isMaximizing, alpha, beta) {
    const result = checkWinnerForBoard(newBoard);
    
    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (isBoardFull(newBoard)) return 0;
    
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = 'O';
                let score = alphaBeta(newBoard, depth + 1, false, alpha, beta);
                newBoard[i] = '';
                bestScore = Math.max(score, bestScore);
                alpha = Math.max(alpha, bestScore);
                if (beta <= alpha) break; // Beta kesme
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (newBoard[i] === '') {
                newBoard[i] = 'X';
                let score = alphaBeta(newBoard, depth + 1, true, alpha, beta);
                newBoard[i] = '';
                bestScore = Math.min(score, bestScore);
                beta = Math.min(beta, bestScore);
                if (beta <= alpha) break; // Alpha kesme
            }
        }
        return bestScore;
    }
}

function getRandomMove() {
    const availableMoves = [];
    for (let i = 0; i < 9; i++) {
        if (board[i] === '') availableMoves.push(i);
    }
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

function checkWinner() {
    return checkWinnerForBoard(board);
}

function checkWinnerForBoard(b) {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];
    
    for (let pattern of winPatterns) {
        const [a, b_idx, c] = pattern;
        if (b[a] && b[a] === b[b_idx] && b[a] === b[c]) {
            if (board === b) {
                pattern.forEach(index => cells[index].classList.add('winner'));
            }
            return b[a];
        }
    }
    
    if (isBoardFull(b)) return 'draw';
    return null;
}

function isBoardFull(b) {
    return b.every(cell => cell !== '');
}

function endGame(result) {
    gameActive = false;
    if (result === 'draw') {
        turnText.textContent = 'Berabere!';
    } else {
        turnText.textContent = `${result} Kazandı!`;
    }
}

function updateTurnText() {
    if (gameMode === 'humanVsHuman') {
        turnText.textContent = `Sıra: ${currentPlayer}`;
    } else if (gameMode === 'humanVsAi') {
        turnText.textContent = currentPlayer === 'X' ? 'Sizin Sıranız (X)' : 'YZ Düşünüyor (O)';
    } else {
        turnText.textContent = `YZ Düşünüyor (${currentPlayer})`;
    }
}

function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    moveHistory = [];
    moveCount = 0;
    moveCountEl.textContent = '0';
    timeElapsedEl.textContent = '0';
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('taken', 'winner');
    });
    
    updateTurnText();
    
    if (gameMode === 'aiVsAi') {
        setTimeout(aiMove, 1000);
    }
}

function undoMove() {
    if (moveHistory.length === 0) return;
    
    board = moveHistory.pop();
    moveCount--;
    moveCountEl.textContent = moveCount;
    
    cells.forEach((cell, index) => {
        cell.textContent = board[index];
        if (board[index] === '') {
            cell.classList.remove('taken');
        }
    });
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    gameActive = true;
    updateTurnText();
}

function resetScore() {
    correctMoves = 0;
    correctMovesEl.textContent = '0';
}

// Başlangıç
updateTurnText();
