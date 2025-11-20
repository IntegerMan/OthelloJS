class OthelloGame {
    constructor() {
        this.board = [];
        this.currentPlayer = 'white'; // 'white' or 'black'
        this.boardSize = 8;
        this.gameOver = false;
        this.winner = null;
        this.initBoard();
    }

    initBoard() {
        // Initialize empty board
        this.board = Array(this.boardSize).fill(null).map(() => 
            Array(this.boardSize).fill(null)
        );

        // Place initial pieces in center
        const center = this.boardSize / 2;
        this.board[center - 1][center - 1] = 'white';
        this.board[center - 1][center] = 'black';
        this.board[center][center - 1] = 'black';
        this.board[center][center] = 'white';
    }

    getBoard() {
        return this.board.map(row => [...row]);
    }

    getCurrentPlayer() {
        return this.currentPlayer;
    }

    getOpponent() {
        return this.currentPlayer === 'white' ? 'black' : 'white';
    }

    isValidPosition(row, col) {
        return row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize;
    }

    getValidMoves(player) {
        const validMoves = [];
        const opponent = player === 'white' ? 'black' : 'white';

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] !== null) {
                    continue;
                }

                // Check all 8 directions
                const directions = [
                    [-1, -1], [-1, 0], [-1, 1],
                    [0, -1],           [0, 1],
                    [1, -1],  [1, 0],  [1, 1]
                ];

                let canFlip = false;

                for (const [dx, dy] of directions) {
                    if (this.canFlipInDirection(row, col, dx, dy, player, opponent)) {
                        canFlip = true;
                        break;
                    }
                }

                if (canFlip) {
                    validMoves.push([row, col]);
                }
            }
        }

        return validMoves;
    }

    canFlipInDirection(row, col, dx, dy, player, opponent) {
        let r = row + dx;
        let c = col + dy;
        let foundOpponent = false;

        // Must have at least one opponent piece in this direction
        while (this.isValidPosition(r, c) && this.board[r][c] === opponent) {
            foundOpponent = true;
            r += dx;
            c += dy;
        }

        // Must end with player's own piece
        if (foundOpponent && this.isValidPosition(r, c) && this.board[r][c] === player) {
            return true;
        }

        return false;
    }

    getPiecesToFlip(row, col, player) {
        const piecesToFlip = [];
        const opponent = player === 'white' ? 'black' : 'white';
        const directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        for (const [dx, dy] of directions) {
            const flipped = this.getPiecesToFlipInDirection(row, col, dx, dy, player, opponent);
            piecesToFlip.push(...flipped);
        }

        return piecesToFlip;
    }

    getPiecesToFlipInDirection(row, col, dx, dy, player, opponent) {
        const flipped = [];
        let r = row + dx;
        let c = col + dy;
        const tempFlipped = [];

        while (this.isValidPosition(r, c) && this.board[r][c] === opponent) {
            tempFlipped.push([r, c]);
            r += dx;
            c += dy;
        }

        // If we found opponent pieces and ended on player's piece, flip them
        if (tempFlipped.length > 0 && 
            this.isValidPosition(r, c) && 
            this.board[r][c] === player) {
            flipped.push(...tempFlipped);
        }

        return flipped;
    }

    makeMove(row, col, player) {
        if (this.gameOver) {
            return false;
        }

        if (this.board[row][col] !== null) {
            return false;
        }

        const piecesToFlip = this.getPiecesToFlip(row, col, player);
        
        if (piecesToFlip.length === 0) {
            return false;
        }

        // Place the piece
        this.board[row][col] = player;

        // Flip the pieces
        for (const [r, c] of piecesToFlip) {
            this.board[r][c] = player;
        }

        // Switch player
        this.currentPlayer = this.getOpponent();

        // Check if game is over
        this.checkGameOver();

        return true;
    }

    checkGameOver() {
        const whiteMoves = this.getValidMoves('white');
        const blackMoves = this.getValidMoves('black');

        // Game is over if no valid moves for either player
        if (whiteMoves.length === 0 && blackMoves.length === 0) {
            this.gameOver = true;
            this.determineWinner();
            return true;
        }

        // If current player has no moves, skip their turn
        if (this.currentPlayer === 'white' && whiteMoves.length === 0) {
            this.currentPlayer = 'black';
        } else if (this.currentPlayer === 'black' && blackMoves.length === 0) {
            this.currentPlayer = 'white';
        }

        return false;
    }

    determineWinner() {
        let whiteCount = 0;
        let blackCount = 0;

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === 'white') {
                    whiteCount++;
                } else if (this.board[row][col] === 'black') {
                    blackCount++;
                }
            }
        }

        if (whiteCount > blackCount) {
            this.winner = 'white';
        } else if (blackCount > whiteCount) {
            this.winner = 'black';
        } else {
            this.winner = 'tie';
        }
    }

    getScore() {
        let whiteCount = 0;
        let blackCount = 0;

        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === 'white') {
                    whiteCount++;
                } else if (this.board[row][col] === 'black') {
                    blackCount++;
                }
            }
        }

        return { white: whiteCount, black: blackCount };
    }

    reset() {
        this.board = [];
        this.currentPlayer = 'white';
        this.gameOver = false;
        this.winner = null;
        this.initBoard();
    }
}

// Export for Node.js (testing)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OthelloGame;
}

