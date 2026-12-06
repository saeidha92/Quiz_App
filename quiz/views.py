import random
from django.http import JsonResponse
from .models import Category, Question


def get_categories(request):
    categories = Category.objects.all()
    data = {"trivia_categories": [{"id": c.id, "name": c.name} for c in categories]}
    return JsonResponse(data)


def get_questions(request):
    try:
        amount = int(request.GET.get("amount", 5))
    except ValueError:
        amount = 5
    if amount < 1:
        amount = 5

    category_id = request.GET.get("category")
    difficulty = request.GET.get("difficulty")

    questions = Question.objects.select_related("category")
    if category_id:
        if not category_id.isdigit():
            return JsonResponse({"response_code": 1, "results": []})
        questions = questions.filter(category_id=category_id)
    if difficulty:
        questions = questions.filter(difficulty=difficulty)

    questions = list(questions)
    if not questions:
        return JsonResponse({"response_code": 1, "results": []})

    selected = random.sample(questions, min(amount, len(questions)))

    results = []
    for q in selected:
        results.append(
            {
                "category": q.category.name,
                "type": "multiple",
                "difficulty": q.difficulty,
                "question": q.question,
                "correct_answer": q.correct_answer,
                "incorrect_answers": [
                    q.incorrect_answer_1,
                    q.incorrect_answer_2,
                    q.incorrect_answer_3,
                ],
            }
        )

    return JsonResponse({"response_code": 0, "results": results})
