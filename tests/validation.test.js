/**
 * Unit tests for js/validation.js (LO5 Part B)
 *
 * Run with:  npm test
 *
 * Grouped into normal cases, boundary cases and invalid-input cases.
 * TODAY is fixed so the date tests give the same result on any day.
 */

const {
  validateName,
  validateStudentId,
  validateEmail,
  validateService,
  validateDate,
  matchesResource,
  parseRequests
} = require("../js/validation.js");

const TODAY = "2026-12-28"; // a Monday

// Two of the real resources from js/resources.js
const workshop = {
  title: "Stress & Exam Anxiety Workshop",
  category: "mental",
  description: "Practical ways to manage pressure before and during exams.",
  keywords: "stress exam anxiety pressure calm"
};
const financeAdvice = {
  title: "Student Finance Advice",
  category: "financial",
  description: "Help with budgeting, fees, scholarships and money worries.",
  keywords: "money budget fees scholarship finance"
};

// ======================= NORMAL CASES =======================
describe("Normal cases", () => {
  test("a normal name is accepted", () => {
    expect(validateName("Sara Ahmed")).toBe("");
  });

  test.each(["Zoë Martin", "عائشة خان", "José García"])(
    "a real name with accents or Arabic letters is accepted: %s",
    (name) => {
      expect(validateName(name)).toBe("");
    }
  );

  test("a normal student ID and email are accepted", () => {
    expect(validateStudentId("S1024")).toBe("");
    expect(validateEmail("sara@student.edu")).toBe("");
  });

  test("a chosen service is accepted", () => {
    expect(validateService("Counselling")).toBe("");
  });

  test("a weekday next week is accepted", () => {
    expect(validateDate("2027-01-04", TODAY)).toBe("");
  });

  test("searching one word finds the resource", () => {
    expect(matchesResource(workshop, "all", "exam")).toBe(true);
  });

  test("searching two words in any order finds the resource", () => {
    expect(matchesResource(workshop, "all", "exam stress")).toBe(true);
  });

  test("searching a category name finds its resources", () => {
    expect(matchesResource(workshop, "all", "mental")).toBe(true);
  });

  test("the category filter hides resources from other categories", () => {
    expect(matchesResource(financeAdvice, "mental", "")).toBe(false);
  });

  test("saved requests are read back as a list", () => {
    const saved = JSON.stringify([{ name: "Sara", service: "Counselling" }]);
    expect(parseRequests(saved)).toHaveLength(1);
  });
});

// ====================== BOUNDARY CASES ======================
describe("Boundary cases", () => {
  test("a name with exactly 2 letters is accepted", () => {
    expect(validateName("Al")).toBe("");
  });

  test("student ID needs at least 3 digits (S123 ok, S12 not)", () => {
    expect(validateStudentId("S123")).toBe("");
    expect(validateStudentId("S12")).not.toBe("");
  });

  test("today is accepted, yesterday is not", () => {
    expect(validateDate("2026-12-28", TODAY)).toBe("");
    expect(validateDate("2026-12-27", TODAY)).not.toBe("");
  });

  test("Thursday is accepted, Friday is not (services run Sunday to Thursday)", () => {
    expect(validateDate("2026-12-31", TODAY)).toBe("");      // Thursday
    expect(validateDate("2027-01-01", TODAY)).not.toBe("");  // Friday
  });

  test("90 days ahead is accepted, 91 days is not", () => {
    expect(validateDate("2027-03-28", TODAY)).toBe("");      // +90, Sunday
    expect(validateDate("2027-03-29", TODAY)).not.toBe("");  // +91, Monday
  });
});

// ==================== INVALID-INPUT CASES ===================
describe("Invalid-input cases", () => {
  test("an empty name is rejected", () => {
    expect(validateName("")).toBe("Please enter your name.");
  });

  test.each(["--", "''", "- '"])(
    "a name made only of symbols is rejected: %s",
    (name) => {
      expect(validateName(name)).not.toBe("");
    }
  );

  test("a name with numbers is rejected", () => {
    expect(validateName("Sara 2")).not.toBe("");
  });

  test("an email without @ is rejected", () => {
    expect(validateEmail("sara.student.edu")).not.toBe("");
  });

  test("no service chosen is rejected", () => {
    expect(validateService("")).toBe("Please choose a service.");
  });

  test("a date years ahead is rejected", () => {
    expect(validateDate("2099-01-05", TODAY)).not.toBe("");
  });

  test("broken saved data gives an empty list", () => {
    expect(parseRequests("{not json")).toEqual([]);
    expect(parseRequests(null)).toEqual([]);
  });

  test.each(['{"name":"Sara"}', '"hello"', "42"])(
    "saved data that is not a list gives an empty list: %s",
    (saved) => {
      expect(parseRequests(saved)).toEqual([]);
    }
  );
});
