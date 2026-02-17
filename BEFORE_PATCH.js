// This file shows the BUGGY version of the deleteFlashcard function
// for comparison purposes. This is what the code looked like BEFORE the patch.

class FlashcardManager {
  constructor() {
    this.storageKey = 'flashcards';
  }

  getFlashcards() {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : [];
  }

  addFlashcard(question, answer) {
    const flashcards = this.getFlashcards();
    const newCard = {
      id: Date.now(),
      question: question,
      answer: answer,
      createdAt: new Date().toISOString()
    };
    flashcards.push(newCard);
    localStorage.setItem(this.storageKey, JSON.stringify(flashcards));
    return newCard;
  }

  // BUG: This function doesn't save the updated array back to localStorage
  // This is the BUGGY version - flashcards reappear after refresh!
  deleteFlashcard(id) {
    const flashcards = this.getFlashcards();
    const updatedFlashcards = flashcards.filter(card => card.id !== id);
    // MISSING LINE: localStorage.setItem(this.storageKey, JSON.stringify(updatedFlashcards));
    return updatedFlashcards;
  }

  editFlashcard(id, question, answer) {
    const flashcards = this.getFlashcards();
    const index = flashcards.findIndex(card => card.id === id);
    if (index !== -1) {
      flashcards[index].question = question;
      flashcards[index].answer = answer;
      flashcards[index].updatedAt = new Date().toISOString();
      localStorage.setItem(this.storageKey, JSON.stringify(flashcards));
      return flashcards[index];
    }
    return null;
  }
}
