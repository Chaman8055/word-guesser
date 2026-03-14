import { useState, useEffect, useCallback } from 'react';
import { WORDS, getRandomWord } from './words';
import { checkWord } from './wordLogic';
import './App.css';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

function App() {
  const [targetWord, setTargetWord] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [isGameOver, setIsGameOver] = useState(false);
  const [message, setMessage] = useState('');
  const [invalidRow, setInvalidRow] = useState(false);

  // Stats
  const [keyStates, setKeyStates] = useState({});

  useEffect(() => {
    setTargetWord(getRandomWord());
  }, []);

  const showMessage = (msg, ms = 2000) => {
    setMessage(msg);
    if (ms > 0) {
      setTimeout(() => setMessage(''), ms);
    }
  };

  const onKeyPress = useCallback((key) => {
    if (isGameOver) return;

    if (key === 'Enter') {
      if (currentGuess.length !== WORD_LENGTH) {
        setInvalidRow(true);
        showMessage('Not enough letters');
        setTimeout(() => setInvalidRow(false), 500);
        return;
      }

      if (!WORDS.includes(currentGuess)) {
        setInvalidRow(true);
        showMessage('Not in word list');
        setTimeout(() => setInvalidRow(false), 500);
        return;
      }

      const result = checkWord(targetWord, currentGuess);
      const newGuesses = [...guesses, { word: currentGuess, evaluation: result }];
      setGuesses(newGuesses);
      setCurrentGuess('');

      // Update keyboard states
      const newKeyStates = { ...keyStates };
      result.forEach(({ char, status }) => {
        const currentStatus = newKeyStates[char];
        if (currentStatus === 'correct') return;
        if (currentStatus === 'present' && status === 'absent') return;
        newKeyStates[char] = status;
      });
      setKeyStates(newKeyStates);

      if (currentGuess === targetWord) {
        setIsGameOver(true);
        showMessage('Genius!', 0);
      } else if (newGuesses.length >= MAX_GUESSES) {
        setIsGameOver(true);
        showMessage(targetWord, 0);
      }
    } else if (key === 'Backspace' || key === 'Delete') {
      setCurrentGuess((prev) => prev.slice(0, -1));
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
      setCurrentGuess((prev) => prev + key);
    }
  }, [currentGuess, guesses, isGameOver, targetWord, keyStates]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === 'ENTER') onKeyPress('Enter');
      else if (key === 'BACKSPACE') onKeyPress('Backspace');
      else if (/^[A-Z]$/.test(key)) onKeyPress(key);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onKeyPress]);

  const restart = () => {
    setTargetWord(getRandomWord());
    setGuesses([]);
    setCurrentGuess('');
    setIsGameOver(false);
    setMessage('');
    setKeyStates({});
  };

  // Build rows
  const emptyRows = Array.from({ length: Math.max(0, MAX_GUESSES - guesses.length - 1) });

  const keyboardRows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Enter', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Backspace']
  ];

  return (
    <div className="game-container">
      <div className={`message ${message ? 'show' : ''}`}>{message}</div>
      <h1 className="header">WORD GUESSER</h1>

      <div className="board">
        {guesses.map((g, i) => (
          <div key={i} className="row">
            {g.evaluation.map((evalObj, j) => (
              <div
                key={j}
                className={`tile flip ${evalObj.status}`}
                style={{ animationDelay: `${j * 0.15}s` }}
              >
                {evalObj.char}
              </div>
            ))}
          </div>
        ))}

        {guesses.length < MAX_GUESSES && (
          <div className={`row ${invalidRow ? 'invalid' : ''}`}>
            {Array.from({ length: WORD_LENGTH }).map((_, i) => {
              const char = currentGuess[i];
              return (
                <div key={i} className={`tile ${char ? 'filled' : ''}`}>
                  {char}
                </div>
              );
            })}
          </div>
        )}

        {emptyRows.map((_, i) => (
          <div key={i} className="row">
            {Array.from({ length: WORD_LENGTH }).map((_, j) => (
              <div key={j} className="tile empty"></div>
            ))}
          </div>
        ))}
      </div>

      <div className="keyboard">
        {keyboardRows.map((row, i) => (
          <div key={i} className="keyboard-row">
            {row.map(key => {
              const state = keyStates[key];
              const isLarge = key === 'Enter' || key === 'Backspace';
              const display = key === 'Backspace' ? '⌫' : key;
              return (
                <button
                  key={key}
                  className={`key ${isLarge ? 'large' : ''} ${state || ''}`}
                  onClick={() => onKeyPress(key)}
                  tabIndex={-1} // Prevent focus box stealing keyboard hits
                >
                  {display}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {isGameOver && (
        <button className="restart-btn" onClick={restart}>Play Again</button>
      )}
    </div>
  );
}

export default App;
