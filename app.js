/* ==========================================================================
   Meridian Learning Studio — Application Controller
   Strictly manages the 3 Core Sections: LMS, PPT, and Activities.
   ========================================================================== */

(function () {
  const DATA = window.COURSE_DATA;
  const STORAGE_KEY = "meridian_lms_completed_v1";

  const state = {
    activeSection: "lms",
    activeModuleId: DATA.lmsModules[0].id,
    completedModules: loadCompletedModules(),
    activeDeckId: DATA.pptDecks[0].id,
    activeSlideIndex: 0,
    showNotes: true,
    theaterMode: false,
    activeActivityId: "quiz",
    quizAnswers: {},
    quizChecked: false,
    uriLabInputs: {},
    uriLabChecked: {},
    scenarioChoices: {},
    scenarioRevealed: {},
    contractAnswers: {}
  };

  function loadCompletedModules() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCompletedModules() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.completedModules));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* --------------------------------------------------------------------------
     Section Navigation (Strictly LMS, PPT, Activities)
     -------------------------------------------------------------------------- */
  function switchSection(sectionName, scrollIntoView = false) {
    if (!["lms", "ppt", "activities"].includes(sectionName)) return;
    state.activeSection = sectionName;

    document.querySelectorAll(".nav-pill").forEach((btn) => {
      const isMatch = btn.dataset.section === sectionName;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    document.querySelectorAll(".workspace-section").forEach((sec) => {
      const isTarget = sec.id === `section-${sectionName}`;
      sec.hidden = !isTarget;
      sec.classList.toggle("active", isTarget);
    });

    if (scrollIntoView) {
      const targetEl = document.getElementById(`section-${sectionName}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function bindGlobalNavigation() {
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchSection(btn.dataset.section, false);
      });
    });

    document.querySelectorAll("[data-jump-section]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchSection(btn.dataset.jumpSection, true);
      });
    });
  }

  /* --------------------------------------------------------------------------
     SECTION 1: LMS Renderer
     -------------------------------------------------------------------------- */
  function renderLmsProgress() {
    const total = DATA.lmsModules.length;
    const doneCount = state.completedModules.filter((id) =>
      DATA.lmsModules.some((m) => m.id === id)
    ).length;
    const pct = Math.round((doneCount / total) * 100);

    document.getElementById("lms-progress-text").textContent =
      `${doneCount} of ${total} lessons completed`;
    document.getElementById("lms-progress-fill").style.width = `${pct}%`;
  }

  function renderLmsSidebar() {
    const listEl = document.getElementById("lms-module-list");
    listEl.innerHTML = DATA.lmsModules
      .map((mod) => {
        const isActive = mod.id === state.activeModuleId;
        const isDone = state.completedModules.includes(mod.id);
        return `
          <li>
            <button type="button"
              class="module-nav-btn ${isActive ? "active" : ""} ${isDone ? "completed" : ""}"
              data-module-id="${escapeHtml(mod.id)}"
              aria-current="${isActive ? "step" : "false"}">
              <span class="module-num" aria-hidden="true">
                <span class="module-num-label">${escapeHtml(mod.number)}</span>
              </span>
              <span class="module-btn-meta">
                <span class="module-btn-title">${escapeHtml(mod.shortTitle)}</span>
                <span class="module-btn-sub">${escapeHtml(mod.duration)}${isDone ? " · Completed" : ""}</span>
              </span>
            </button>
          </li>
        `;
      })
      .join("");

    listEl.querySelectorAll(".module-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeModuleId = btn.dataset.moduleId;
        renderLmsSidebar();
        renderLmsReader();
      });
    });
  }

  function renderLmsReader() {
    const readerEl = document.getElementById("lms-reader");
    const modIndex = DATA.lmsModules.findIndex((m) => m.id === state.activeModuleId);
    const mod = DATA.lmsModules[modIndex] || DATA.lmsModules[0];
    const isCompleted = state.completedModules.includes(mod.id);
    const prevMod = modIndex > 0 ? DATA.lmsModules[modIndex - 1] : null;
    const nextMod = modIndex < DATA.lmsModules.length - 1 ? DATA.lmsModules[modIndex + 1] : null;

    const outlineItems = mod.outline
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    const sectionsHtml = mod.sections
      .map((sec) => {
        const paragraphsHtml = (sec.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join("");

        const bulletsHtml = sec.bullets
          ? `<ul class="lesson-bullets">${sec.bullets
              .map(
                (b) =>
                  `<li><strong>${escapeHtml(b.label)}:</strong> ${escapeHtml(b.text)}</li>`
              )
              .join("")}</ul>`
          : "";

        const calloutHtml = sec.callout
          ? `<div class="callout-peach">
               <strong>${escapeHtml(sec.callout.title)}</strong>
               <span>${escapeHtml(sec.callout.text)}</span>
             </div>`
          : "";

        const codeHtml = sec.codeBlock
          ? `<div class="code-card">
               <div class="code-card-head">
                 <span>${escapeHtml(sec.codeBlock.label)}</span>
               </div>
               <pre><code>${escapeHtml(sec.codeBlock.code)}</code></pre>
             </div>`
          : "";

        const tableHtml = sec.table
          ? `<div class="table-scroll">
               <table class="editorial-table">
                 <thead>
                   <tr>${sec.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
                 </thead>
                 <tbody>
                   ${sec.table.rows
                     .map(
                       (row) =>
                         `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`
                     )
                     .join("")}
                 </tbody>
               </table>
             </div>`
          : "";

        const diagramHtml = sec.diagram
          ? `<div class="architecture-diagram" role="img" aria-label="Enterprise hybrid integration topology">
               ${sec.diagram
                 .map((node) =>
                   node.arrow
                     ? `<div class="arch-arrow" aria-hidden="true">${escapeHtml(node.arrow)}</div>`
                     : `<div class="arch-tier ${escapeHtml(node.style)}">${escapeHtml(node.label)}</div>`
                 )
                 .join("")}
             </div>`
          : "";

        return `
          <section class="lesson-block">
            <h4>${escapeHtml(sec.heading)}</h4>
            ${paragraphsHtml}
            ${bulletsHtml}
            ${diagramHtml}
            ${tableHtml}
            ${codeHtml}
            ${calloutHtml}
          </section>
        `;
      })
      .join("");

    readerEl.innerHTML = `
      <div class="lesson-banner">
        <div class="lesson-banner-top">
          <span class="lesson-pill">Module ${escapeHtml(mod.number)}</span>
          <span class="lesson-duration">${escapeHtml(mod.duration)}</span>
        </div>
        <h3>${escapeHtml(mod.title)}</h3>
        <p>${escapeHtml(mod.summary)}</p>
      </div>

      <div class="lesson-body">
        <div class="outline-box">
          <h4>Lesson Outline</h4>
          <ol class="outline-list">${outlineItems}</ol>
        </div>
        ${sectionsHtml}
      </div>

      <div class="lesson-footer">
        <div class="lesson-footer-actions">
          <button type="button" class="btn ${isCompleted ? "btn-secondary" : "btn-primary"}" id="toggle-complete-btn">
            ${isCompleted ? "✓ Completed (Mark Unread)" : "Mark Lesson Complete"}
          </button>
          <button type="button" class="btn btn-secondary" id="open-related-deck-btn">
            View Related Slides
          </button>
          <button type="button" class="btn btn-secondary" id="open-related-activity-btn">
            Practice Activity
          </button>
        </div>

        <div class="lesson-footer-actions">
          ${
            prevMod
              ? `<button type="button" class="btn btn-secondary btn-sm" id="lms-prev-btn">← Module ${escapeHtml(prevMod.number)}</button>`
              : ""
          }
          ${
            nextMod
              ? `<button type="button" class="btn btn-primary btn-sm" id="lms-next-btn">Module ${escapeHtml(nextMod.number)} →</button>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("toggle-complete-btn").addEventListener("click", () => {
      if (state.completedModules.includes(mod.id)) {
        state.completedModules = state.completedModules.filter((id) => id !== mod.id);
      } else {
        state.completedModules.push(mod.id);
      }
      saveCompletedModules();
      renderLmsProgress();
      renderLmsSidebar();
      renderLmsReader();
    });

    document.getElementById("open-related-deck-btn").addEventListener("click", () => {
      state.activeDeckId = mod.relatedDeckId;
      state.activeSlideIndex = 0;
      renderPptDeckLibrary();
      renderPptStage();
      switchSection("ppt", true);
    });

    document.getElementById("open-related-activity-btn").addEventListener("click", () => {
      const mapAct = {
        "act-quiz": "quiz",
        "act-uri-lab": "uri-lab",
        "act-scenarios": "scenarios",
        "act-contract-lab": "contract-lab"
      };
      state.activeActivityId = mapAct[mod.relatedActivityId] || "quiz";
      renderActivityTabs();
      renderActivityWorkspace();
      switchSection("activities", true);
    });

    const prevBtn = document.getElementById("lms-prev-btn");
    if (prevBtn && prevMod) {
      prevBtn.addEventListener("click", () => {
        state.activeModuleId = prevMod.id;
        renderLmsSidebar();
        renderLmsReader();
        readerEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    const nextBtn = document.getElementById("lms-next-btn");
    if (nextBtn && nextMod) {
      nextBtn.addEventListener("click", () => {
        state.activeModuleId = nextMod.id;
        renderLmsSidebar();
        renderLmsReader();
        readerEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  /* --------------------------------------------------------------------------
     SECTION 2: PPT Slide Deck Library & Viewer
     -------------------------------------------------------------------------- */
  function getActiveDeck() {
    return DATA.pptDecks.find((d) => d.id === state.activeDeckId) || DATA.pptDecks[0];
  }

  function renderPptDeckLibrary() {
    const grid = document.getElementById("deck-library-grid");
    const totalSlides = DATA.pptDecks.reduce((acc, d) => acc + d.slides.length, 0);
    document.getElementById("ppt-deck-count").textContent =
      `${DATA.pptDecks.length} Decks · ${totalSlides} Slides`;

    grid.innerHTML = DATA.pptDecks
      .map((deck) => {
        const isActive = deck.id === state.activeDeckId;
        return `
          <button type="button"
            role="tab"
            aria-selected="${isActive}"
            class="deck-card ${isActive ? "active" : ""}"
            data-deck-id="${escapeHtml(deck.id)}">
            <div class="deck-card-top">
              <span class="deck-card-num">${escapeHtml(deck.tag)}</span>
              <span class="deck-card-slides">${deck.slides.length} slides</span>
            </div>
            <h3>${escapeHtml(deck.title)}</h3>
            <p>${escapeHtml(deck.description)}</p>
          </button>
        `;
      })
      .join("");

    grid.querySelectorAll(".deck-card").forEach((card) => {
      card.addEventListener("click", () => {
        state.activeDeckId = card.dataset.deckId;
        state.activeSlideIndex = 0;
        renderPptDeckLibrary();
        renderPptStage();
      });
    });
  }

  function renderSlideHtml(slide, index, total, deckTitle) {
    const themeClass = `theme-${slide.theme || "editorial"}`;
    const columnsHtml = slide.columns
      ? `<div class="slide-columns">
           ${slide.columns
             .map(
               (col) => `
                 <div class="slide-panel ${col.accent ? "accent" : ""}">
                   <h4>${escapeHtml(col.title)}</h4>
                   ${
                     col.items
                       ? `<ul>${col.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}</ul>`
                       : ""
                   }
                   ${col.code ? `<pre class="slide-code"><code>${escapeHtml(col.code)}</code></pre>` : ""}
                 </div>
               `
             )
             .join("")}
         </div>`
      : "";

    const bulletsHtml = slide.bullets
      ? `<ul class="slide-bullets">${slide.bullets
          .map((b) => `<li>${escapeHtml(b)}</li>`)
          .join("")}</ul>`
      : "";

    const codeHtml = slide.code
      ? `<pre class="slide-code"><code>${escapeHtml(slide.code)}</code></pre>`
      : "";

    return `
      <div class="slide-surface ${escapeHtml(themeClass)}">
        <div class="slide-top-bar">
          <span class="slide-kicker">${escapeHtml(slide.kicker)}</span>
          <span class="slide-num-badge">Slide ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
        </div>
        <div class="slide-main">
          <h3 class="slide-title">${escapeHtml(slide.title)}</h3>
          ${slide.lead ? `<p class="slide-lead">${escapeHtml(slide.lead)}</p>` : ""}
          ${bulletsHtml}
          ${columnsHtml}
          ${codeHtml}
        </div>
        <div class="slide-footer-bar">
          <span>${escapeHtml(slide.footerLeft || deckTitle)}</span>
          <span>Meridian Learning Studio</span>
        </div>
      </div>
    `;
  }

  function renderPptStage() {
    const deck = getActiveDeck();
    const total = deck.slides.length;
    if (state.activeSlideIndex >= total) state.activeSlideIndex = 0;
    const slide = deck.slides[state.activeSlideIndex];

    document.getElementById("ppt-active-deck-tag").textContent = deck.tag;
    document.getElementById("ppt-active-deck-title").textContent = deck.title;
    document.getElementById("ppt-slide-counter").textContent = `${state.activeSlideIndex + 1} / ${total}`;

    const prevBtn = document.getElementById("ppt-prev-btn");
    const nextBtn = document.getElementById("ppt-next-btn");
    prevBtn.disabled = state.activeSlideIndex === 0;
    nextBtn.disabled = state.activeSlideIndex === total - 1;

    document.getElementById("ppt-slide-viewport").innerHTML = renderSlideHtml(
      slide,
      state.activeSlideIndex,
      total,
      deck.title
    );

    const notesPanel = document.getElementById("ppt-notes-panel");
    notesPanel.hidden = !state.showNotes;
    document.getElementById("ppt-notes-text").textContent = slide.notes || "";

    const thumbsEl = document.getElementById("ppt-thumbnails");
    thumbsEl.innerHTML = deck.slides
      .map((s, idx) => {
        const isActive = idx === state.activeSlideIndex;
        return `
          <button type="button"
            class="thumb-btn ${isActive ? "active" : ""}"
            data-slide-idx="${idx}"
            aria-current="${isActive ? "true" : "false"}">
            <span class="thumb-num">SLIDE ${String(idx + 1).padStart(2, "0")}</span>
            <span class="thumb-title">${escapeHtml(s.title)}</span>
          </button>
        `;
      })
      .join("");

    thumbsEl.querySelectorAll(".thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeSlideIndex = Number(btn.dataset.slideIdx);
        renderPptStage();
      });
    });
  }

  function bindPptControls() {
    document.getElementById("ppt-prev-btn").addEventListener("click", () => {
      if (state.activeSlideIndex > 0) {
        state.activeSlideIndex -= 1;
        renderPptStage();
      }
    });

    document.getElementById("ppt-next-btn").addEventListener("click", () => {
      const deck = getActiveDeck();
      if (state.activeSlideIndex < deck.slides.length - 1) {
        state.activeSlideIndex += 1;
        renderPptStage();
      }
    });

    const notesBtn = document.getElementById("ppt-notes-toggle");
    notesBtn.addEventListener("click", () => {
      state.showNotes = !state.showNotes;
      notesBtn.setAttribute("aria-pressed", String(state.showNotes));
      renderPptStage();
    });

    const focusBtn = document.getElementById("ppt-fullscreen-btn");
    const stageWrap = document.getElementById("ppt-stage-wrapper");
    focusBtn.addEventListener("click", () => {
      state.theaterMode = !state.theaterMode;
      stageWrap.classList.toggle("theater-mode", state.theaterMode);
      focusBtn.textContent = state.theaterMode ? "Exit Focus View" : "Focus View";
    });

    document.addEventListener("keydown", (e) => {
      if (state.activeSection !== "ppt") return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      const deck = getActiveDeck();
      if (e.key === "ArrowRight" && state.activeSlideIndex < deck.slides.length - 1) {
        state.activeSlideIndex += 1;
        renderPptStage();
      } else if (e.key === "ArrowLeft" && state.activeSlideIndex > 0) {
        state.activeSlideIndex -= 1;
        renderPptStage();
      } else if (e.key === "Escape" && state.theaterMode) {
        state.theaterMode = false;
        stageWrap.classList.remove("theater-mode");
        focusBtn.textContent = "Focus View";
      }
    });
  }

  /* --------------------------------------------------------------------------
     SECTION 3: Activities (4 Hands-On Tasks)
     -------------------------------------------------------------------------- */
  const ACTIVITY_META = [
    { id: "quiz", type: "Activity 01 · Concept Check", title: "Knowledge Check Quiz" },
    { id: "uri-lab", type: "Activity 02 · Hands-On Refactor", title: "RESTful URI & Method Lab" },
    { id: "scenarios", type: "Activity 03 · Architecture Studio", title: "Protocol Selection Scenarios" },
    { id: "contract-lab", type: "Activity 04 · Contract Engineering", title: "SOAP, WSDL & OpenAPI Inspector" }
  ];

  function renderActivityTabs() {
    const tabsEl = document.getElementById("activity-tabs");
    tabsEl.innerHTML = ACTIVITY_META.map((act) => {
      const isActive = act.id === state.activeActivityId;
      return `
        <button type="button"
          role="tab"
          aria-selected="${isActive}"
          class="activity-tab-btn ${isActive ? "active" : ""}"
          data-activity-id="${escapeHtml(act.id)}">
          <span class="activity-tab-type">${escapeHtml(act.type)}</span>
          <span class="activity-tab-title">${escapeHtml(act.title)}</span>
        </button>
      `;
    }).join("");

    tabsEl.querySelectorAll(".activity-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeActivityId = btn.dataset.activityId;
        renderActivityTabs();
        renderActivityWorkspace();
      });
    });
  }

  function renderActivityWorkspace() {
    const container = document.getElementById("activity-workspace");
    if (state.activeActivityId === "quiz") {
      renderQuizActivity(container);
    } else if (state.activeActivityId === "uri-lab") {
      renderUriLabActivity(container);
    } else if (state.activeActivityId === "scenarios") {
      renderScenariosActivity(container);
    } else {
      renderContractInspectorActivity(container);
    }
  }

  function renderQuizActivity(container) {
    const questions = DATA.activities.quiz;
    const answeredCount = Object.keys(state.quizAnswers).length;
    const correctCount = questions.reduce(
      (sum, q) => sum + (state.quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );

    const cardsHtml = questions
      .map((q, idx) => {
        const chosen = state.quizAnswers[q.id];
        const letters = ["A", "B", "C", "D"];
        const optionsHtml = q.options
          .map((opt, oIdx) => {
            let cls = "";
            if (state.quizChecked) {
              if (oIdx === q.correctIndex) cls = "correct";
              else if (chosen === oIdx) cls = "incorrect";
            } else if (chosen === oIdx) {
              cls = "selected";
            }
            return `
              <button type="button"
                class="option-btn ${cls}"
                data-qid="${escapeHtml(q.id)}"
                data-oidx="${oIdx}"
                ${state.quizChecked ? "disabled" : ""}>
                <span class="option-letter">${letters[oIdx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join("");

        let feedbackHtml = "";
        if (state.quizChecked) {
          const isRight = chosen === q.correctIndex;
          feedbackHtml = `
            <div class="feedback-banner ${isRight ? "success" : "error"}">
              <strong>${isRight ? "Correct:" : "Review Concept:"}</strong> ${escapeHtml(q.explanation)}
            </div>
          `;
        }

        return `
          <div class="task-card">
            <div class="task-card-header">
              <div>
                <span class="task-num">Question ${idx + 1} of ${questions.length}</span>
                <p class="task-question">${escapeHtml(q.question)}</p>
              </div>
            </div>
            <div class="option-grid">${optionsHtml}</div>
            ${feedbackHtml}
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <span class="hero-badge">Activity 01 · Self-Assessment</span>
          <h3>Conceptual Knowledge Check</h3>
          <p>Verify your understanding of Web Services vs. APIs, REST constraints, HTTP idempotency, SOAP/WSDL layers, and Design-First OpenAPI.</p>
        </div>
        <span class="lesson-pill">${answeredCount} / ${questions.length} Answered</span>
      </div>
      <div class="activity-body">
        ${cardsHtml}
        <div class="activity-actions-bar">
          <div>
            ${
              state.quizChecked
                ? `<span class="badge-soft">Result: ${correctCount} / ${questions.length} Correct</span>`
                : `<span class="hint-text">Select one answer per question, then check your answers.</span>`
            }
          </div>
          <div class="lesson-footer-actions">
            <button type="button" class="btn btn-secondary" id="quiz-reset-btn">Reset Answers</button>
            <button type="button" class="btn btn-primary" id="quiz-check-btn" ${state.quizChecked ? "disabled" : ""}>
              Check Answers
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quizAnswers[btn.dataset.qid] = Number(btn.dataset.oidx);
        renderActivityWorkspace();
      });
    });

    document.getElementById("quiz-check-btn").addEventListener("click", () => {
      state.quizChecked = true;
      renderActivityWorkspace();
    });

    document.getElementById("quiz-reset-btn").addEventListener("click", () => {
      state.quizAnswers = {};
      state.quizChecked = false;
      renderActivityWorkspace();
    });
  }

  function normalizeUri(uri) {
    return String(uri || "")
      .trim()
      .toLowerCase()
      .replace(/\/+$/, "");
  }

  function renderUriLabActivity(container) {
    const labs = DATA.activities.uriLab;

    const cardsHtml = labs
      .map((lab, idx) => {
        const entry = state.uriLabInputs[lab.id] || {
          method: "GET",
          uri: "",
          idempotent: "idempotent"
        };
        const checked = Boolean(state.uriLabChecked[lab.id]);

        const methodMatch = entry.method === lab.expectedMethod;
        const normalizedInput = normalizeUri(entry.uri);
        const normalizedTarget = normalizeUri(lab.expectedUri);
        const uriMatch =
          normalizedInput === normalizedTarget ||
          normalizedInput === normalizedTarget.replace(/^\/v1/, "");
        const idempMatch = entry.idempotent === lab.expectedIdempotent;
        const allCorrect = methodMatch && uriMatch && idempMatch;

        return `
          <div class="task-card">
            <div class="task-card-header">
              <div>
                <span class="task-num">Exercise ${idx + 1}</span>
                <p class="task-question">${escapeHtml(lab.prompt)}</p>
              </div>
              <span class="bad-endpoint">Legacy RPC: ${escapeHtml(lab.badEndpoint)}</span>
            </div>

            <div class="lab-row">
              <div class="field-group">
                <label for="uri-input-${escapeHtml(lab.id)}">RESTful Resource URI</label>
                <input type="text"
                  id="uri-input-${escapeHtml(lab.id)}"
                  class="field-control lab-uri-input"
                  data-lab-id="${escapeHtml(lab.id)}"
                  placeholder="e.g. ${escapeHtml(lab.expectedUri)}"
                  value="${escapeHtml(entry.uri)}">
              </div>

              <div class="field-group">
                <label for="method-select-${escapeHtml(lab.id)}">HTTP Method</label>
                <select id="method-select-${escapeHtml(lab.id)}" class="field-control lab-method-select" data-lab-id="${escapeHtml(lab.id)}">
                  ${["GET", "POST", "PUT", "DELETE"]
                    .map(
                      (m) =>
                        `<option value="${m}" ${entry.method === m ? "selected" : ""}>${m}</option>`
                    )
                    .join("")}
                </select>
              </div>

              <div class="field-group">
                <label for="idemp-select-${escapeHtml(lab.id)}">Idempotency</label>
                <select id="idemp-select-${escapeHtml(lab.id)}" class="field-control lab-idemp-select" data-lab-id="${escapeHtml(lab.id)}">
                  <option value="idempotent" ${entry.idempotent === "idempotent" ? "selected" : ""}>Idempotent</option>
                  <option value="non-idempotent" ${entry.idempotent === "non-idempotent" ? "selected" : ""}>Non-idempotent</option>
                </select>
              </div>
            </div>

            <div style="margin-top: 0.9rem; display: flex; gap: 0.6rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary btn-sm lab-verify-btn" data-lab-id="${escapeHtml(lab.id)}">
                Validate Refactor
              </button>
              <button type="button" class="btn btn-secondary btn-sm lab-solution-btn" data-lab-id="${escapeHtml(lab.id)}">
                Fill Model Answer
              </button>
            </div>

            ${
              checked
                ? `<div class="feedback-banner ${allCorrect ? "success" : "info"}">
                     <strong>${
                       allCorrect
                         ? "Well modeled!"
                         : `Model Solution: ${escapeHtml(lab.expectedMethod)} ${escapeHtml(lab.expectedUri)} (${escapeHtml(lab.expectedIdempotent)})`
                     }</strong><br>
                     ${escapeHtml(lab.rationale)}
                   </div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <span class="hero-badge">Activity 02 · Hands-On Practice</span>
          <h3>RESTful URI &amp; HTTP Method Refactoring Lab</h3>
          <p>Convert action-verb RPC endpoints into clean plural-noun REST resources, pair them with the proper HTTP verb, and classify idempotency.</p>
        </div>
        <span class="lesson-pill">${labs.length} Endpoints</span>
      </div>
      <div class="activity-body">
        ${cardsHtml}
      </div>
    `;

    const ensureEntry = (labId) => {
      if (!state.uriLabInputs[labId]) {
        state.uriLabInputs[labId] = { method: "GET", uri: "", idempotent: "idempotent" };
      }
      return state.uriLabInputs[labId];
    };

    container.querySelectorAll(".lab-uri-input").forEach((inp) => {
      inp.addEventListener("input", () => {
        ensureEntry(inp.dataset.labId).uri = inp.value;
      });
    });

    container.querySelectorAll(".lab-method-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        ensureEntry(sel.dataset.labId).method = sel.value;
      });
    });

    container.querySelectorAll(".lab-idemp-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        ensureEntry(sel.dataset.labId).idempotent = sel.value;
      });
    });

    container.querySelectorAll(".lab-verify-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.uriLabChecked[btn.dataset.labId] = true;
        renderActivityWorkspace();
      });
    });

    container.querySelectorAll(".lab-solution-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lab = labs.find((l) => l.id === btn.dataset.labId);
        if (!lab) return;
        state.uriLabInputs[lab.id] = {
          method: lab.expectedMethod,
          uri: lab.expectedUri,
          idempotent: lab.expectedIdempotent
        };
        state.uriLabChecked[lab.id] = true;
        renderActivityWorkspace();
      });
    });
  }

  function renderScenariosActivity(container) {
    const scenarios = DATA.activities.scenarios;

    const cardsHtml = scenarios
      .map((sc, idx) => {
        const picked = state.scenarioChoices[sc.id];
        const revealed = Boolean(state.scenarioRevealed[sc.id]);
        const letters = ["A", "B", "C"];

        const optionsHtml = sc.options
          .map((opt, oIdx) => {
            let cls = "";
            if (revealed) {
              if (oIdx === sc.recommendedIndex) cls = "correct";
              else if (picked === oIdx) cls = "incorrect";
            } else if (picked === oIdx) {
              cls = "selected";
            }
            return `
              <button type="button"
                class="option-btn ${cls}"
                data-scid="${escapeHtml(sc.id)}"
                data-oidx="${oIdx}">
                <span class="option-letter">${letters[oIdx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join("");

        return `
          <div class="task-card">
            <div class="task-card-header">
              <div>
                <span class="task-num">Case Study ${idx + 1}</span>
                <p class="task-question">${escapeHtml(sc.title)}</p>
              </div>
            </div>
            <p style="margin: 0 0 0.85rem; color: var(--text-main);">${escapeHtml(sc.context)}</p>
            <div class="option-grid">${optionsHtml}</div>
            <div style="margin-top: 0.85rem;">
              <button type="button" class="btn btn-primary btn-sm sc-reveal-btn" data-scid="${escapeHtml(sc.id)}">
                ${revealed ? "Architectural Rationale Shown" : "Compare with Model Architecture"}
              </button>
            </div>
            ${
              revealed
                ? `<div class="feedback-banner ${picked === sc.recommendedIndex ? "success" : "info"}">
                     <strong>Recommended Pattern: ${escapeHtml(sc.options[sc.recommendedIndex])}</strong><br>
                     ${escapeHtml(sc.rationale)}
                   </div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <span class="hero-badge">Activity 03 · Architectural Decision Workshop</span>
          <h3>Domain-Specific Protocol Selection</h3>
          <p>Analyze enterprise requirements—latency, caching, ACID transactions, untrusted proxies, and legacy adapters—to choose the optimal integration style.</p>
        </div>
        <span class="lesson-pill">${scenarios.length} Scenarios</span>
      </div>
      <div class="activity-body">
        ${cardsHtml}

        <div class="task-card" style="background: #ffffff;">
          <span class="task-num">Open Reflection Prompt</span>
          <p class="task-question">Draft a brief API Governance Policy for a hybrid enterprise</p>
          <p style="margin: 0.4rem 0 0.75rem; font-size: 0.9rem; color: var(--text-muted);">
            Outline how your engineering team will wrap legacy SOAP systems, mandate OpenAPI 3.2 contracts, and standardize versioning and error payloads.
          </p>
          <textarea class="field-textarea" id="governance-reflection-box" placeholder="Write your integration strategy notes here..."></textarea>
          <div class="checklist-box" aria-label="Self-review governance checklist">
            <label class="checklist-item"><input type="checkbox"> Includes a REST Façade / API Gateway shielding mobile clients from SOAP XML</label>
            <label class="checklist-item"><input type="checkbox"> Mandates Design-First OpenAPI 3.2 YAML/JSON specs in Git before implementation</label>
            <label class="checklist-item"><input type="checkbox"> Specifies CI/CD contract linting (e.g., Spectral), URI versioning (/v1/), and error catalogs</label>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scenarioChoices[btn.dataset.scid] = Number(btn.dataset.oidx);
        renderActivityWorkspace();
      });
    });

    container.querySelectorAll(".sc-reveal-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scenarioRevealed[btn.dataset.scid] = true;
        renderActivityWorkspace();
      });
    });
  }

  function renderContractInspectorActivity(container) {
    const items = DATA.activities.contractInspectors;
    const letters = ["A", "B", "C", "D"];

    const cardsHtml = items
      .map((item, idx) => {
        const picked = state.contractAnswers[item.id];
        const hasPicked = typeof picked === "number";

        const optionsHtml = item.options
          .map((opt, oIdx) => {
            let cls = "";
            if (hasPicked) {
              if (oIdx === item.correctIndex) cls = "correct";
              else if (picked === oIdx) cls = "incorrect";
            }
            return `
              <button type="button"
                class="option-btn ${cls}"
                data-ciid="${escapeHtml(item.id)}"
                data-oidx="${oIdx}">
                <span class="option-letter">${letters[oIdx]}</span>
                <span><code>${escapeHtml(opt)}</code></span>
              </button>
            `;
          })
          .join("");

        return `
          <div class="task-card">
            <span class="task-num">Inspection ${idx + 1}</span>
            <p class="task-question" style="margin-bottom: 0.75rem;">${escapeHtml(item.prompt)}</p>
            <div class="option-grid">${optionsHtml}</div>
            ${
              hasPicked
                ? `<div class="feedback-banner ${picked === item.correctIndex ? "success" : "error"}">
                     <strong>${picked === item.correctIndex ? "Verified:" : "Check Contract Spec:"}</strong> ${escapeHtml(item.explanation)}
                   </div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <span class="hero-badge">Activity 04 · Contract Engineering</span>
          <h3>SOAP, WSDL &amp; OpenAPI 3.2 Inspector</h3>
          <p>Identify structural elements across XML SOAP envelopes, WSDL definitions, and Design-First OpenAPI 3.2 specifications.</p>
        </div>
        <span class="lesson-pill">4 Inspections</span>
      </div>
      <div class="activity-body">
        ${cardsHtml}
      </div>
    `;

    container.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.contractAnswers[btn.dataset.ciid] = Number(btn.dataset.oidx);
        renderActivityWorkspace();
      });
    });
  }

  /* --------------------------------------------------------------------------
     Initialize Platform
     -------------------------------------------------------------------------- */
  function init() {
    bindGlobalNavigation();
    renderLmsProgress();
    renderLmsSidebar();
    renderLmsReader();

    renderPptDeckLibrary();
    renderPptStage();
    bindPptControls();

    renderActivityTabs();
    renderActivityWorkspace();
  }

  init();
})();
