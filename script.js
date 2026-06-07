// ---------- Side nav active state on scroll ----------
const navLinks = document.querySelectorAll(".sidenav a[href^='#']");
const sections = Array.from(navLinks).map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);

function updateActiveNav() {
  const scrollY = window.scrollY + 120;
  let current = sections[0];
  for (const sec of sections) {
    if (sec.offsetTop <= scrollY) current = sec;
  }
  navLinks.forEach(a => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + current.id);
  });
}
window.addEventListener("scroll", updateActiveNav, { passive: true });
updateActiveNav();

// ---------- Workflow stage details ----------
const wfData = {
  working: {
    title: "Working Directory",
    body: "Your project folder on disk. Edit freely — Git saves nothing until you ask."
  },
  staging: {
    title: "Staging Area",
    body: "A holding pen for changes you want in the next commit. Stage them with `git add`."
  },
  repo: {
    title: "Repository",
    body: "`git commit` writes staged changes as a permanent snapshot in the project's history."
  }
};
const wfStages = document.querySelectorAll(".wf-stage");
const wfTitle = document.getElementById("wf-detail-title");
const wfBody = document.getElementById("wf-detail-body");
wfStages.forEach(btn => {
  btn.addEventListener("click", () => {
    wfStages.forEach(b => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
    const stage = btn.dataset.stage;
    wfTitle.textContent = wfData[stage].title;
    wfBody.innerHTML = wfData[stage].body.replace(/`([^`]+)`/g, "<code>$1</code>");
  });
});

// ---------- Branching demo ----------
const branchSteps = [
  {
    label: "Step 0",
    text: "Two commits on <code>main</code>.",
    apply: () => {
      document.querySelector("#feature-group").setAttribute("opacity", "0");
      document.querySelectorAll("#feature-group circle").forEach(c => c.setAttribute("opacity", "0"));
      document.querySelector("#feature-path").setAttribute("stroke-dashoffset", "600");
      document.querySelector("#merge-commit").setAttribute("opacity", "0");
      document.querySelector("#merge-ring").setAttribute("opacity", "0");
    }
  },
  {
    label: "Step 1",
    text: "<code>git checkout -b feature</code> — branch off to work in isolation.",
    apply: () => {
      const fg = document.querySelector("#feature-group");
      fg.setAttribute("opacity", "1");
      document.querySelector("#feature-path").setAttribute("stroke-dashoffset", "400");
    }
  },
  {
    label: "Step 2",
    text: "Commit on <code>feature</code>. <code>main</code> stays untouched.",
    apply: () => {
      document.querySelector("#feature-path").setAttribute("stroke-dashoffset", "200");
      document.querySelectorAll("#feature-group circle").forEach((c, i) => {
        setTimeout(() => c.setAttribute("opacity", "1"), i * 250);
      });
    }
  },
  {
    label: "Step 3",
    text: "<code>git merge feature</code> — the work returns to <code>main</code>.",
    apply: () => {
      document.querySelector("#feature-path").setAttribute("stroke-dashoffset", "0");
      document.querySelector("#merge-commit").setAttribute("opacity", "1");
      document.querySelector("#merge-ring").setAttribute("opacity", "1");
    }
  }
];
let branchStep = 0;
const branchBtn = document.getElementById("branch-step");
const branchReset = document.getElementById("branch-reset");
const branchNarration = document.getElementById("branch-narration");

function renderBranchStep() {
  const s = branchSteps[branchStep];
  s.apply();
  branchNarration.innerHTML = `<strong>${s.label}.</strong> ${s.text}`;
  branchBtn.textContent = branchStep >= branchSteps.length - 1 ? "Done ✓" : "Next step →";
  branchBtn.disabled = branchStep >= branchSteps.length - 1;
}
branchBtn.addEventListener("click", () => {
  if (branchStep < branchSteps.length - 1) {
    branchStep++;
    renderBranchStep();
  }
});
branchReset.addEventListener("click", () => {
  branchStep = 0;
  branchBtn.disabled = false;
  renderBranchStep();
});
renderBranchStep();

// ---------- Tokenizer demo ----------
const tokenInput = document.getElementById("token-input");
const tokenOutput = document.getElementById("token-output");
const tokenStats = document.getElementById("token-stats");
const tokenColors = [
  "#ffcdd2", "#c8e6c9", "#bbdefb", "#ffe0b2", "#d1c4e9",
  "#f8bbd0", "#b2ebf2", "#dcedc8", "#ffccbc", "#cfd8dc"
];

function fauxTokenize(text) {
  // Toy splitter: words, common suffixes broken off, plus punctuation.
  const tokens = [];
  const pattern = /(\s+)|([a-zA-Z]+'[a-zA-Z]+)|([a-zA-Z]+)|([0-9]+)|([^\sa-zA-Z0-9])/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    if (match[1]) {
      // whitespace — attach to next token via prefix space
      continue;
    }
    const raw = match[0];
    // Big words sometimes split (illustrative)
    if (/^[a-zA-Z]{8,}$/.test(raw)) {
      const mid = Math.ceil(raw.length / 2);
      tokens.push(raw.slice(0, mid));
      tokens.push(raw.slice(mid));
    } else {
      tokens.push(raw);
    }
  }
  // Reattach leading spaces for readability
  const out = [];
  let cursor = 0;
  for (const tok of tokens) {
    const idx = text.indexOf(tok, cursor);
    if (idx > cursor) out.push(" " + tok);
    else out.push(tok);
    cursor = idx + tok.length;
  }
  return out;
}

function renderTokens(text) {
  tokenOutput.innerHTML = "";
  if (!text.trim()) {
    tokenStats.innerHTML = "<em>Type something above.</em>";
    return;
  }
  const tokens = fauxTokenize(text);
  tokens.forEach((tok, i) => {
    const span = document.createElement("span");
    span.className = "token";
    span.textContent = tok;
    span.style.background = tokenColors[i % tokenColors.length];
    tokenOutput.appendChild(span);
  });
  const chars = text.length;
  const ratio = (chars / tokens.length).toFixed(2);
  tokenStats.innerHTML = `<strong>${tokens.length}</strong> tokens · <strong>${chars}</strong> characters · ~<strong>${ratio}</strong> chars per token`;
}
tokenInput.addEventListener("input", e => renderTokens(e.target.value));
renderTokens(tokenInput.value);

// ---------- Next-token prediction demo ----------
const predictPrompts = {
  capital: {
    text: "The capital of France is",
    options: [
      { token: "Paris", p: 0.92 },
      { token: "located", p: 0.03 },
      { token: "a", p: 0.02 },
      { token: "the", p: 0.02 },
      { token: "home", p: 0.01 }
    ]
  },
  roses: {
    text: "Roses are red, violets are",
    options: [
      { token: "blue", p: 0.78 },
      { token: "purple", p: 0.12 },
      { token: "violet", p: 0.04 },
      { token: "beautiful", p: 0.03 },
      { token: "in", p: 0.03 }
    ]
  },
  code: {
    text: "function add(a, b) { return",
    options: [
      { token: " a", p: 0.71 },
      { token: " (a", p: 0.14 },
      { token: " parseInt", p: 0.06 },
      { token: " Number", p: 0.05 },
      { token: " a+b", p: 0.04 }
    ]
  }
};
const predictPrompt = document.getElementById("predict-prompt");
const predictBars = document.getElementById("predict-bars");
const promptBtns = document.querySelectorAll(".prompt-btn");

function renderPrediction(key) {
  const data = predictPrompts[key];
  predictPrompt.textContent = data.text;
  predictBars.innerHTML = "";
  data.options.forEach((opt, i) => {
    const row = document.createElement("div");
    row.className = "predict-row" + (i === 0 ? " top" : "");
    row.innerHTML = `
      <div class="predict-token">${opt.token.replace(/ /g, "·")}</div>
      <div class="predict-bar-bg"><div class="predict-bar" style="width: 0%"></div></div>
      <div class="predict-pct">${Math.round(opt.p * 100)}%</div>
    `;
    predictBars.appendChild(row);
    requestAnimationFrame(() => {
      row.querySelector(".predict-bar").style.width = (opt.p * 100) + "%";
    });
  });
}
promptBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    promptBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderPrediction(btn.dataset.prompt);
  });
});
renderPrediction("capital");

