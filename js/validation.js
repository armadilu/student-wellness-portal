/* =========================================================
   validation.js - Form and search rules (FR03, FR05, FR06)
   The checks used by the appointment form, the resource
   search and the saved requests, kept in one place so they
   can be tested on their own.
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

  function validateName(name) {
    if (name === "") return "Please enter your name.";
    if (!/^[A-Za-z\s'-]{2,}$/.test(name)) return "Name should only contain letters.";
    return "";
  }

  function validateStudentId(studentId) {
    if (!/^S\d{3,}$/i.test(studentId)) return "Use S followed by numbers, e.g. S1024.";
    return "";
  }

  function validateEmail(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Please enter a valid email address.";
    return "";
  }

  function validateService(service) {
    if (service === "") return "Please choose a service.";
    return "";
  }

  function validateDate(date, today) {
    if (date === "") return "Please choose a date.";
    if (date < today) return "The date cannot be in the past.";
    return "";
  }

  function matchesResource(resource, activeCategory, searchText) {
    const text = searchText.trim().toLowerCase();
    const matchesCategory = activeCategory === "all" || resource.category === activeCategory;
    const searchable = `${resource.title} ${resource.description} ${resource.keywords}`.toLowerCase();
    return matchesCategory && searchable.includes(text);
  }

  function parseRequests(savedText) {
    try {
      return JSON.parse(savedText) || [];
    } catch (error) {
      return [];
    }
  }

  return {
    validateName,
    validateStudentId,
    validateEmail,
    validateService,
    validateDate,
    matchesResource,
    parseRequests
  };
});
