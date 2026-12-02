import { describe, it, expect } from "vitest";
import { lessonSections, type LessonSectionsInput } from "../index";

const enrolledStudent: LessonSectionsInput = {
  hasVideo: true,
  hasContent: true,
  hasQuiz: true,
  enrolled: true,
  signedIn: true,
};

describe("lessonSections", () => {
  it("puts the Note after the lesson material, not under the video", () => {
    expect(lessonSections(enrolledStudent)).toEqual([
      "video",
      "content",
      "quiz",
      "completion",
      "note",
      "discussion",
    ]);
  });

  it("shows the Note to a signed-in person who is not enrolled", () => {
    expect(lessonSections({ ...enrolledStudent, enrolled: false })).toEqual([
      "video",
      "content",
      "note",
      "discussion",
    ]);
  });

  it("hides the Note, quiz and completion from a visitor who is not signed in", () => {
    expect(lessonSections({ ...enrolledStudent, signedIn: false })).toEqual([
      "video",
      "content",
      "discussion",
    ]);
  });

  it("shows the empty state when the lesson has no video and no content", () => {
    expect(
      lessonSections({ ...enrolledStudent, hasVideo: false, hasContent: false })
    ).toEqual(["empty", "quiz", "completion", "note", "discussion"]);
  });

  it("does not show the empty state when there is only a video", () => {
    expect(
      lessonSections({ ...enrolledStudent, hasContent: false, hasQuiz: false })
    ).toEqual(["video", "completion", "note", "discussion"]);
  });

  it("does not show the empty state when there is only content", () => {
    expect(lessonSections({ ...enrolledStudent, hasVideo: false })).toEqual([
      "content",
      "quiz",
      "completion",
      "note",
      "discussion",
    ]);
  });
});
