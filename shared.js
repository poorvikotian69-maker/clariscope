const CS_SAMPLES = {
  website:
    "Hi! We need a modern landing page with a contact form and pricing section. Make it look super clean and fast. Also maybe an admin dashboard later if budget allows, need it ready soon.",
  app:
    "Hey team, we want an MVP booking web app where users can book time slots and receive email reminders. Keep the UI sleek and intuitive. Not sure about payments or user login yet.",
  redesign:
    "Please redesign our old portfolio website so it feels fresh and modern. Keep the about page and project gallery, and make sure mobile works nicely."
};

const CS_VAGUE_GUIDANCE = {
  modern: "Define visual references, typography, and layout style",
  clean: "Specify minimalist spacing, sections, and content density",
  fast: "Set concrete load-time or Core Web Vitals targets",
  sleek: "Share 2–3 example UIs to align on look and feel",
  intuitive: "Clarify exact user steps and navigation flow",
  fresh: "Identify what feels outdated in the current design",
  nice: "Replace subjective quality with measurable acceptance criteria",
  nicely: "Specify mobile breakpoints and touch interactions",
  soon: "Lock an exact delivery date and review milestones",
  asap: "Confirm priority order and realistic turnaround date",
  maybe: "Decide if this is in-scope now or deferred to Phase 2",
  later: "Separate Phase 1 deliverables from future backlog items",
  easy: "Clarify user roles and required onboarding steps",
  better: "Define what metric or workflow must improve",
  scalable: "Estimate expected traffic and data volume",
  robust: "Specify error handling, backups, and uptime expectations",
  "user-friendly": "Define target user personas and accessibility needs"
};

function csEscapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function csEscapeAttr(str) {
  return csEscapeHtml(str).replaceAll("'", "&#39;");
}

function csShowToast(msg) {
  let toast = document.getElementById("csToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "csToast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(csShowToast._t);
  csShowToast._t = setTimeout(() => toast.classList.remove("show"), 2400);
}

function csGetUser() {
  try {
    return JSON.parse(localStorage.getItem("clariscope_user") || "null");
  } catch {
    return null;
  }
}

function csSetUser(userObj) {
  localStorage.setItem("clariscope_user", JSON.stringify(userObj));
}

function csClearUser() {
  localStorage.removeItem("clariscope_user");
}

function csGetSettings() {
  try {
    return JSON.parse(localStorage.getItem("clariscope_settings") || "{}");
  } catch {
    return {};
  }
}

function csSaveSettings(partial) {
  const current = csGetSettings();
  localStorage.setItem("clariscope_settings", JSON.stringify({ ...current, ...partial }));
}

function csGetApiKey() {
  return sessionStorage.getItem("clariscope_gemini_key") || "";
}

function csSetApiKey(key) {
  const clean = String(key || "").trim();
  if (clean) {
    sessionStorage.setItem("clariscope_gemini_key", clean);
  } else {
    sessionStorage.removeItem("clariscope_gemini_key");
  }
}

function csMountChrome(activePage) {
  const user = csGetUser();
  const header = document.getElementById("csHeader");
  if (!header) return;

  header.innerHTML = `
    <div class="topbar">
      <a class="brand" href="index.html">
        <div class="logo-box">CS</div>
        <div>
          <span class="brand-name">ClariScope</span>
          <span class="brand-sub">Client Scope Clarity Suite</span>
        </div>
      </a>

      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="index.html" class="nav-link ${activePage === "home" ? "active" : ""}">Home</a>
        <a href="workspace.html" class="nav-link ${activePage === "workspace" ? "active" : ""}">Workspace</a>
        <a href="settings.html" class="nav-link ${activePage === "settings" ? "active" : ""}">Settings</a>
        <a href="login.html" class="nav-pill ${activePage === "login" ? "active" : ""}">
          ${user ? `👤 ${csEscapeHtml(user.name)}` : "Sign In"}
        </a>

        <div class="more-menu-wrap">
          <button id="threeDotsBtn" type="button" class="dots-btn" aria-haspopup="true" aria-expanded="false" title="More options & settings">
            ⋮
          </button>
          <div id="threeDotsMenu" class="dots-menu" role="menu">
            <a href="index.html" role="menuitem">🏠 Home Page</a>
            <a href="workspace.html" role="menuitem">🧩 Scoping Workspace</a>
            <a href="settings.html" role="menuitem">⚙️ Settings &amp; API Key</a>
            <a href="login.html" role="menuitem">🔐 ${user ? "Switch Account" : "Login Page"}</a>
            <div class="menu-divider"></div>
            <button id="menuResetDemoBtn" type="button" role="menuitem">↺ Reset Saved Draft</button>
            ${user ? `<button id="menuSignOutBtn" type="button" role="menuitem" class="danger-item">🚪 Sign Out (${csEscapeHtml(user.name)})</button>` : ""}
          </div>
        </div>
      </nav>
    </div>
  `;

  const dotsBtn = document.getElementById("threeDotsBtn");
  const dotsMenu = document.getElementById("threeDotsMenu");

  dotsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dotsMenu.classList.toggle("open");
    dotsBtn.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", () => {
    dotsMenu.classList.remove("open");
    dotsBtn.setAttribute("aria-expanded", "false");
  });

  const resetDraftBtn = document.getElementById("menuResetDemoBtn");
  if (resetDraftBtn) {
    resetDraftBtn.addEventListener("click", () => {
      sessionStorage.removeItem("clariscope_draft_brief");
      csShowToast("Saved brief draft cleared");
      if (activePage === "workspace") {
        window.location.reload();
      }
    });
  }

  const signOutBtn = document.getElementById("menuSignOutBtn");
  if (signOutBtn) {
    signOutBtn.addEventListener("click", () => {
      csClearUser();
      csShowToast("Signed out");
      window.location.href = "login.html";
    });
  }
}

