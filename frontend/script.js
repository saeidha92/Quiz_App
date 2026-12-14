const API_URL = "http://127.0.0.1:8000/api";
const TIME_LIMIT = 15;
const STORAGE_KEY = "quizState";

const screens = {
  start: document.getElementById("start-screen"),
  loading: document.getElementById("loading-screen"),
  quiz: document.getElementById("quiz-screen"),
  result: document.getElementById("result-screen"),
};

const amountSelect = document.getElementById("amount");
const difficultySelect = document.getElementById("difficulty");
const categorySelect = document.getElementById("category");
const startBtn = document.getElementById("start-btn");
const startMessage = document.getElementById("start-message");
const counterText = document.getElementById("counter");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const questionText = document.getElementById("question");
const optionsBox = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const finalScore = document.getElementById("final-score");
const resultList = document.getElementById("result-list");
const restartBtn = document.getElementById("restart-btn");

let state = null;
let timerId = null;
let timeLeft = TIME_LIMIT;

function showScreen(name) {
  for (const key in screens) {
    screens[key].classList.toggle("hidden", key !== name);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return null;
  }
  try {
    return JSON.parse(saved);
  } catch (error) {
    return null;
  }
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function loadCategories() {
  try {
    const response = await fetch(`${API_URL}/categories/`);
    const data = await response.json();
    data.trivia_categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.name;
      categorySelect.appendChild(option);
    });
  } catch (error) {
    startMessage.textContent = "خطا در دریافت دسته‌بندی‌ها";
  }
}

loadCategories();
