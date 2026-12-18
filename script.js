const app = document.getElementById("app");
const progressLabel = document.getElementById("progress-label");
const progressBar = document.getElementById("progress-bar");
const decorations = document.getElementById("decorations");

const allowedHearts = ["❤️", "💗", "💕", "💖", "💘"];

function random(min, max) {
  return min + Math.random() * (max - min);
}

function createDecorations() {
  if (!decorations) return;
  const heartCount = window.innerWidth < 620 ? 14 : 22;
  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement("span");
    heart.className = i % 4 === 0 ? "floating-heart" : "falling-heart";
    heart.textContent = allowedHearts[Math.floor(Math.random() * allowedHearts.length)];
    heart.style.left = `${random(2, 98)}%`;
    heart.style.fontSize = `${random(8, 18)}px`;
    heart.style.setProperty("--duration", `${random(12, 24)}s`);
    heart.style.setProperty("--delay", `${random(-20, 0)}s`);
    heart.style.setProperty("--drift", `${random(-55, 55)}px`);
    heart.style.setProperty("--rotation", `${random(-35, 35)}deg`);
    decorations.append(heart);
  }

  for (let i = 0; i < (window.innerWidth < 620 ? 10 : 16); i++) {
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.style.left = `${random(2, 98)}%`;
    sparkle.style.top = `${random(2, 98)}%`;
    sparkle.style.setProperty("--duration", `${random(2.5, 5)}s`);
    sparkle.style.setProperty("--delay", `${random(-5, 0)}s`);
    decorations.append(sparkle);
  }

  for (let i = 0; i < (window.innerWidth < 620 ? 3 : 5); i++) {
    const symbol = document.createElement("span");
    symbol.className = "love-symbol";
    symbol.textContent = allowedHearts[Math.floor(Math.random() * allowedHearts.length)];
    symbol.style.left = `${random(5, 95)}%`;
    symbol.style.top = `${random(10, 88)}%`;
    symbol.style.fontSize = `${random(10, 16)}px`;
    symbol.style.setProperty("--duration", `${random(7, 13)}s`);
    symbol.style.setProperty("--delay", `${random(-10, 0)}s`);
    decorations.append(symbol);
  }

  [[8, 18], [88, 72]].forEach(([left, top]) => {
    const glow = document.createElement("span");
    glow.className = "glow";
    glow.style.left = `${left}%`;
    glow.style.top = `${top}%`;
    decorations.append(glow);
  });
}

createDecorations();

const answers = {
  day: "",
  plan: "",
  pickup: ""
};

const questions = [
  {
    kicker: "One little question",
    heading: "Heyy, how are you?",
    stationary: "Good, just thinking of you ❤️",
    escape: "Just fine",
    escaping: true
  },
  {
    kicker: "Getting closer",
    heading: "Did you like talking to me and want to continue talking with me? 🥺",
    stationary: "Yes, you're fun ❤️",
    escape: "Nope",
    escaping: true
  },
  {
    kicker: "The availability check",
    heading: "Okay, so when are you free for me?",
    options: ["Saturday", "Sunday"],
    answerKey: "day"
  },
  {
    kicker: "A tiny plan",
    heading: "Now comes the important part... What should we do?",
    options: ["Watch a movie", "Go for a long walk", "Both? 🥺❤️"],
    answerKey: "plan"
  },
  {
    kicker: "Transportation arrangements",
    heading: "How should I pick you up?",
    options: ["On your scooty?", "I'll come by cab", "Let's figure it out together ❤️"],
    answerKey: "pickup"
  },
  {
    kicker: "The final question",
    heading: "So... it's a date! Are you excited for it?",
    stationary: "YESSS, excited a lot! ❤️",
    escape: "No",
    escaping: true
  }
];

let currentQuestion = 0;

function updateProgress(finalScreen = false) {
  if (finalScreen) {
    progressLabel.textContent = "Locked in";
    progressBar.style.width = "100%";
    return;
  }
  progressLabel.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
  progressBar.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
}