function csVerifyQuote(sourceText, quote) {
  if (!sourceText || !quote) return false;
  const s = sourceText.replace(/\s+/g, " ").toLowerCase();
  const q = quote.trim().replace(/\s+/g, " ").toLowerCase();
  return q.length > 0 && s.includes(q);
}

function csSplitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function csAnalyzeLocal(rawText) {
  const lower = rawText.toLowerCase();
  const sentences = csSplitSentences(rawText);

  const patterns = [
    { label: "Landing page / web application", re: /\b(landing page|website|web app|site|page)\b/i },
    { label: "Contact / inquiry form", re: /\b(contact form|inquiry form|form)\b/i },
    { label: "Pricing / plans section", re: /\b(pricing|plans|packages)\b/i },
    { label: "Slot booking / scheduling system", re: /\b(book|booking|schedule|appointment|slots?)\b/i },
    { label: "Email / user reminders", re: /\b(reminders?|notifications?|alerts?)\b/i },
    { label: "About page & project gallery", re: /\b(about|portfolio|gallery|projects)\b/i },
    { label: "Mobile-friendly layout", re: /\b(mobile|responsive)\b/i }
  ];

  const confirmed = [];
  for (const p of patterns) {
    const match = sentences.find((s) => p.re.test(s));
    if (match) {
      confirmed.push({
        text: p.label,
        quote: match,
        verified: csVerifyQuote(rawText, match)
      });
    }
  }

  const vague = [];
  for (const [word, tip] of Object.entries(CS_VAGUE_GUIDANCE)) {
    const re = new RegExp(`\\b${word.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\b`, "i");
    const match = sentences.find((s) => re.test(s));
    if (match) {
      vague.push({ word, tip, quote: match });
    }
  }

  const missing = [];
  if (!/\b(deadline|by\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d+\s*(days?|weeks?|months?)))\b/i.test(lower)) {
    missing.push("Target launch date & review milestones");
  }
  if (!/\b(budget|price|cost|₹|\$|inr|usd)\b/i.test(lower)) {
    missing.push("Approved budget & Phase 1 vs. Phase 2 scope boundary");
  }
  if (!/\b(copy|text|images|logo|brand|assets)\b/i.test(lower)) {
    missing.push("Content & brand asset ownership (text, images, logo)");
  }
  if (!/\b(login|auth|authentication|database|hosting|domain)\b/i.test(lower)) {
    missing.push("Authentication, database, and hosting/domain responsibilities");
  }

  const questions = [];
  if (vague.length > 0) {
    const words = vague.slice(0, 4).map((v) => `"${v.word}"`).join(", ");
    questions.push(
      `Could you share 2–3 reference examples or concrete criteria for what ${words} means for this project?`
    );
  }
  if (missing.some((m) => m.toLowerCase().includes("launch date"))) {
    questions.push("What is your target launch date, and are there any fixed interim review dates?");
  }
  if (missing.some((m) => m.toLowerCase().includes("budget"))) {
    questions.push("What is the budget range for Phase 1, and should optional items be moved to a future phase?");
  }
  if (missing.some((m) => m.toLowerCase().includes("asset"))) {
    questions.push("Will your team provide final copy, images, and brand assets before development begins?");
  }
  if (missing.some((m) => m.toLowerCase().includes("authentication"))) {
    questions.push("Do users need login accounts or payment processing in v1, and where will the site be hosted?");
  }

  return { confirmed, vague, missing, questions };
}

async function csAnalyzeWithGemini(rawText, apiKey) {
  const prompt = `Analyze this client project request without inventing any unstated requirements.
Return STRICT JSON with keys:
- "confirmed": array of {"text": string, "quote": string} where "quote" is an EXACT substring from the client text.
- "vague": array of {"word": string, "tip": string, "quote": string} where "quote" is an EXACT substring from the client text.
- "missing": array of strings representing missing scope decisions.
- "questions": array of clear clarification questions for the client.

Client text:
"""${rawText}"""`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2
      }
    })
  });

  if (!res.ok) throw new Error("Gemini request failed");
  const json = await res.json();
  const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const parsed = JSON.parse(raw);

  return {
    confirmed: (Array.isArray(parsed.confirmed) ? parsed.confirmed : []).map((c) => ({
      text: String(c.text || "").trim(),
      quote: String(c.quote || "").trim(),
      verified: csVerifyQuote(rawText, String(c.quote || ""))
    })),
    vague: Array.isArray(parsed.vague) ? parsed.vague : [],
    missing: Array.isArray(parsed.missing) ? parsed.missing : [],
    questions: Array.isArray(parsed.questions) ? parsed.questions : []
  };
}