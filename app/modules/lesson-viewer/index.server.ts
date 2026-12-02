import { db } from "~/db";
import type { Db } from "./lib/db";
import { createCourseQueries } from "./lib/course";
import { createProgress } from "./lib/progress";
import { createQuizQueries } from "./lib/quiz";
import { createThreadQueries } from "./lib/thread";

export { flattenCourseLessons, type FlatLesson } from "./lib/course";
export {
  renderThread,
  type CommentAuthor,
  type ThreadComment,
} from "./lib/thread";
export type { Db } from "./lib/db";

/**
 * The reads and writes behind the lesson page, bound to a database. The app
 * uses `lessonViewer`; tests build their own against a test database.
 */
export function createLessonViewer(database: Db) {
  return {
    ...createCourseQueries(database),
    ...createProgress(database),
    ...createThreadQueries(database),
    ...createQuizQueries(database),
  };
}

export const lessonViewer = createLessonViewer(db);
