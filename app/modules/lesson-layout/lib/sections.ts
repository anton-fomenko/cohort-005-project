export type LessonSection =
  | "video"
  | "content"
  | "empty"
  | "quiz"
  | "completion"
  | "note"
  | "discussion";

export type LessonSectionsInput = {
  hasVideo: boolean;
  hasContent: boolean;
  hasQuiz: boolean;
  enrolled: boolean;
  signedIn: boolean;
};

// The lesson comes first: a Student reads the material before their own Note,
// so the Note follows the material. It sits above the completion button
// because "Up next" leaves the page, and an unsaved Note would go with it.
export function orderSections({
  hasVideo,
  hasContent,
  hasQuiz,
  enrolled,
  signedIn,
}: LessonSectionsInput): LessonSection[] {
  const learning = enrolled && signedIn;
  const candidates: Array<[LessonSection, boolean]> = [
    ["video", hasVideo],
    ["content", hasContent],
    ["empty", !hasVideo && !hasContent],
    ["quiz", hasQuiz && learning],
    ["note", signedIn],
    ["completion", learning],
    ["discussion", true],
  ];
  return candidates.filter(([, shown]) => shown).map(([section]) => section);
}
