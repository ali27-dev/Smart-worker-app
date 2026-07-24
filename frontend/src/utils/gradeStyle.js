// src/utils/gradeStyle.js
export const gradeClass = (grade) => {
  if (["A+", "A"].includes(grade)) return "grade-high";
  if (["B+", "B", "C"].includes(grade)) return "grade-mid";
  return "grade-low";
};
