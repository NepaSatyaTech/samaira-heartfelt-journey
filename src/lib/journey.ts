export const steps = [
  "The invitation",
  "A little curiosity",
  "You are special",
  "A little about us",
  "From my heart",
  "The big question",
];
export const questions = [
  "Do you enjoy talking with me?",
  "Do I ever make you smile?",
  "Would you like to create some beautiful memories together?",
  "Do you believe beautiful relationships start with friendship?",
];
export const defaultLetter =
  "I don't know the perfect words to explain everything I feel, but I know that talking to you makes me happy.\n\nI don't want to rush anything or make you uncomfortable. I just want to tell you that you're someone I'd genuinely love to know more deeply.\n\nYour happiness matters to me.";
export function answerMessage(answer: string) {
  return answer === "yes"
    ? "That makes me smile. Some little things really do mean so much."
    : "That’s absolutely okay. The best things can unfold in their own time.";
}
export function outcomeMessage(answer: "yes" | "more") {
  return answer === "yes"
    ? "Let's start our beautiful journey, one smile at a time."
    : "That's absolutely okay. I respect your feelings. Let's take our time and enjoy getting to know each other. 😊";
}
export function nextStep(step: number) {
  return Math.min(5, Math.max(0, step + 1));
}
