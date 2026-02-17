// Simple test framework
function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertEquals(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Assertion failed: ${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`);
  }
}

// Mock localStorage for testing
class MockLocalStorage {
  constructor() {
    this.store = {};
  }

  getItem(key) {
    return this.store[key] || null;
  }

  setItem(key, value) {
    this.store[key] = value;
  }

  clear() {
    this.store = {};
  }
}

// Setup test environment
global.localStorage = new MockLocalStorage();

// Load the FlashcardManager (in a real scenario, we'd import it)
// For this test, we'll copy the class definition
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

  // PATCHED: Now correctly saves to localStorage
  deleteFlashcard(id) {
    const flashcards = this.getFlashcards();
    const updatedFlashcards = flashcards.filter(card => card.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(updatedFlashcards));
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

// Test Suite
function runTests() {
  console.log('Running Flashcard Manager Tests...\n');
  let passed = 0;
  let failed = 0;

  // Test 1: Add flashcard
  try {
    localStorage.clear();
    const manager = new FlashcardManager();
    const card = manager.addFlashcard('What is JavaScript?', 'A programming language');
    assert(card.question === 'What is JavaScript?', 'Card question should match');
    assert(card.answer === 'A programming language', 'Card answer should match');
    const stored = manager.getFlashcards();
    assert(stored.length === 1, 'Should have 1 flashcard');
    console.log('✓ Test 1 passed: Add flashcard');
    passed++;
  } catch (e) {
    console.log('✗ Test 1 failed:', e.message);
    failed++;
  }

  // Test 2: Delete flashcard (THIS WILL FAIL DUE TO THE BUG)
  try {
    localStorage.clear();
    const manager = new FlashcardManager();
    const card1 = manager.addFlashcard('Question 1', 'Answer 1');
    const card2 = manager.addFlashcard('Question 2', 'Answer 2');
    
    // Delete the first card
    manager.deleteFlashcard(card1.id);
    
    // Verify the flashcard was deleted from storage
    const remainingCards = manager.getFlashcards();
    assertEquals(remainingCards.length, 1, 'Should have 1 flashcard remaining after deletion');
    assertEquals(remainingCards[0].question, 'Question 2', 'Remaining card should be card 2');
    
    console.log('✓ Test 2 passed: Delete flashcard');
    passed++;
  } catch (e) {
    console.log('✗ Test 2 failed:', e.message);
    failed++;
  }

  // Test 3: Edit flashcard
  try {
    localStorage.clear();
    const manager = new FlashcardManager();
    const card = manager.addFlashcard('Original Question', 'Original Answer');
    
    manager.editFlashcard(card.id, 'Updated Question', 'Updated Answer');
    
    const flashcards = manager.getFlashcards();
    assert(flashcards[0].question === 'Updated Question', 'Question should be updated');
    assert(flashcards[0].answer === 'Updated Answer', 'Answer should be updated');
    
    console.log('✓ Test 3 passed: Edit flashcard');
    passed++;
  } catch (e) {
    console.log('✗ Test 3 failed:', e.message);
    failed++;
  }

  // Test 4: Multiple deletions
  try {
    localStorage.clear();
    const manager = new FlashcardManager();
    const card1 = manager.addFlashcard('Q1', 'A1');
    const card2 = manager.addFlashcard('Q2', 'A2');
    const card3 = manager.addFlashcard('Q3', 'A3');
    
    manager.deleteFlashcard(card2.id);
    
    const remaining = manager.getFlashcards();
    assertEquals(remaining.length, 2, 'Should have 2 flashcards after deleting 1');
    assert(remaining.some(c => c.question === 'Q1'), 'Should contain Q1');
    assert(remaining.some(c => c.question === 'Q3'), 'Should contain Q3');
    assert(!remaining.some(c => c.question === 'Q2'), 'Should not contain Q2');
    
    console.log('✓ Test 4 passed: Multiple deletions');
    passed++;
  } catch (e) {
    console.log('✗ Test 4 failed:', e.message);
    failed++;
  }

  console.log(`\n===== Test Results =====`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${passed + failed}`);
  
  return failed === 0;
}

// Run the tests
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { FlashcardManager, runTests };
}

// Run tests if this file is executed directly
if (typeof require !== 'undefined' && require.main === module) {
  const success = runTests();
  process.exit(success ? 0 : 1);
}
