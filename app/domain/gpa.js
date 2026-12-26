// Pure GPA computation for the demo/mock student path. Mirrors the original
// inline calculation in DataContext: average each performance's grade fields,
// average those per-course averages, then map a 0-100 mean onto the 4.0 scale
// (÷25). Returns a fixed 2-decimal string, '0.00' when there is nothing to grade.

const GRADE_FIELDS = ['cat1', 'cat2', 'cat3', 'assignment1', 'assignment2', 'quiz1', 'quiz2'];

const calculateMockGpa = (performances) => {
  let totalGrade = 0;
  let count = 0;

  for (const perf of performances) {
    const grades = GRADE_FIELDS.map((field) => perf[field]).filter(
      (g) => g !== null && g !== undefined
    );

    if (grades.length > 0) {
      const avg = grades.reduce((sum, g) => sum + g, 0) / grades.length;
      totalGrade += avg;
      count++;
    }
  }

  if (count === 0) return '0.00';
  return ((totalGrade / count) / 25).toFixed(2);
};

module.exports = { GRADE_FIELDS, calculateMockGpa };
