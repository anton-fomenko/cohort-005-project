import { orderSections, type LessonSectionsInput } from "./lib/sections";

export type { LessonSection, LessonSectionsInput } from "./lib/sections";

/**
 * Which sections a lesson page shows, top to bottom.
 */
export function lessonSections(input: LessonSectionsInput) {
  return orderSections(input);
}
