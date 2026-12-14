<div align="center">

# 🧠 Quiz App

**A single-page multiple-choice quiz built with vanilla JavaScript, powered by a Django + PostgreSQL API.**

![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-6.1-092E20?logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-database-4169E1?logo=postgresql&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green)

</div>

---

## 📖 About

Quiz App is a one-page quiz application. The user picks the number of questions, the difficulty and an optional category, answers multiple-choice questions fetched from a REST API, sees the score as they go, and gets a final result page with the correct answers.

The frontend is written with plain **HTML, CSS and JavaScript** (no frameworks or libraries). The backend API is a small **Django** project that stores questions in **PostgreSQL**.

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [How It Works](#-how-it-works)
- [Troubleshooting](#-troubleshooting)
- [Author](#-author)
- [License](#-license)

## ✨ Features

### Core requirements

- [x] **Start page** with three settings: number of questions (5, 10 or 15), difficulty (easy / medium / hard / all) and category (optional)
- [x] **Quiz page** showing one question with 4 answer options and a "next question" button
- [x] **Result page** with the final score and a short list of all questions with their correct answers
- [x] **Empty result handling**: shows a "no questions found" message when the selected settings return nothing
- [x] **Shuffled options**: the answers of every question are in random order
- [x] **Instant feedback**: after choosing an option it is marked correct or wrong (the right answer is highlighted), then the user can continue
- [x] **Simple counter**: "Question n of m" and the current score
- [x] **Persistence**: settings, question list, current question and score are saved in `localStorage`, so the quiz continues after a refresh or after closing the tab

### Extras

- [x] **15-second timer** for every question (time-out reveals the correct answer)
- [x] **Restart button** on the result page
- [x] **Skeleton loading state** while questions are being fetched
- [x] Clear error message when the server is not reachable
- [x] Persian (RTL) interface with Vazirmatn and Inter fonts

## 🛠 Tech Stack

| Layer    | Technology                                                |
| -------- | --------------------------------------------------------- |
| Frontend | HTML5, CSS3, vanilla JavaScript (Fetch API, localStorage) |
| Backend  | Python, Django 6.1, django-cors-headers                   |
| Database | PostgreSQL (via psycopg2)                                 |
| Config   | python-decouple (`.env` file)                             |

## 📁 Project Structure

```text
Quiz_App/
├── config/                    # Django project settings and root URLs
├── quiz/                      # Django app
│   ├── management/commands/
│   │   └── import_questions.py  # Loads questions.json into the database
│   ├── migrations/
│   ├── admin.py
│   ├── models.py              # Category and Question models
│   ├── urls.py                # /api/categories/ and /api/questions/
│   └── views.py               # API views
├── frontend/
│   ├── index.html             # Start, loading, quiz and result screens
│   ├── style.css
│   └── script.js              # All the quiz logic
├── questions.json             # Question bank (60 questions, 6 categories)
├── manage.py
├── requirements.txt
├── .env.example               # Template for your .env file
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Python **3.12 or newer** (required by Django 6)
- PostgreSQL
- A modern web browser

### 1. Clone the repository

```bash
git clone https://github.com/saeidha92/Quiz_App.git
cd Quiz_App
```

### 2. Create a virtual environment and install dependencies

```bash
python3 -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Create the PostgreSQL database

```bash
sudo -u postgres psql
```

```sql
CREATE USER quiz_user WITH PASSWORD 'your-password';
CREATE DATABASE quiz_db OWNER quiz_user;
\q
```

### 4. Configure the environment

Copy the example file and edit the values:

```bash
cp .env.example .env
```

Generate a secret key and paste it into `SECRET_KEY`:

```bash
python -c "from django.core.management.utils import get_random_secret_key as g; print(g())"
```

### 5. Create the tables and import the questions

```bash
python manage.py migrate
python manage.py import_questions
```

The import command prints `Created: 60, Skipped: 0`. Running it again is safe: existing questions are skipped, so nothing is duplicated.

### 6. Run the backend

```bash
python manage.py runserver
```

The API is now available at `http://127.0.0.1:8000/api/`.

### 7. Run the frontend

Open a second terminal and serve the `frontend` folder:

```bash
cd frontend
python3 -m http.server 5500
```

Then open **http://localhost:5500** in your browser. (VS Code's Live Server extension works as well.)

## 🔐 Environment Variables

| Variable            | Required | Description                                           |
| ------------------- | :------: | ----------------------------------------------------- |
| `SECRET_KEY`        |   yes    | Django secret key                                     |
| `DEBUG`             |    no    | `True` for development (default `False`)              |
| `ALLOWED_HOSTS`     |    no    | Comma-separated hosts (default `127.0.0.1,localhost`) |
| `POSTGRES_DB`       |   yes    | Database name                                         |
| `POSTGRES_USER`     |   yes    | Database user                                         |
| `POSTGRES_PASSWORD` |   yes    | Database password                                     |
| `POSTGRES_HOST`     |  yes\*   | Use `localhost` when PostgreSQL runs on your machine  |
| `POSTGRES_PORT`     |    no    | Default `5432`                                        |

\* Always set `POSTGRES_HOST=localhost` for a local setup (see [Troubleshooting](#-troubleshooting)).

The `.env` file is listed in `.gitignore` and is never committed.

## 📡 API Reference

Base URL: `http://127.0.0.1:8000/api`

### `GET /categories/`

Returns all categories.

```json
{
  "trivia_categories": [
    { "id": 1, "name": "General Knowledge" },
    { "id": 2, "name": "Science" }
  ]
}
```

### `GET /questions/`

Returns random questions.

| Parameter    | Type   | Default | Description                   |
| ------------ | ------ | ------- | ----------------------------- |
| `amount`     | int    | `5`     | Number of questions to return |
| `category`   | int    | all     | Category id                   |
| `difficulty` | string | all     | `easy`, `medium` or `hard`    |

Example: `http://127.0.0.1:8000/api/questions/?amount=10&category=1&difficulty=easy`

```json
{
  "response_code": 0,
  "results": [
    {
      "category": "General Knowledge",
      "type": "multiple",
      "difficulty": "easy",
      "question": "Which of these is a primary color in additive (RGB) color mixing?",
      "correct_answer": "Blue",
      "incorrect_answers": ["Greenish", "Pink", "Brown"]
    }
  ]
}
```

If fewer questions exist than requested, all matching questions are returned. When nothing matches, the response is `{"response_code": 1, "results": []}`.

> Always include the trailing slash (`/questions/`).

## 🔧 How It Works

The page has four screens (start, loading, quiz, result) and only one of them is visible at a time. The whole state of the quiz is kept in a single object and saved in `localStorage` under the key `quizState` after every change:

```json
{
  "settings": { "amount": "5", "difficulty": "easy", "category": "" },
  "questions": [
    {
      "question": "...",
      "correct": "...",
      "options": ["...", "...", "...", "..."],
      "answered": false,
      "chosen": null
    }
  ],
  "index": 0,
  "score": 0,
  "screen": "quiz"
}
```

When the page loads, the saved state is read and the user returns to the same screen, the same question, the same option order and the same score. Pressing **Restart** clears the progress but keeps the last settings.

## 🩺 Troubleshooting

- **`could not translate host name "db" to address`**: `POSTGRES_HOST` is missing from your `.env`. Add `POSTGRES_HOST=localhost`.
- **Categories do not load, or a CORS error appears in the browser console**: make sure the backend is running on port 8000 and that the request URL ends with `/`.
- **`OSError: Address already in use` when serving the frontend**: port 5500 is taken (for example by Live Server). Use another port, such as `python3 -m http.server 5501`.
- **`could not connect to server` or password authentication failed**: check that PostgreSQL is running and that the values in `.env` match the user and database you created.

## 👤 Author

**Saeid Hasan Abadi** — [@saeidha92](https://github.com/saeidha92)

## 📄 License

This project is licensed under the [MIT License](LICENSE).
