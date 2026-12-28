/* =========================================================
   validation.js - Form and search rules (FR03, FR05, FR06)
   The checks used by the appointment form, the resource
   search and the saved requests, kept in one place so they
   can be tested on their own (see tests/validation.test.js).

   Works in the browser (window.WellSpaceRules) and in Node
   (module.exports) for the automated tests.
   ========================================================= */

(function (root, factory) {
  const rules = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = rules;
  } else {
    root.WellSpaceRules = rules;
  }
})(typeof self !== "undefined" ? self : this, function () {

  /** How far ahead a student can book, in days. */
  const MAX_DAYS_AHEAD = 90;

  /** Days the support services are closed: 5 = Friday, 6 = Saturday. */
  const CLOSED_DAYS = [5, 6];

  /** Extra search words for each category, so "mental" finds mental health resources. */
  const CATEGORY_WORDS = {
    mental: "mental health",
    physical: "physical health",
    financial: "financial money",
    social: "social"
  };

  /**
   * Check the student's name.
   * Any language's letters are allowed (e.g. Zoë, عائشة), plus spaces,
   * hyphens, apostrophes and full stops, but there must be at least
   * 2 letters, so a name made only of symbols is rejected.
   *
   * @param {string} name - The name, already trimmed.
   * @returns {string} An error message, or "" if the name is valid.
   */
  function validateName(name) {
    if (name === "") return "Please enter your name.";
    if (!/^[\p{L}\p{M}\s'.-]+$/u.test(name)) return "Name should only contain letters.";
    const letters = name.match(/\p{L}/gu) || [];
    if (letters.length < 2) return "Please enter your full name.";
    return "";
  }

  /**
   * Check the student ID: "S" followed by at least 3 digits, e.g. S1024.
   *
   * @param {string} studentId - The ID typed by the student.
   * @returns {string} An error message, or "".
   */
  function validateStudentId(studentId) {
    if (!/^S\d{3,}$/i.test(studentId)) return "Use S followed by numbers, e.g. S1024.";
    return "";
  }

  /**
   * Check the email has the basic shape name@domain.ending.
   *
   * @param {string} email - The email, already trimmed.
   * @returns {string} An error message, or "".
   */
  function validateEmail(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
    return "";
  }

  /**
   * Check a service was picked from the list.
   *
   * @param {string} service - The selected option's value.
   * @returns {string} An error message, or "".
   */
  function validateService(service) {
    if (service === "") return "Please choose a service.";
    return "";
  }

  /**
   * Add a number of days to a "YYYY-MM-DD" date.
   * Uses UTC so the result is the same in every time zone.
   *
   * @param {string} date - Start date, "YYYY-MM-DD".
   * @param {number} days - Days to add.
   * @returns {string} The new date, "YYYY-MM-DD".
   */
  function addDays(date, days) {
    const d = new Date(date + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  /**
   * Check the appointment date.
   * It must be today or later, no more than MAX_DAYS_AHEAD days away,
   * and not on a Friday or Saturday, when the services are closed.
   *
   * @param {string} date - The chosen date, "YYYY-MM-DD" ("" if empty).
   * @param {string} today - Today's local date, "YYYY-MM-DD".
   * @returns {string} An error message, or "".
   */
  function validateDate(date, today) {
    if (date === "") return "Please choose a date.";
    if (date < today) return "The date cannot be in the past.";
    if (date > addDays(today, MAX_DAYS_AHEAD)) return "Please choose a date within the next 3 months.";
    const weekday = new Date(date + "T00:00:00Z").getUTCDay();
    if (CLOSED_DAYS.includes(weekday)) return "Sessions run Sunday to Thursday. Please pick another day.";
    return "";
  }

  /**
   * Decide whether a resource should be shown for the current filter and search.
   * Every word typed must appear somewhere in the resource (in any order),
   * and the category name counts as searchable text.
   *
   * @param {{title: string, category: string, description: string, keywords: string}} resource
   * @param {string} activeCategory - "all" or a category key such as "mental".
   * @param {string} searchText - What the student typed in the search box.
   * @returns {boolean} true if the resource should be visible.
   */
  function matchesResource(resource, activeCategory, searchText) {
    if (activeCategory !== "all" && resource.category !== activeCategory) return false;

    const searchable = [
      resource.title,
      resource.description,
      resource.keywords,
      resource.category,
      CATEGORY_WORDS[resource.category] || ""
    ].join(" ").toLowerCase();

    const words = searchText.toLowerCase().split(/\s+/).filter(Boolean);
    return words.every((word) => searchable.includes(word));
  }

  /**
   * Turn the text saved in localStorage back into a list of requests.
   * Anything that is not a list of objects (broken JSON, a number, a
   * single object...) gives an empty list, so the page never crashes.
   *
   * @param {string|null} savedText - The value from localStorage.getItem().
   * @returns {Object[]} The saved requests, or [] if there are none.
   */
  function parseRequests(savedText) {
    try {
      const data = JSON.parse(savedText);
      return Array.isArray(data) ? data.filter((item) => item && typeof item === "object") : [];
    } catch (error) {
      return [];
    }
  }

  return {
    MAX_DAYS_AHEAD,
    addDays,
    validateName,
    validateStudentId,
    validateEmail,
    validateService,
    validateDate,
    matchesResource,
    parseRequests
  };
});
