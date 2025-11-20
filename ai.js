// In browser, OthelloGame will be available globally from game.js script tag
// In Node.js, we'll require it in cloneGame method when needed

class OthelloAI {
    constructor(difficulty = 'medium') {
        this.difficulty = difficulty;
        this.maxDepth = difficulty === 'hard' ? 5 : difficulty === 'medium' ? 3 : 2;
    }

    getBestMove(game) {
        const validMoves = game.getValidMoves('black');
        
        if (validMoves.length === 0) {
            return null;
        }

        if (this.difficulty === 'easy') {
            // Random move
            return validMoves[Math.floor(Math.random() * validMoves.length)];
        }

        // For medium and hard: choose move that maximizes black's piece count
        let bestMoves = [];
        let maxBlackCount = -1;

        for (const [row, col] of validMoves) {
            const gameCopy = this.cloneGame(game);
            gameCopy.makeMove(row, col, 'black');
            
            // Get the score after this move
            const score = gameCopy.getScore();
            const blackCount = score.black;

            if (blackCount > maxBlackCount) {
                // Found a better move
                maxBlackCount = blackCount;
                bestMoves = [[row, col]];
            } else if (blackCount === maxBlackCount) {
                // Tie with current best, add to candidates
                bestMoves.push([row, col]);
            }
        }

        // Randomly choose from the best moves (moves that result in max piece count)
        if (bestMoves.length === 0) {
            // Fallback (shouldn't happen, but just in case)
            return validMoves[Math.floor(Math.random() * validMoves.length)];
        }

        return bestMoves[Math.floor(Math.random() * bestMoves.length)];
    }

    minimax(game, depth, isMaximizing, alpha, beta) {
        // Terminal conditions
        if (depth === 0 || game.gameOver) {
            return this.evaluateBoard(game);
        }

        const player = isMaximizing ? 'black' : 'white';
        const validMoves = game.getValidMoves(player);

        if (validMoves.length === 0) {
            // No moves available, switch player
            const opponent = isMaximizing ? 'white' : 'black';
            const opponentMoves = game.getValidMoves(opponent);
            
            if (opponentMoves.length === 0) {
                // Game over
                return this.evaluateBoard(game);
            }
            
            // Continue with opponent's turn
            return this.minimax(game, depth - 1, !isMaximizing, alpha, beta);
        }

        if (isMaximizing) {
            let maxValue = -Infinity;
            
            for (const [row, col] of validMoves) {
                const gameCopy = this.cloneGame(game);
                gameCopy.makeMove(row, col, 'black');
                
                const value = this.minimax(gameCopy, depth - 1, false, alpha, beta);
                maxValue = Math.max(maxValue, value);
                alpha = Math.max(alpha, value);
                
                if (beta <= alpha) {
                    break; // Alpha-beta pruning
                }
            }
            
            return maxValue;
        } else {
            let minValue = Infinity;
            
            for (const [row, col] of validMoves) {
                const gameCopy = this.cloneGame(game);
                gameCopy.makeMove(row, col, 'white');
                
                const value = this.minimax(gameCopy, depth - 1, true, alpha, beta);
                minValue = Math.min(minValue, value);
                beta = Math.min(beta, value);
                
                if (beta <= alpha) {
                    break; // Alpha-beta pruning
                }
            }
            
            return minValue;
        }
    }

    evaluateBoard(game) {
        const score = game.getScore();
        let evaluation = score.black - score.white;

        // Position-based evaluation (corner and edge pieces are valuable)
        const cornerValue = 20;
        const edgeValue = 5;
        const centerValue = 3;

        for (let row = 0; row < game.boardSize; row++) {
            for (let col = 0; col < game.boardSize; col++) {
                const piece = game.board[row][col];
                
                if (piece === null) continue;

                let positionValue = 0;
                
                // Corners
                if ((row === 0 || row === game.boardSize - 1) && 
                    (col === 0 || col === game.boardSize - 1)) {
                    positionValue = cornerValue;
                }
                // Edges (but not corners)
                else if (row === 0 || row === game.boardSize - 1 || 
                         col === 0 || col === game.boardSize - 1) {
                    positionValue = edgeValue;
                }
                // Center area
                else if (row >= 2 && row <= 5 && col >= 2 && col <= 5) {
                    positionValue = centerValue;
                }

                if (piece === 'black') {
                    evaluation += positionValue;
                } else {
                    evaluation -= positionValue;
                }
            }
        }

        // Mobility (number of valid moves)
        const blackMoves = game.getValidMoves('black').length;
        const whiteMoves = game.getValidMoves('white').length;
        evaluation += (blackMoves - whiteMoves) * 2;

        return evaluation;
    }

    cloneGame(game) {
        // In browser: OthelloGame is global from script tag
        // In Node.js: require it
        let GameClass;
        if (typeof OthelloGame !== 'undefined') {
            GameClass = OthelloGame;
        } else if (typeof require !== 'undefined') {
            GameClass = require('./game.js');
        } else {
            throw new Error('OthelloGame not available');
        }
        
        const cloned = new GameClass();
        cloned.board = game.getBoard();
        cloned.currentPlayer = game.getCurrentPlayer();
        cloned.gameOver = game.gameOver;
        cloned.winner = game.winner;
        return cloned;
    }
}

// Export for Node.js (testing)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OthelloAI;
}

