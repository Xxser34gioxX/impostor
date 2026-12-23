export function filterQuestionBank(questionBank, { lightMode }) {
  return questionBank.filter((question) => !lightMode || !question.offensive);
}
