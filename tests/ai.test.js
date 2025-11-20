const OthelloAI = require('../ai.js');
const OthelloGame = require('../game.js');

describe('OthelloAI', () => {
    let ai;
    let game;

    beforeEach(() => {
        game = new OthelloGame();
    });

    describe('Easy Difficulty', () => {
        test('should return a valid move', () => {
            ai = new OthelloAI('easy');
            const move = ai.getBestMove(game);
            
            expect(move).not.toBe(null);
            expect(Array.isArray(move)).toBe(true);
            expect(move.length).toBe(2);
            
            const [row, col] = move;
            expect(row).toBeGreaterThanOrEqual(0);
            expect(row).toBeLessThan(8);
            expect(col).toBeGreaterThanOrEqual(0);
            expect(col).toBeLessThan(8);
        });

        test('should return null when no valid moves', () => {
            ai = new OthelloAI('easy');
            // Fill board so no moves are available
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (game.board[row][col] === null) {
                        game.board[row][col] = 'white';
                    }
                }
            }
            
            const move = ai.getBestMove(game);
            expect(move).toBe(null);
        });
    });

    describe('Medium Difficulty', () => {
        test('should return a valid move', () => {
            ai = new OthelloAI('medium');
            const move = ai.getBestMove(game);
            
            expect(move).not.toBe(null);
            expect(Array.isArray(move)).toBe(true);
            expect(move.length).toBe(2);
        });

        test('should make strategic moves', () => {
            ai = new OthelloAI('medium');
            const move = ai.getBestMove(game);
            
            if (move) {
                const [row, col] = move;
                const validMoves = game.getValidMoves('black');
                const isValid = validMoves.some(([r, c]) => r === row && c === col);
                expect(isValid).toBe(true);
            }
        });
    });

    describe('Hard Difficulty', () => {
        test('should return a valid move', () => {
            ai = new OthelloAI('hard');
            const move = ai.getBestMove(game);
            
            expect(move).not.toBe(null);
            expect(Array.isArray(move)).toBe(true);
            expect(move.length).toBe(2);
        });
    });

    describe('Board Evaluation', () => {
        test('should evaluate board correctly', () => {
            ai = new OthelloAI('medium');
            const evaluation = ai.evaluateBoard(game);
            
            expect(typeof evaluation).toBe('number');
        });

        test('should favor positions with more pieces', () => {
            ai = new OthelloAI('medium');
            
            // Create a game state where black has more pieces
            const testGame = new OthelloGame();
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    if (testGame.board[row][col] === null) {
                        testGame.board[row][col] = 'black';
                    }
                }
            }
            
            const evaluation = ai.evaluateBoard(testGame);
            expect(evaluation).toBeGreaterThan(0);
        });
    });

    describe('Game Cloning', () => {
        test('should clone game state correctly', () => {
            ai = new OthelloAI('medium');
            
            // Make a move in original game
            const validMoves = game.getValidMoves('white');
            if (validMoves.length > 0) {
                game.makeMove(validMoves[0][0], validMoves[0][1], 'white');
            }
            
            const cloned = ai.cloneGame(game);
            
            expect(cloned.getBoard()).toEqual(game.getBoard());
            expect(cloned.getCurrentPlayer()).toBe(game.getCurrentPlayer());
        });

        test('should not affect original game when modifying clone', () => {
            ai = new OthelloAI('medium');
            const originalBoard = game.getBoard();
            
            const cloned = ai.cloneGame(game);
            cloned.makeMove(0, 0, 'white');
            
            expect(game.getBoard()).toEqual(originalBoard);
        });
    });

    describe('Minimax Algorithm', () => {
        test('should use minimax for medium difficulty', () => {
            ai = new OthelloAI('medium');
            const move = ai.getBestMove(game);
            
            // Should return a move (minimax should find something)
            expect(move).not.toBe(null);
        });

        test('should use minimax for hard difficulty', () => {
            ai = new OthelloAI('hard');
            const move = ai.getBestMove(game);
            
            expect(move).not.toBe(null);
        });
    });
});

