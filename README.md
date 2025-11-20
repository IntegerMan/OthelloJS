# Othello / Reversi Game

A browser-based implementation of the classic Othello/Reversi game with an AI opponent, built with vanilla JavaScript.

## Features

- **Classic Othello/Reversi gameplay** - Full implementation of the traditional game rules
- **AI Opponent** - Three difficulty levels (Easy, Medium, Hard) using minimax algorithm with alpha-beta pruning
- **Real-time Score Display** - Track piece counts for both players
- **Visual Feedback** - Highlighted valid moves, smooth animations for piece placement and flipping
- **Game Over Detection** - Automatic detection when the game ends with winner announcement
- **Professional UI** - Modern, polished interface with smooth animations and responsive design

## How to Play

1. Open `index.html` in a web browser
2. You play as **White**, the AI plays as **Black**
3. Click on a highlighted cell to place your piece
4. Pieces will automatically flip when surrounded by your color
5. The game ends when no more moves are available
6. The player with the most pieces wins!

## Game Rules

- Players take turns placing pieces on the board
- A move is valid only if it flips at least one opponent piece
- Pieces are flipped when they are surrounded (horizontally, vertically, or diagonally) by the newly placed piece and another piece of the same color
- If a player has no valid moves, their turn is skipped
- The game ends when neither player can make a valid move
- The player with the most pieces on the board wins

## Project Structure

```
Othello/
├── index.html          # Main HTML file
├── styles.css          # Styling and animations
├── game.js             # Core game logic
├── ai.js               # AI opponent implementation
├── app.js              # UI and game orchestration
├── package.json        # Dependencies and scripts
├── jest.config.js      # Jest configuration
├── .babelrc            # Babel configuration
├── tests/              # Test suite
│   ├── setup.js
│   ├── game.test.js
│   └── ai.test.js
└── README.md           # This file
```

## Running Tests

First, install dependencies:

```bash
npm install
```

Then run the tests:

```bash
npm test
```

For watch mode:

```bash
npm run test:watch
```

For coverage report:

```bash
npm run test:coverage
```

## Technologies Used

- **Vanilla JavaScript** - No frameworks, pure JS
- **Jest** - Testing framework
- **CSS3** - Modern styling with animations and gradients
- **HTML5** - Semantic markup

## AI Difficulty Levels

- **Easy**: Random valid moves
- **Medium**: Minimax algorithm with depth 3
- **Hard**: Minimax algorithm with depth 5

The AI uses position-based evaluation, considering:
- Corner pieces (most valuable)
- Edge pieces
- Center pieces
- Mobility (number of available moves)

## Browser Compatibility

Works in all modern browsers that support:
- ES6+ JavaScript features
- CSS Grid
- CSS Animations

## License

MIT

