class OthelloApp {
    constructor() {
        this.game = new OthelloGame();
        this.ai = new OthelloAI('medium');
        this.boardElement = document.getElementById('game-board');
        this.whiteScoreElement = document.getElementById('white-score');
        this.blackScoreElement = document.getElementById('black-score');
        this.currentPlayerElement = document.getElementById('current-player');
        this.gameStatusElement = document.getElementById('game-status');
        this.newGameBtn = document.getElementById('new-game-btn');
        
        this.aiThinking = false;
        this.hoveredCell = null;
        this.highlightedPieces = [];
        this.init();
    }

    init() {
        this.renderBoard();
        this.updateScore();
        this.updateCurrentPlayer();
        
        this.newGameBtn.addEventListener('click', () => {
            this.newGame();
        });
    }

    renderBoard() {
        // Clear hover state before re-rendering
        this.clearHoverState();
        
        this.boardElement.innerHTML = '';
        
        const validMoves = this.game.getCurrentPlayer() === 'white' 
            ? this.game.getValidMoves('white')
            : [];

        for (let row = 0; row < this.game.boardSize; row++) {
            for (let col = 0; col < this.game.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                const piece = this.game.board[row][col];
                const isValidMove = validMoves.some(([r, c]) => r === row && c === col);

                if (piece !== null) {
                    cell.classList.add('occupied');
                    const pieceElement = document.createElement('div');
                    pieceElement.className = `piece ${piece}`;
                    cell.appendChild(pieceElement);
                } else if (isValidMove && this.game.getCurrentPlayer() === 'white' && !this.aiThinking) {
                    cell.classList.add('valid-move');
                }

                // Always add click listener for empty cells or valid moves when it's player's turn
                if (!this.aiThinking && !this.game.gameOver) {
                    if (this.game.getCurrentPlayer() === 'white') {
                        cell.addEventListener('click', () => this.handleCellClick(row, col));
                        
                        // Add hover handlers for valid moves
                        if (isValidMove) {
                            cell.addEventListener('mouseenter', () => this.handleCellHover(row, col));
                            cell.addEventListener('mouseleave', () => this.handleCellLeave());
                        }
                    }
                }

                this.boardElement.appendChild(cell);
            }
        }
    }

    handleCellClick(row, col) {
        if (this.aiThinking || this.game.gameOver) {
            return;
        }

        if (this.game.getCurrentPlayer() !== 'white') {
            return;
        }

        // Check if this is a valid move
        const validMoves = this.game.getValidMoves('white');
        const isValidMove = validMoves.some(([r, c]) => r === row && c === col);
        
        if (!isValidMove) {
            // Not a valid move, do nothing
            return;
        }

        const success = this.game.makeMove(row, col, 'white');
        
        if (success) {
            this.renderBoard();
            this.updateScore();
            this.updateCurrentPlayer();
            this.checkGameOver();

            if (!this.game.gameOver && this.game.getCurrentPlayer() === 'black') {
                // AI's turn
                this.aiMove();
            }
        }
    }

    async aiMove() {
        this.aiThinking = true;
        this.updateCurrentPlayer();
        
        // Small delay for better UX
        await new Promise(resolve => setTimeout(resolve, 500));

        const move = this.ai.getBestMove(this.game);
        
        if (move) {
            const [row, col] = move;
            this.game.makeMove(row, col, 'black');
            
            // Animate the AI move
            this.animateMove(row, col, 'black');
            
            await new Promise(resolve => setTimeout(resolve, 600));
            
            // Set aiThinking to false before rendering so valid moves are shown
            this.aiThinking = false;
            
            this.renderBoard();
            this.updateScore();
            this.updateCurrentPlayer();
            this.checkGameOver();
        } else {
            // AI has no valid moves, check if game is over
            this.aiThinking = false;
            this.game.checkGameOver();
            this.updateCurrentPlayer();
            this.checkGameOver();
            this.renderBoard();
        }
    }

