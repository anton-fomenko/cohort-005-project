import { describe, it, expect } from "vitest";
import { flattenCourseLessons } from "../index.server";
import { addComment, addLesson, addModule, setUp } from "./fixtures";

describe("course outline", () => {
  it("groups lessons under their modules, and flattens them in order", () => {
    const { db, viewer, course } = setUp();
    const second = addModule(db, course.id, 2);
    const first = addModule(db, course.id, 1);
    const b = addLesson(db, second.id, 1);
    const a = addLesson(db, first.id, 1);

    const details = viewer.getCourseWithDetails(course.id);
    if (!details) throw new Error("course not found");
    expect(details.modules.map((m) => m.lessons.map((l) => l.id))).toEqual([
      [a.id],
      [b.id],
    ]);
    expect(flattenCourseLessons(details).map((l) => l.id)).toEqual([
      a.id,
      b.id,
    ]);
  });

  it("returns null for a course that does not exist", () => {
    const { viewer } = setUp();
    expect(viewer.getCourseWithDetails(9999)).toBeNull();
  });
});

describe("getLessonThread", () => {
  it("drops a deleted question with no replies, and blanks one that has replies", () => {
    const { db, viewer, user, instructor, course } = setUp();
    const lesson = addLesson(db, addModule(db, course.id, 1).id, 1);
    addComment(db, { lessonId: lesson.id, userId: user.id, deleted: true });
    const asked = addComment(db, {
      lessonId: lesson.id,
      userId: user.id,
      deleted: true,
    });
    addComment(db, {
      lessonId: lesson.id,
      userId: instructor.id,
      parentId: asked.id,
    });

    const thread = viewer.getLessonThread(lesson.id);

    expect(thread).toHaveLength(1);
    expect(thread[0]).toMatchObject({ id: asked.id, deleted: true, body: "" });
    expect(thread[0].replies[0].author.isInstructor).toBe(true);
  });
});
