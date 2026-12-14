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
async function startQuiz() {
  const settings = {
    amount: amountSelect.value,
    difficulty: difficultySelect.value,
    category: categorySelect.value,
  };

  let url = `${API_URL}/questions/?amount=${settings.amount}`;
  if (settings.category) {
    url += `&category=${settings.category}`;
  }
  if (settings.difficulty) {
    url += `&difficulty=${settings.difficulty}`;
  }

  startMessage.textContent = "";
  showScreen("loading");

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.results.length === 0) {
      state = {
        settings: settings,
        questions: [],
        index: 0,
        score: 0,
        screen: "start",
      };
      saveState();
      showScreen("start");
      startMessage.textContent = "سؤالی یافت نشد";
      return;
    }

    const questions = data.results.map((q) => ({
      question: q.question,
      correct: q.correct_answer,
      options: shuffle([q.correct_answer, ...q.incorrect_answers]),
      answered: false,
      chosen: null,
    }));

    state = {
      settings: settings,
      questions: questions,
      index: 0,
      score: 0,
      screen: "quiz",
    };
    saveState();
    showQuestion();
  } catch (error) {
    showScreen("start");
    startMessage.textContent = "خطا در ارتباط با سرور";
  }
}
function stopTimer() {
  clearInterval(timerId);
  timerId = null;
}

function startTimer() {
  stopTimer();
  timeLeft = TIME_LIMIT;
  timerText.textContent = `زمان: ${timeLeft}`;
  timerId = setInterval(() => {
    timeLeft--;
    timerText.textContent = `زمان: ${timeLeft}`;
    if (timeLeft <= 0) {
      stopTimer();
      timeOut();
    }
  }, 1000);
}

function showQuestion() {
  stopTimer();
  const current = state.questions[state.index];
  state.screen = "quiz";
  saveState();

  counterText.textContent = `سؤال ${state.index + 1} از ${state.questions.length}`;
  scoreText.textContent = `امتیاز: ${state.score}`;
  timerText.textContent = "";
  questionText.textContent = current.question;
  optionsBox.innerHTML = "";

  current.options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "option";
    button.textContent = option;
    button.addEventListener("click", () => chooseOption(option));
    optionsBox.appendChild(button);
  });

  nextBtn.disabled = true;
  if (state.index === state.questions.length - 1) {
    nextBtn.textContent = "مشاهده نتیجه";
  } else {
    nextBtn.textContent = "سؤال بعد";
  }

  showScreen("quiz");

  if (current.answered) {
    showAnswer();
  } else {
    startTimer();
  }
}

function showAnswer() {
  const current = state.questions[state.index];
  const buttons = optionsBox.querySelectorAll(".option");
  buttons.forEach((button) => {
    button.disabled = true;
    if (button.textContent === current.correct) {
      button.classList.add("correct");
    } else if (button.textContent === current.chosen) {
      button.classList.add("wrong");
    }
  });
  nextBtn.disabled = false;
}

function chooseOption(option) {
  const current = state.questions[state.index];
  if (current.answered) {
    return;
  }
  stopTimer();
  current.answered = true;
  current.chosen = option;
  if (option === current.correct) {
    state.score++;
  }
  scoreText.textContent = `امتیاز: ${state.score}`;
  timerText.textContent = "";
  saveState();
  showAnswer();
}

function timeOut() {
  const current = state.questions[state.index];
  if (current.answered) {
    return;
  }
  current.answered = true;
  current.chosen = null;
  timerText.textContent = "زمان تمام شد";
  saveState();
  showAnswer();
}

function nextQuestion() {
  state.index++;
  if (state.index >= state.questions.length) {
    showResult();
  } else {
    showQuestion();
  }
}
function showResult() {
  stopTimer();
  state.screen = "result";
  saveState();

  finalScore.textContent = `امتیاز نهایی: ${state.score} از ${state.questions.length}`;
  resultList.innerHTML = "";

  state.questions.forEach((q, i) => {
    const item = document.createElement("li");
    item.className = q.chosen === q.correct ? "right" : "not-right";

    const title = document.createElement("div");
    title.className = "result-question";
    title.setAttribute("dir", "auto");
    title.textContent = `${i + 1}. ${q.question}`;

    const answer = document.createElement("div");
    answer.className = "result-answer";
    answer.setAttribute("dir", "auto");
    answer.textContent = `پاسخ درست: ${q.correct}`;

    item.appendChild(title);
    item.appendChild(answer);
    resultList.appendChild(item);
  });

  showScreen("result");
}

function restartQuiz() {
  stopTimer();
  state = {
    settings: state.settings,
    questions: [],
    index: 0,
    score: 0,
    screen: "start",
  };
  saveState();
  startMessage.textContent = "";
  showScreen("start");
}
async function init() {
  await loadCategories();
  state = loadState();

  if (!state || !state.settings) {
    state = null;
    showScreen("start");
    return;
  }

  amountSelect.value = state.settings.amount;
  difficultySelect.value = state.settings.difficulty;
  categorySelect.value = state.settings.category;

  if (state.screen === "quiz" && state.questions.length > 0) {
    if (state.index >= state.questions.length) {
      showResult();
    } else {
      showQuestion();
    }
  } else if (state.screen === "result" && state.questions.length > 0) {
    showResult();
  } else {
    showScreen("start");
  }
}

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", nextQuestion);
restartBtn.addEventListener("click", restartQuiz);

init();
