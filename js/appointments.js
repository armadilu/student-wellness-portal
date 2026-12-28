/* =========================================================
   appointments.js - Appointment requests (FR05, FR06)
   An animated 3-step form (stepper):
     1. About you   2. Your session   3. Review
   - Each step is checked before moving on (validation)
   - The form box smoothly changes height between steps
   - Requests are saved in the browser with localStorage
     and listed under "My requests"
   - The checks themselves live in validation.js
   Note: this is a front-end prototype, so nothing is sent
   to a real server.
   ========================================================= */

(function () {
  const form = document.getElementById("appointmentForm");
  const viewport = document.getElementById("stepViewport");
  const steps = form.querySelectorAll(".step");
  const dots = document.querySelectorAll(".step-dot");
  const lines = document.querySelectorAll(".step-line");
  const backBtn = document.getElementById("stepBack");
  const nextBtn = document.getElementById("stepNext");
  const footer = document.getElementById("stepperFooter");
  const reviewList = document.getElementById("reviewList");
  const successMsg = document.getElementById("formSuccess");
  const bookAnother = document.getElementById("bookAnother");

  const requestList = document.getElementById("requestList");
  const emptyRequests = document.getElementById("emptyRequests");
  const clearBtn = document.getElementById("clearRequests");

  const Rules = window.WellSpaceRules;
  const TOTAL_STEPS = 3;
  const STORAGE_KEY = "wellnessRequests";
  const motionOK = typeof gsap !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentStep = 1;
  let changing = false;

  // =========================================================
  // Saved requests (localStorage)
  // =========================================================
  /**
   * Read the saved requests from localStorage.
   * @returns {Object[]} The saved requests (empty if none or unreadable).
   */
  function loadRequests() {
    try {
      return Rules.parseRequests(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      return []; // storage blocked: start with an empty list
    }
  }

  /**
   * Save the list of requests to localStorage.
   * @param {Object[]} requests - Every request the student has made.
   */
  function saveRequests(requests) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (error) {
      console.warn("Could not save the request in this browser.");
    }
  }

  /** Show the saved requests in the "My requests" list. */
  function renderRequests() {
    const requests = loadRequests();
    requestList.innerHTML = "";

    requests.forEach((req) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong></strong><span></span><span class="status">Pending</span>`;
      li.querySelector("strong").textContent = req.service;
      li.querySelector("span").textContent = `${formatDate(req.date)} · ${req.name} (${req.studentId})`;
      requestList.appendChild(li);
    });

    emptyRequests.hidden = requests.length > 0;
    clearBtn.hidden = requests.length === 0;
  }

  clearBtn.addEventListener("click", () => {
    saveRequests([]);
    renderRequests();
  });

  // =========================================================
  // Validation
  // =========================================================
  /**
   * Show (or clear) the error message under a field.
   * @param {string} fieldId - The input's id, e.g. "email".
   * @param {string} message - The error text, or "" to clear it.
   */
  function showError(fieldId, message) {
    document.getElementById(fieldId + "Error").textContent = message;
    document.getElementById(fieldId).closest(".form-group").classList.toggle("invalid", message !== "");
  }

  /**
   * Read every field of the form into one object.
   * @returns {{name: string, studentId: string, email: string, service: string, date: string, message: string}}
   */
  function readForm() {
    return {
      name: form.studentName.value.trim(),
      studentId: form.studentId.value.trim().toUpperCase(),
      email: form.email.value.trim(),
      service: form.service.value,
      date: form.date.value,
      message: form.message.value.trim()
    };
  }

  /**
   * Today's date in the student's own time zone.
   * @returns {string} "YYYY-MM-DD"
   */
  function todayString() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); // local date, not UTC
    return d.toISOString().split("T")[0];
  }

  /**
   * Check the fields on one step using the rules in validation.js.
   * @param {number} step - 1 (About you) or 2 (Your session).
   * @returns {boolean} true if every field on that step is valid.
   */
  function validateStep(step) {
    const data = readForm();
    const checks = step === 1
      ? [
          ["studentName", Rules.validateName(data.name)],
          ["studentId", Rules.validateStudentId(data.studentId)],
          ["email", Rules.validateEmail(data.email)]
        ]
      : [
          ["service", Rules.validateService(data.service)],
          ["date", Rules.validateDate(data.date, todayString())]
        ];

    let valid = true;
    checks.forEach(([fieldId, message]) => {
      showError(fieldId, message);
      if (message !== "") valid = false;
    });

    if (!valid) {
      const firstError = form.querySelector(`.step[data-step="${step}"] .invalid input, .step[data-step="${step}"] .invalid select`);
      if (firstError) firstError.focus();
    }
    return valid;
  }

  // =========================================================
  // Review step
  // =========================================================
  /**
   * Turn "YYYY-MM-DD" into a friendly date such as "Mon, 4 Jan 2027".
   * @param {string} value - The date from the form.
   * @returns {string} The formatted date ("" if empty).
   */
  function formatDate(value) {
    if (!value) return "";
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  }

  /** Fill the Review step with what the student entered. */
  function fillReview() {
    const data = readForm();
    const rows = [
      ["Name", data.name],
      ["Student ID", data.studentId],
      ["Email", data.email],
      ["Service", data.service],
      ["Date", formatDate(data.date)],
      ["Note", data.message || "None"]
    ];

    reviewList.innerHTML = "";
    rows.forEach(([label, value]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value;
      row.append(dt, dd);
      reviewList.appendChild(row);
    });
  }

  // =========================================================
  // Moving between steps
  // =========================================================
  /** Update the step dots, lines and the Back / Continue buttons. */
  function updateIndicators() {
    dots.forEach((dot) => {
      const n = Number(dot.dataset.go);
      dot.classList.toggle("active", n === currentStep);
      dot.classList.toggle("done", n < currentStep);
    });
    lines.forEach((line, i) => line.classList.toggle("filled", currentStep > i + 1));

    backBtn.hidden = currentStep === 1 || currentStep > TOTAL_STEPS;
    footer.hidden = currentStep > TOTAL_STEPS;
    nextBtn.innerHTML = currentStep === TOTAL_STEPS
      ? `Send request ${Icons.svg("send")}`
      : `Continue ${Icons.svg("arrow-right")}`;
  }

  /**
   * Move to another step with a slide animation (or instantly if motion is reduced).
   * @param {number} step - 1, 2, 3, or 4 for the "sent" screen.
   */
  function goTo(step) {
    if (changing || step === currentStep) return;
    const direction = step > currentStep ? 1 : -1;
    const oldEl = form.querySelector(`.step[data-step="${currentStep}"]`);
    const newEl = form.querySelector(`.step[data-step="${step}"]`);
    currentStep = step;
    if (step === 3) fillReview();
    updateIndicators();

    if (!motionOK) {
      oldEl.hidden = true;
      newEl.hidden = false;
      return;
    }

    changing = true;
    const startHeight = viewport.offsetHeight;

    // Slide the old step out
    gsap.to(oldEl, {
      x: -24 * direction,
      opacity: 0,
      duration: 0.2,
      ease: "power2.in",
      onComplete: () => {
        oldEl.hidden = true;
        gsap.set(oldEl, { clearProps: "all" });
        newEl.hidden = false;

        // Smoothly change the box height to fit the new step
        const endHeight = newEl.offsetHeight;
        gsap.fromTo(viewport, { height: startHeight }, {
          height: endHeight,
          duration: 0.5,
          ease: "power3.out",
          onComplete: () => gsap.set(viewport, { clearProps: "height" })
        });

        // Slide the new step in
        gsap.fromTo(newEl, { x: 24 * direction, opacity: 0 }, {
          x: 0,
          opacity: 1,
          duration: 0.45,
          ease: "power3.out",
          onComplete: () => {
            changing = false;
            const firstField = newEl.querySelector("input, select, button");
            if (firstField && step <= TOTAL_STEPS) firstField.focus({ preventScroll: true });
          }
        });
      }
    });
  }

  /** Save the request, update "My requests" and show the thank-you message. */
  function submitRequest() {
    const data = readForm();
    const requests = loadRequests();
    requests.push(data);
    saveRequests(requests);
    renderRequests();

    successMsg.textContent = `Thank you, ${data.name}. Your ${data.service} request for ${formatDate(data.date)} has been sent. You will get an email at ${data.email}.`;
    goTo(4);

    if (motionOK) {
      gsap.fromTo(".done-icon", { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.8, ease: "back.out(2)", delay: 0.3 });
    }
  }

  /** Continue button: check the current step, then move on or send. */
  function next() {
    if (changing) return;
    if (currentStep < TOTAL_STEPS) {
      if (validateStep(currentStep)) goTo(currentStep + 1);
    } else if (currentStep === TOTAL_STEPS) {
      submitRequest();
    }
  }

  nextBtn.addEventListener("click", next);
  backBtn.addEventListener("click", () => { if (currentStep > 1) goTo(currentStep - 1); });

  // Pressing Enter in a field moves to the next step
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    next();
  });

  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) {
      e.preventDefault();
      next();
    }
  });

  // Completed steps can be clicked to go back and edit
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const n = Number(dot.dataset.go);
      if (n < currentStep && currentStep <= TOTAL_STEPS) goTo(n);
    });
  });

  bookAnother.addEventListener("click", () => {
    form.reset();
    form.querySelectorAll(".error").forEach((e) => (e.textContent = ""));
    form.querySelectorAll(".invalid").forEach((g) => g.classList.remove("invalid"));
    goTo(1);
  });

  // Limit the date picker to today ... 90 days ahead (same rule as validation.js)
  const dateInput = document.getElementById("date");
  dateInput.min = todayString();
  dateInput.max = Rules.addDays(todayString(), Rules.MAX_DAYS_AHEAD);

  updateIndicators();
  renderRequests();
})();