function goToNext() {
  const card = app.querySelector(".card");
  if (card) card.classList.add("leaving");
  window.setTimeout(() => {
    currentQuestion += 1;
    if (currentQuestion < questions.length) {
      renderQuestion();
    } else {
      renderFinal();
    }
  }, 240);
}

function burstHearts(target) {
  const rect = target.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const heart = document.createElement("span");
    heart.className = "heart-burst";
    heart.textContent = allowedHearts[i % allowedHearts.length];
    heart.style.left = `${rect.left + rect.width / 2}px`;
    heart.style.top = `${rect.top + rect.height / 2}px`;
    heart.style.setProperty("--x", `${random(-70, 70)}px`);
    heart.style.setProperty("--y", `${random(-80, 15)}px`);
    document.body.append(heart);
    window.setTimeout(() => heart.remove(), 800);
  }
}

function overlaps(a, b, gap = 8) {
  return a.left < b.right + gap && a.right > b.left - gap &&
    a.top < b.bottom + gap && a.bottom > b.top - gap;
}

function escapeButton(button) {
  const zone = button.closest(".escape-zone");
  if (!zone) return;

  const zoneRect = zone.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  const width = buttonRect.width;
  const height = buttonRect.height;
  const padding = 8;
  const maxX = zoneRect.width - width - padding;
  const maxY = zoneRect.height - height - padding;
  if (maxX < padding || maxY < padding) return;

  const currentLeft = buttonRect.left - zoneRect.left;
  const currentTop = buttonRect.top - zoneRect.top;
  const previousCenterX = currentLeft + width / 2;
  const previousCenterY = currentTop + height / 2;
  const significantDistance = Math.max(60, Math.min(140, Math.hypot(zoneRect.width, zoneRect.height) * .16));

  const obstacles = [...zone.parentElement.querySelectorAll(".options .button:not(.escape-button)")]
    .map(element => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left - zoneRect.left,
        right: rect.right - zoneRect.left,
        top: rect.top - zoneRect.top,
        bottom: rect.bottom - zoneRect.top
      };
    });

  let spot = null;
  for (let i = 0; i < 260; i++) {
    const x = random(padding, maxX);
    const y = random(padding, maxY);
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const candidate = { left: x, right: x + width, top: y, bottom: y + height };
    if (Math.hypot(centerX - previousCenterX, centerY - previousCenterY) < significantDistance) continue;
    if (obstacles.some(rect => overlaps(candidate, rect))) continue;
    spot = { x, y };
    break;
  }

  if (!spot) {
    const corners = [
      { x: padding, y: padding }, { x: maxX, y: padding },
      { x: padding, y: maxY }, { x: maxX, y: maxY }
    ];
    spot = corners
      .map(candidate => {
        const rect = { left: candidate.x, right: candidate.x + width, top: candidate.y, bottom: candidate.y + height };
        const cx = candidate.x + width / 2;
        const cy = candidate.y + height / 2;
        return {
          candidate,
          rect,
          distance: Math.hypot(cx - previousCenterX, cy - previousCenterY),
          valid: !obstacles.some(obstacle => overlaps(rect, obstacle))
        };
      })
      .filter(item => item.valid)
      .sort((a, b) => b.distance - a.distance)[0]?.candidate || { x: padding, y: padding };
  }

  button.style.left = `${Math.max(padding, Math.min(spot.x, maxX))}px`;
  button.style.top = `${Math.max(padding, Math.min(spot.y, maxY))}px`;
  button.classList.remove("escape-pop");
  void button.offsetWidth;
  button.classList.add("escape-pop");
}

function makeEscapeButton(text) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button escape-button";
  button.textContent = text;
  let lastTrigger = 0;

  const trigger = event => {
    if (event && event.cancelable) event.preventDefault();
    const now = performance.now();
    if (now - lastTrigger < 240) return;
    lastTrigger = now;
    escapeButton(button);
  };

  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" || event.pointerType === "") trigger(event);
  });
  button.addEventListener("pointerdown", event => {
    trigger(event);
  });
  button.addEventListener("click", event => {
    event.preventDefault();
  });
  button.addEventListener("contextmenu", event => event.preventDefault());
  return button;
}

