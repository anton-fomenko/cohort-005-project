import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";
import { QuestionType } from "~/db/schema";
import { markdown } from "~/lib/text";
import { createLessonViewer } from "../index.server";

export function setUp() {
  const db = createTestDb();
  const base = seedBaseData(db);
  return { db, ...base, viewer: createLessonViewer(db) };
}

export function addModule(db: TestDb, courseId: number, position: number) {
  return db
    .insert(schema.modules)
    .values({ courseId, title: `Module ${position}`, position })
    .returning()
    .get();
}

export function addLesson(db: TestDb, moduleId: number, position: number) {
  return db
    .insert(schema.lessons)
    .values({ moduleId, title: `Lesson ${position}`, position })
    .returning()
    .get();
}

/** A quiz whose questions each have one right and one wrong option. */
export function addQuiz(db: TestDb, lessonId: number, questionCount: number) {
  const quiz = db
    .insert(schema.quizzes)
    .values({ lessonId, title: "Check", passingScore: 0.7 })
    .returning()
    .get();
  const questions = Array.from({ length: questionCount }, (_, position) => {
    const question = db
      .insert(schema.quizQuestions)
      .values({
        quizId: quiz.id,
        questionText: `Question ${position}`,
        questionType: QuestionType.MultipleChoice,
        position,
      })
      .returning()
      .get();
    const [right, wrong] = [true, false].map((isCorrect) =>
      db
        .insert(schema.quizOptions)
        .values({ questionId: question.id, optionText: "x", isCorrect })
        .returning()
        .get()
    );
    return { id: question.id, right: right.id, wrong: wrong.id };
  });
  return { quiz, questions };
}

type CommentInput = {
  lessonId: number;
  userId: number;
  parentId?: number;
  deleted?: boolean;
};

export function addComment(db: TestDb, input: CommentInput) {
  return db
    .insert(schema.comments)
    .values({
      lessonId: input.lessonId,
      userId: input.userId,
      parentId: input.parentId ?? null,
      body: markdown("Hello"),
      deletedAt: input.deleted ? "2026-10-01T00:00:00.000Z" : null,
    })
    .returning()
    .get();
}