    animateMove(row, col, player) {
        const cells = this.boardElement.querySelectorAll('.cell');
        const cellIndex = row * this.game.boardSize + col;
        const cell = cells[cellIndex];
        
        if (cell) {
            const piece = document.createElement('div');
            piece.className = `piece ${player}`;
            cell.appendChild(piece);
            
            // Animate flipping pieces
            const piecesToFlip = this.game.getPiecesToFlip(row, col, player);
            piecesToFlip.forEach(([r, c]) => {
                const flipCellIndex = r * this.game.boardSize + c;
                const flipCell = cells[flipCellIndex];
                if (flipCell) {
                    const flipPiece = flipCell.querySelector('.piece');
                    if (flipPiece) {
                        flipPiece.classList.add('flipping');
                        setTimeout(() => {
                            flipPiece.className = `piece ${player}`;
                            flipPiece.classList.remove('flipping');
                        }, 200);
                    }
                }
            });
        }
    }

    updateScore() {
        const score = this.game.getScore();
        this.whiteScoreElement.textContent = score.white;
        this.blackScoreElement.textContent = score.black;
    }

    updateCurrentPlayer() {
        if (this.game.gameOver) {
            this.currentPlayerElement.textContent = 'Game Over';
            return;
        }

        if (this.aiThinking) {
            this.currentPlayerElement.textContent = 'AI is thinking...';
        } else if (this.game.getCurrentPlayer() === 'white') {
            this.currentPlayerElement.textContent = 'Your turn (White)';
        } else {
            this.currentPlayerElement.textContent = 'AI\'s turn (Black)';
        }
    }

    checkGameOver() {
        if (this.game.gameOver) {
            let message = '';
            
            if (this.game.winner === 'white') {
                message = '🎉 You Win! 🎉';
            } else if (this.game.winner === 'black') {
                message = '😔 AI Wins! 😔';
            } else {
                message = '🤝 It\'s a Tie! 🤝';
            }

            const score = this.game.getScore();
            message += ` (White: ${score.white}, Black: ${score.black})`;
            
            this.gameStatusElement.textContent = message;
            this.gameStatusElement.className = 'game-status winner';
            this.currentPlayerElement.textContent = 'Game Over';
        } else {
            this.gameStatusElement.textContent = '';
            this.gameStatusElement.className = 'game-status';
        }
    }

    handleCellHover(row, col) {
        if (this.aiThinking || this.game.gameOver || this.game.getCurrentPlayer() !== 'white') {
            return;
        }

        // Clear previous hover state
        this.clearHoverState();

        // Get pieces that would be flipped
        const piecesToFlip = this.game.getPiecesToFlip(row, col, 'white');
        
        if (piecesToFlip.length === 0) {
            return;
        }

        // Calculate score change (1 for the new piece + pieces to flip)
        const scoreChange = 1 + piecesToFlip.length;

        // Highlight the hovered cell with score
        const cellIndex = row * this.game.boardSize + col;
        const cells = this.boardElement.querySelectorAll('.cell');
        const hoveredCell = cells[cellIndex];
        
        if (hoveredCell) {
            hoveredCell.classList.add('hovered-move');
            const scoreDisplay = document.createElement('div');
            scoreDisplay.className = 'score-change';
            scoreDisplay.textContent = `+${scoreChange}`;
            hoveredCell.appendChild(scoreDisplay);
            this.hoveredCell = hoveredCell;
        }

        // Highlight pieces that would be captured in purple
        piecesToFlip.forEach(([r, c]) => {
            const flipCellIndex = r * this.game.boardSize + c;
            const flipCell = cells[flipCellIndex];
            if (flipCell) {
                const piece = flipCell.querySelector('.piece');
                if (piece) {
                    piece.classList.add('capturable');
                    this.highlightedPieces.push(piece);
                }
            }
        });
    }

    handleCellLeave() {
        this.clearHoverState();
    }

    clearHoverState() {
        // Remove score display from hovered cell
        if (this.hoveredCell) {
            this.hoveredCell.classList.remove('hovered-move');
            const scoreDisplay = this.hoveredCell.querySelector('.score-change');
            if (scoreDisplay) {
                scoreDisplay.remove();
            }
            this.hoveredCell = null;
        }

        // Remove purple highlighting from pieces
        this.highlightedPieces.forEach(piece => {
            piece.classList.remove('capturable');
        });
        this.highlightedPieces = [];
    }

    newGame() {
        this.game.reset();
        this.aiThinking = false;
        this.clearHoverState();
        this.renderBoard();
        this.updateScore();
        this.updateCurrentPlayer();
        this.checkGameOver();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new OthelloApp();
});

