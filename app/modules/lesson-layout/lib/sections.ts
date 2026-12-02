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
// so the Note sits after the material and its completion, above the discussion.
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
    ["completion", learning],
    ["note", signedIn],
    ["discussion", true],
  ];
  return candidates.filter(([, shown]) => shown).map(([section]) => section);
}