function initializeEscapeZone(zone, button) {
  zone.append(
    Object.assign(document.createElement("span"), { className: "zone-heart", textContent: "♡" }),
    Object.assign(document.createElement("span"), { className: "zone-spark", textContent: "✦" })
  );
  zone.append(button);
  requestAnimationFrame(() => {
    const zoneRect = zone.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    button.style.left = `${Math.min(8, zoneRect.width - buttonRect.width - 8)}px`;
    button.style.top = `${Math.min(8, zoneRect.height - buttonRect.height - 8)}px`;
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      const zoneRect = zone.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      const maxX = zoneRect.width - buttonRect.width - 8;
      const maxY = zoneRect.height - buttonRect.height - 8;
      const currentX = parseFloat(button.style.left) || 0;
      const currentY = parseFloat(button.style.top) || 0;
      button.style.left = `${Math.max(8, Math.min(currentX, maxX))}px`;
      button.style.top = `${Math.max(8, Math.min(currentY, maxY))}px`;
    }).observe(zone);
  }
}

function renderQuestion() {
  updateProgress();
  const question = questions[currentQuestion];
  const card = document.createElement("section");
  card.className = "card";
  card.innerHTML = `
    <p class="kicker">${question.kicker}</p>
    <h1>${question.heading}</h1>
    <div class="options"></div>
  `;

  const options = card.querySelector(".options");

  if (question.escaping) {
    const stationary = document.createElement("button");
    stationary.type = "button";
    stationary.className = "button";
    stationary.textContent = question.stationary;
    stationary.addEventListener("click", () => {
      burstHearts(stationary);
      window.setTimeout(goToNext, 180);
    });
    options.append(stationary);
    const zone = document.createElement("div");
    zone.className = "escape-zone";
    card.insertBefore(zone, options);
    initializeEscapeZone(zone, makeEscapeButton(question.escape));
  } else {
    question.options.forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button";
      button.textContent = option;
      if (answers[question.answerKey] === option) button.classList.add("selected");
      button.addEventListener("click", () => {
        answers[question.answerKey] = option;
        options.querySelectorAll(".button").forEach(item => item.classList.remove("selected"));
        button.classList.add("selected");
        burstHearts(button);
        window.setTimeout(goToNext, 180);
      });
      options.append(button);
    });
  }

  app.replaceChildren(card);
}

function photoMarkup(src, label) {
  return `
    <div class="polaroid">
      <img src="${src}" alt="${label}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
      <div class="photo-placeholder" style="display:none;">Photo unavailable</div>
      <span>${label}</span>
    </div>
  `;
}

function renderFinal() {
  updateProgress(true);
  app.innerHTML = `
    <section class="card final-card">
      <h1>Our First Date Is Locked! ❤️</h1>
      <p class="subtitle">Looks like we're finally making this happen.</p>
      <div class="photos">
        ${photoMarkup("./couple/her.jpg", "Her")}
        <div class="heart-seal">❤️</div>
        ${photoMarkup("./couple/me.jpg", "Me")}
      </div>
      <div class="confirmation">
        <div class="detail"><small>Day</small><strong>${answers.day}</strong></div>
        <div class="detail"><small>Plan</small><strong>${answers.plan}</strong></div>
        <div class="detail"><small>Pickup</small><strong>${answers.pickup}</strong></div>
      </div>
      <p class="memory">One day, one plan, two people. Let's make it a beautiful memory. ❤️</p>
      <a class="whatsapp" href="https://wa.me/918796978357?text=Heyy%21%20Let%27s%20decide%20our%20date%20plan%20%E2%9D%A4%EF%B8%8F" target="_blank" rel="noreferrer">
        Let's Plan Our Date ❤️
      </a>
    </section>
  `;
  for (let i = 0; i < 12; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = allowedHearts[i % allowedHearts.length];
    heart.style.left = `${random(5, 95)}%`;
    heart.style.fontSize = `${random(12, 22)}px`;
    heart.style.setProperty("--duration", `${random(8, 14)}s`);
    heart.style.setProperty("--delay", `${random(-12, 0)}s`);
    heart.style.setProperty("--drift", `${random(-40, 40)}px`);
    decorations.append(heart);
  }
}

renderQuestion();
