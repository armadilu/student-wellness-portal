/* =========================================================
   calm.js - Calm Corner breathing timer (extra feature)
   - Luminous card: flipping the switch turns the light on
   - Two rounds of 30 seconds: breathe in 5s, out 5s
   - The light rises on each breath in and fades on each out
   - When round 1 ends the light flickers, then round 2 starts
   - When round 2 ends it flickers again and the session ends
   - The seconds are shown with a rolling (odometer) counter
   ========================================================= */

/* ---------- Rolling counter ----------
   Every digit is a column of 0-9. A spring moves the column
   smoothly to the new number, like a mechanical odometer. */
function createRollingCounter(el, places) {
  const digits = places.map((place) => {
    const column = document.createElement("span");
    column.className = "rc-digit";
    const nums = [];
    for (let n = 0; n < 10; n++) {
      const span = document.createElement("span");
      span.className = "rc-num";
      span.textContent = n;
      column.appendChild(span);
      nums.push(span);
    }
    el.appendChild(column);
    return { place, nums, value: 0, velocity: 0, target: 0 };
  });

  const STIFFNESS = 100;
  const DAMPING = 20;
  let animating = false;

  // Position every number in the column relative to the current value
  function render(digit) {
    const current = ((digit.value % 10) + 10) % 10;
    digit.nums.forEach((span, n) => {
      let offset = (10 + n - current) % 10;
      if (offset > 5) offset -= 10;
      span.style.transform = `translateY(${offset * 100}%)`;
    });
  }

  function tick() {
    let moving = false;
    digits.forEach((d) => {
      // Simple spring physics, a few small steps per frame
      for (let s = 0; s < 4; s++) {
        const force = -STIFFNESS * (d.value - d.target) - DAMPING * d.velocity;
        d.velocity += force * (1 / 240);
        d.value += d.velocity * (1 / 240);
      }
      if (Math.abs(d.value - d.target) < 0.001 && Math.abs(d.velocity) < 0.001) {
        d.value = d.target;
        d.velocity = 0;
      } else {
        moving = true;
      }
      render(d);
    });
    animating = moving;
    if (moving) requestAnimationFrame(tick);
  }

  function set(value, instant = false) {
    digits.forEach((d) => {
      d.target = Math.floor(value / d.place);
      if (instant) { d.value = d.target; d.velocity = 0; render(d); }
    });
    if (!instant && !animating) {
      animating = true;
      requestAnimationFrame(tick);
    }
  }

  return { set };
}

/* ---------- Breathing session ---------- */
(function () {
  const card = document.getElementById("lumenCard");
  const toggle = document.getElementById("breathToggle");
  const toggleTip = document.getElementById("toggleTip");
  const roundNum = document.getElementById("roundNum");
  const phaseText = document.getElementById("breathPhase");
  const title = document.getElementById("breathTitle");
  const hint = document.getElementById("breathHint");

  const ROUND_SECONDS = 30;
  const TOTAL_ROUNDS = 2;
  const BREATH_IN = 5;      // seconds
  const BREATH_OUT = 5;     // seconds
  const FLICKER_TIME = 1400;

  const counter = createRollingCounter(document.getElementById("breathCounter"), [10, 1]);
  counter.set(ROUND_SECONDS, true);

  let timer = null;
  let flickerTimer = null;
  let round = 1;
  let remaining = ROUND_SECONDS;
  let active = false;

  function setPhase(elapsed) {
    const inCycle = elapsed % (BREATH_IN + BREATH_OUT);
    const inhale = inCycle < BREATH_IN;
    card.classList.toggle("inhale", inhale);
    phaseText.textContent = inhale ? "Breathe in" : "Breathe out";
    title.textContent = inhale ? "Breathe in..." : "...and out";
  }

  function flicker(done) {
    card.classList.remove("flicker");
    void card.offsetWidth; // restart the CSS animation
    card.classList.add("flicker");
    flickerTimer = setTimeout(() => {
      card.classList.remove("flicker");
      done();
    }, FLICKER_TIME);
  }

  function startRound() {
    remaining = ROUND_SECONDS;
    roundNum.textContent = round;
    counter.set(remaining);
    setPhase(0);
    hint.textContent = `Round ${round} of ${TOTAL_ROUNDS}. Follow the light.`;

    timer = setInterval(() => {
      remaining--;
      counter.set(remaining);

      if (remaining <= 0) {
        clearInterval(timer);
        timer = null;

        if (round < TOTAL_ROUNDS) {
          // End of round 1: the light flickers, then round 2 begins
          phaseText.textContent = "Next round";
          hint.textContent = "Nice. Round 2 starts now.";
          flicker(() => {
            round++;
            startRound();
          });
        } else {
          // End of the session
          phaseText.textContent = "Done";
          flicker(() => finish(true));
        }
        return;
      }

      setPhase(ROUND_SECONDS - remaining);
    }, 1000);
  }

  function start() {
    active = true;
    round = 1;
    toggle.classList.add("active");
    toggle.setAttribute("aria-checked", "true");
    toggle.setAttribute("aria-label", "Stop breathing exercise");
    toggleTip.textContent = "Stop";
    card.classList.add("on");
    startRound();
  }

  function finish(completed) {
    active = false;
    clearInterval(timer);
    clearTimeout(flickerTimer);
    timer = null;
    card.classList.remove("on", "inhale", "flicker");
    toggle.classList.remove("active");
    toggle.setAttribute("aria-checked", "false");
    toggle.setAttribute("aria-label", "Start breathing exercise");
    toggleTip.textContent = "Start";
    round = 1;
    roundNum.textContent = 1;
    counter.set(ROUND_SECONDS);

    if (completed) {
      phaseText.textContent = "Complete";
      title.textContent = "Well done";
      hint.textContent = "One minute of calm breathing finished. Flip again to repeat.";
    } else {
      phaseText.textContent = "Ready";
      title.textContent = "Breathing break";
      hint.textContent = "Flip the switch to start your first 30 seconds.";
    }
  }

  toggle.addEventListener("click", () => (active ? finish(false) : start()));
})();
