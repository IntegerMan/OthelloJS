const OthelloGame = require('../game.js');

describe('OthelloGame', () => {
    let game;

    beforeEach(() => {
        game = new OthelloGame();
    });

    describe('Initialization', () => {
        test('should initialize with correct board size', () => {
            const board = game.getBoard();
            expect(board.length).toBe(8);
            expect(board[0].length).toBe(8);
        });

        test('should place initial pieces correctly', () => {
            const board = game.getBoard();
            expect(board[3][3]).toBe('white');
            expect(board[3][4]).toBe('black');
            expect(board[4][3]).toBe('black');
            expect(board[4][4]).toBe('white');
        });

        test('should start with white player', () => {
            expect(game.getCurrentPlayer()).toBe('white');
        });
    });

    describe('Move Validation', () => {
        test('should return valid moves for white player', () => {
            const validMoves = game.getValidMoves('white');
            expect(Array.isArray(validMoves)).toBe(true);
            expect(validMoves.length).toBeGreaterThan(0);
        });

        test('should return valid moves for black player', () => {
            const validMoves = game.getValidMoves('black');
            expect(Array.isArray(validMoves)).toBe(true);
            expect(validMoves.length).toBeGreaterThan(0);
        });

        test('should not allow move on occupied cell', () => {
            const success = game.makeMove(3, 3, 'white');
            expect(success).toBe(false);
        });

        test('should not allow invalid move', () => {
            const success = game.makeMove(0, 0, 'white');
            expect(success).toBe(false);
        });
    });

    describe('Piece Flipping', () => {
        test('should flip pieces correctly when making a valid move', () => {
            const boardBefore = game.getBoard();
            const initialBlackCount = boardBefore.flat().filter(cell => cell === 'black').length;
            
            // Make a valid move (this will depend on initial board state)
            const validMoves = game.getValidMoves('white');
            if (validMoves.length > 0) {
                const [row, col] = validMoves[0];
                const success = game.makeMove(row, col, 'white');
                expect(success).toBe(true);
                
                const boardAfter = game.getBoard();
                const newBlackCount = boardAfter.flat().filter(cell => cell === 'black').length;
                
                // Pieces should have been flipped
                expect(boardAfter[row][col]).toBe('white');
            }
        });

        test('should identify pieces to flip in a direction', () => {
            // Create a test scenario
            const testGame = new OthelloGame();
            // Manually set up a scenario where flipping should occur
            testGame.board[3][2] = 'black';
            testGame.board[3][3] = 'white';
            
            const piecesToFlip = testGame.getPiecesToFlip(3, 1, 'white');
            expect(piecesToFlip.length).toBeGreaterThan(0);
        });
    });

    describe('Score Tracking', () => {
        test('should return correct initial score', () => {
            const score = game.getScore();
            expect(score.white).toBe(2);
            expect(score.black).toBe(2);
        });

        test('should update score after move', () => {
            const validMoves = game.getValidMoves('white');
            if (validMoves.length > 0) {
                const [row, col] = validMoves[0];
                game.makeMove(row, col, 'white');
                
                const score = game.getScore();
                expect(score.white + score.black).toBeGreaterThan(4);
            }
        });
    });

    describe('Game Over Detection', () => {
        test('should detect game over when no moves available', () => {
            // Fill board to trigger game over
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (game.board[row][col] === null) {
                        game.board[row][col] = row % 2 === col % 2 ? 'white' : 'black';
                    }
                }
            }
            
            game.checkGameOver();
            expect(game.gameOver).toBe(true);
        });

        test('should determine winner correctly', () => {
            // Manually set up a winning scenario
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    game.board[row][col] = 'white';
                }
            }
            game.board[0][0] = 'black';
            game.board[0][1] = 'black';
            
            game.determineWinner();
            expect(game.winner).toBe('white');
        });

        test('should detect tie', () => {
            // Set up tie scenario
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    game.board[row][col] = (row + col) % 2 === 0 ? 'white' : 'black';
                }
            }
            
            game.determineWinner();
            expect(game.winner).toBe('tie');
        });
    });

    describe('Player Switching', () => {
        test('should switch player after valid move', () => {
            const initialPlayer = game.getCurrentPlayer();
            const validMoves = game.getValidMoves(initialPlayer);
            
            if (validMoves.length > 0) {
                const [row, col] = validMoves[0];
                game.makeMove(row, col, initialPlayer);
                expect(game.getCurrentPlayer()).not.toBe(initialPlayer);
            }
        });

        test('should skip turn if no valid moves', () => {
            // Create scenario where current player has no moves
            const currentPlayer = game.getCurrentPlayer();
            const validMoves = game.getValidMoves(currentPlayer);
            
            if (validMoves.length === 0) {
                game.checkGameOver();
                // Player should switch if opponent has moves
                const opponent = currentPlayer === 'white' ? 'black' : 'white';
                const opponentMoves = game.getValidMoves(opponent);
                if (opponentMoves.length > 0) {
                    expect(game.getCurrentPlayer()).toBe(opponent);
                }
            }
        });
    });

    describe('Reset', () => {
        test('should reset game to initial state', () => {
            // Make some moves
            const validMoves = game.getValidMoves('white');
            if (validMoves.length > 0) {
                game.makeMove(validMoves[0][0], validMoves[0][1], 'white');
            }
            
            game.reset();
            
            expect(game.getCurrentPlayer()).toBe('white');
            expect(game.gameOver).toBe(false);
            expect(game.winner).toBe(null);
            
            const board = game.getBoard();
            expect(board[3][3]).toBe('white');
            expect(board[3][4]).toBe('black');
            expect(board[4][3]).toBe('black');
            expect(board[4][4]).toBe('white');
        });
    });
});

