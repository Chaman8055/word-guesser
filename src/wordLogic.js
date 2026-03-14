export const checkWord = (targetWord, guessWord) => {
    // Returns an array of objects for each letter in guessWord
    // { char: 'A', status: 'correct' | 'present' | 'absent' }
    const result = [];
    const targetArr = targetWord.split('');

    // First pass: find correct letters
    for (let i = 0; i < 5; i++) {
        result.push({ char: guessWord[i], status: 'absent' });
        if (guessWord[i] === targetArr[i]) {
            result[i].status = 'correct';
            targetArr[i] = null; // Mark as handled
        }
    }

    // Second pass: find present letters
    for (let i = 0; i < 5; i++) {
        if (result[i].status === 'correct') continue;

        const indexInTarget = targetArr.indexOf(guessWord[i]);
        if (indexInTarget !== -1) {
            result[i].status = 'present';
            targetArr[indexInTarget] = null; // Mark as handled
        }
    }

    return result;
};
