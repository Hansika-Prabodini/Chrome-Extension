// Flashcard storage manager
class FlashcardManager {
  constructor() {
    this.storageKey = 'flashcards';
  }

  // Get all flashcards from localStorage
  getFlashcards() {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : [];
  }

  // Add a new flashcard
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

  // Delete a flashcard by ID
  deleteFlashcard(id) {
    const flashcards = this.getFlashcards();
    const updatedFlashcards = flashcards.filter(card => card.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(updatedFlashcards));
    return updatedFlashcards;
  }

  // Edit a flashcard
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

// Initialize the manager
const manager = new FlashcardManager();

// Display flashcards in the popup
function displayFlashcards() {
  const container = document.getElementById('flashcards-container');
  const flashcards = manager.getFlashcards();
  
  if (flashcards.length === 0) {
    container.innerHTML = '<p>No flashcards yet.</p>';
    return;
  }

  container.innerHTML = '';
  flashcards.forEach(card => {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'flashcard';
    cardDiv.innerHTML = `
      <div class="flashcard-question">${card.question}</div>
      <div class="flashcard-answer">${card.answer}</div>
      <button onclick="deleteCard(${card.id})">Delete</button>
    `;
    container.appendChild(cardDiv);
  });
}

// Delete card handler
function deleteCard(id) {
  manager.deleteFlashcard(id);
  displayFlashcards();
}

// Load flashcards on popup open
document.addEventListener('DOMContentLoaded', displayFlashcards);
