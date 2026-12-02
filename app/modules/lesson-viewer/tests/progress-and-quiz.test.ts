import { describe, it, expect } from "vitest";
import * as schema from "~/db/schema";
import { LessonProgressStatus } from "~/db/schema";
import { addLesson, addModule, addQuiz, setUp } from "./fixtures";

const NOW = new Date("2026-10-06T12:00:00.000Z");

describe("lesson progress", () => {
  it("does not move a completed lesson back to in progress", () => {
    const { db, viewer, user, course } = setUp();
    const lesson = addLesson(db, addModule(db, course.id, 1).id, 1);

    viewer.markLessonComplete(user.id, lesson.id, NOW);
    viewer.markLessonInProgress(user.id, lesson.id);

    const progress = viewer.getLessonProgress(user.id, lesson.id);
    expect(progress?.status).toBe(LessonProgressStatus.Completed);
    expect(progress?.completedAt).toBe(NOW.toISOString());
  });

  it("reports progress for every lesson in the course", () => {
    const { db, viewer, user, course } = setUp();
    const mod = addModule(db, course.id, 1);
    const first = addLesson(db, mod.id, 1);
    const second = addLesson(db, mod.id, 2);

    viewer.markLessonInProgress(user.id, first.id);
    viewer.markLessonComplete(user.id, second.id, NOW);

    const statuses = viewer
      .getLessonProgressForCourse(user.id, course.id)
      .map((p) => [p.lessonId, p.status]);
    expect(statuses).toEqual([
      [first.id, LessonProgressStatus.InProgress],
      [second.id, LessonProgressStatus.Completed],
    ]);
  });

  it("caps watch progress at 100%", () => {
    const { db, viewer, user, course } = setUp();
    const lesson = addLesson(db, addModule(db, course.id, 1).id, 1);
    db.insert(schema.videoWatchEvents)
      .values({
        userId: user.id,
        lessonId: lesson.id,
        eventType: "progress",
        positionSeconds: 900,
      })
      .run();

    expect(viewer.calculateWatchProgress(user.id, lesson.id, 600)).toBe(100);
    expect(viewer.getLastWatchPosition(user.id, lesson.id)).toBe(900);
  });
});

describe("computeResult", () => {
  it("scores the answers, counts a skipped question as wrong and records the attempt", () => {
    const { db, viewer, user, course } = setUp();
    const lesson = addLesson(db, addModule(db, course.id, 1).id, 1);
    const { quiz, questions } = addQuiz(db, lesson.id, 2);

    const result = viewer.computeResult(user.id, quiz.id, {
      [questions[0].id]: questions[0].right,
    });

    expect(result).toMatchObject({
      score: 0.5,
      passed: false,
      grade: "F",
      totalCorrect: 1,
      totalQuestions: 2,
    });
    expect(result?.questionResults[1]).toEqual({
      questionId: questions[1].id,
      correct: false,
      selectedOptionId: null,
      correctOptionId: null,
    });
    expect(viewer.getBestAttempt(user.id, quiz.id)?.score).toBe(0.5);
  });

  it("passes and grades A when every answer is right", () => {
    const { db, viewer, user, course } = setUp();
    const lesson = addLesson(db, addModule(db, course.id, 1).id, 1);
    const { quiz, questions } = addQuiz(db, lesson.id, 2);

    const result = viewer.computeResult(
      user.id,
      quiz.id,
      Object.fromEntries(questions.map((q) => [q.id, q.right]))
    );

    expect(result).toMatchObject({ score: 1, passed: true, grade: "A" });
  });

  it("finds a lesson's quiz with its questions and options", () => {
    const { db, viewer, course } = setUp();
    const lesson = addLesson(db, addModule(db, course.id, 1).id, 1);
    const { quiz } = addQuiz(db, lesson.id, 3);

    expect(viewer.getQuizByLessonId(lesson.id)?.id).toBe(quiz.id);
    expect(viewer.getQuizById(quiz.id)?.lessonId).toBe(lesson.id);
    const withQuestions = viewer.getQuizWithQuestions(quiz.id);
    expect(withQuestions?.questions).toHaveLength(3);
    expect(withQuestions?.questions[0].options).toHaveLength(2);
  });
});
