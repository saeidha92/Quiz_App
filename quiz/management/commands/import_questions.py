import json
from django.core.management.base import BaseCommand
from quiz.models import Category, Question


class Command(BaseCommand):
    help = "Import questions from questions.json"

    def handle(self, *args, **kwargs):
        with open("questions.json", "r", encoding="utf-8") as file:
            items = json.load(file)

        created = 0
        skipped = 0

        for item in items:
            category, _ = Category.objects.get_or_create(name=item["category"])
            incorrect = item["incorrect_answers"]

            question, was_created = Question.objects.get_or_create(
                category=category,
                question=item["question"],
                defaults={
                    "correct_answer": item["correct_answer"],
                    "incorrect_answer_1": incorrect[0],
                    "incorrect_answer_2": incorrect[1],
                    "incorrect_answer_3": incorrect[2],
                    "difficulty": item["difficulty"],
                },
            )

            if was_created:
                created += 1
            else:
                skipped += 1

        self.stdout.write(f"Created: {created}, Skipped: {skipped}")
