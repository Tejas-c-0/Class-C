const form = document.querySelector("#builder-form");
const scenarioSelect = document.querySelector("#scenarioId");
const scenarioStrip = document.querySelector("#scenario-strip");
const statusMessage = document.querySelector("#statusMessage");
const healthBadge = document.querySelector("#healthBadge");
const emptyState = document.querySelector("#emptyState");
const resultRoot = document.querySelector("#resultRoot");
const submitButton = document.querySelector("#submitButton");

const fieldIds = {
  mode: document.querySelector("#mode"),
  gradeBand: document.querySelector("#gradeBand"),
  subject: document.querySelector("#subject"),
  connectivityMode: document.querySelector("#connectivityMode"),
  languages: document.querySelector("#languages"),
  teacherGoal: document.querySelector("#teacherGoal"),
  sourceText: document.querySelector("#sourceText"),
  artifactImage: document.querySelector("#artifactImage")
};

let scenarios = [];

function setStatus(message, tone = "neutral") {
  statusMessage.textContent = message;
  statusMessage.dataset.tone = tone;
}

function parseLanguages(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function createList(items = []) {
  const list = document.createElement("ul");

  for (const item of items) {
    const row = document.createElement("li");
    row.textContent = item;
    list.appendChild(row);
  }

  return list;
}

function renderKeyValueList(root, items) {
  root.innerHTML = "";

  for (const item of items) {
    const block = document.createElement("div");
    block.className = "kv-row";

    const title = document.createElement("strong");
    title.textContent = item.label;

    const text = document.createElement("p");
    text.textContent = item.value;

    block.append(title, text);
    root.appendChild(block);
  }
}

function renderTeacherPlan(plan) {
  const root = document.querySelector("#teacherPlan");
  root.innerHTML = "";

  renderKeyValueList(root, [
    { label: "Hook", value: plan.hook },
    { label: "Mini-lesson", value: plan.miniLesson },
    { label: "Offline fallback", value: plan.offlineFallback }
  ]);

  const objectives = document.createElement("div");
  objectives.className = "sub-block";
  objectives.innerHTML = "<strong>Learning objectives</strong>";
  objectives.appendChild(createList(plan.learningObjectives));
  root.appendChild(objectives);

  const activities = document.createElement("div");
  activities.className = "sub-block";
  activities.innerHTML = "<strong>Activities</strong>";
  activities.appendChild(createList(plan.activities));
  root.appendChild(activities);

  const checks = document.createElement("div");
  checks.className = "sub-block";
  checks.innerHTML = "<strong>Checks for understanding</strong>";
  checks.appendChild(createList(plan.checksForUnderstanding));
  root.appendChild(checks);
}

function renderSafetyChecks(safetyChecks) {
  const root = document.querySelector("#safetyChecks");
  root.innerHTML = "";

  const evidence = document.createElement("div");
  evidence.className = "sub-block";
  evidence.innerHTML = "<strong>Grounded evidence</strong>";
  evidence.appendChild(createList(safetyChecks.groundedEvidence));
  root.appendChild(evidence);

  const uncertainties = document.createElement("div");
  uncertainties.className = "sub-block";
  uncertainties.innerHTML = "<strong>Uncertainties</strong>";
  uncertainties.appendChild(createList(safetyChecks.uncertainties));
  root.appendChild(uncertainties);

  const review = document.createElement("div");
  review.className = "sub-block";
  review.innerHTML = "<strong>Teacher review</strong>";
  review.appendChild(createList(safetyChecks.recommendedTeacherReview));
  root.appendChild(review);
}

function renderStudentPaths(studentPaths) {
  const root = document.querySelector("#studentPaths");
  root.innerHTML = "";

  for (const path of studentPaths) {
    const card = document.createElement("div");
    card.className = "mini-card";
    card.appendChild(document.createElement("strong")).textContent = path.level;

    const support = document.createElement("p");
    support.textContent = path.support;
    card.appendChild(support);

    const practice = document.createElement("p");
    practice.textContent = `Practice: ${path.practice}`;
    card.appendChild(practice);

    const extension = document.createElement("p");
    extension.textContent = `Extension: ${path.extension}`;
    card.appendChild(extension);

    root.appendChild(card);
  }
}

function renderParentSupport(parentSupport) {
  const root = document.querySelector("#parentSupport");
  root.innerHTML = "";

  for (const note of parentSupport) {
    const card = document.createElement("div");
    card.className = "mini-card";
    card.appendChild(document.createElement("strong")).textContent = note.language;
    card.appendChild(document.createElement("p")).textContent = note.message;
    root.appendChild(card);
  }
}

function renderExtraction(extraction) {
  const root = document.querySelector("#extraction");
  root.innerHTML = "";

  renderKeyValueList(root, [
    { label: "Title", value: extraction.title },
    { label: "Subject", value: extraction.subject },
    { label: "Detected language", value: extraction.detectedLanguage }
  ]);

  const observedText = document.createElement("div");
  observedText.className = "sub-block";
  observedText.innerHTML = "<strong>Observed text</strong>";
  observedText.appendChild(createList(extraction.observedText));
  root.appendChild(observedText);

  const concepts = document.createElement("div");
  concepts.className = "sub-block";
  concepts.innerHTML = "<strong>Concepts</strong>";
  concepts.appendChild(createList(extraction.concepts));
  root.appendChild(concepts);
}

function renderTrace(trace) {
  const root = document.querySelector("#trace");
  root.innerHTML = "";

  for (const entry of trace) {
    const block = document.createElement("div");
    block.className = "mini-card";
    block.appendChild(document.createElement("strong")).textContent = entry.step;
    block.appendChild(document.createElement("p")).textContent = entry.detail;
    root.appendChild(block);
  }
}

function renderResult(result) {
  emptyState.hidden = true;
  resultRoot.hidden = false;

  document.querySelector("#headline").textContent = result.pack.headline;
  document.querySelector("#impactStory").textContent = result.pack.impactStory;

  renderTeacherPlan(result.pack.teacherPlan);
  renderSafetyChecks(result.pack.safetyChecks);
  renderStudentPaths(result.pack.studentPaths);
  renderParentSupport(result.pack.parentSupport);
  renderExtraction(result.extraction);
  renderTrace(result.trace);

  const modeLabel = result.mode === "ollama" ? `Ollama mode (${result.model})` : "Demo mode";
  const timeSaved = result.pack.demoNotes?.estimatedTeacherTimeSavedMinutes;
  setStatus(
    `${modeLabel} complete. Estimated teacher time saved: ${timeSaved} minutes.`,
    "success"
  );
}

async function fileToBase64(file) {
  if (!file) {
    return null;
  }

  const reader = new FileReader();

  return new Promise((resolve, reject) => {
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function applyScenario(scenario) {
  fieldIds.gradeBand.value = scenario.gradeBand;
  fieldIds.subject.value = scenario.subject;
  fieldIds.connectivityMode.value = scenario.connectivityMode;
  fieldIds.languages.value = scenario.languages.join(", ");
  fieldIds.sourceText.value = scenario.sourceText;
  fieldIds.teacherGoal.value =
    "Help me explain this clearly, support mixed learners, and create a parent note.";
}

function renderScenarioStrip(items) {
  scenarioStrip.innerHTML = "";

  for (const scenario of items) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scenario-card";
    button.innerHTML = `
      <span class="scenario-track">${scenario.track}</span>
      <strong>${scenario.title}</strong>
      <span>${scenario.subject} | ${scenario.gradeBand}</span>
    `;
    button.addEventListener("click", () => {
      scenarioSelect.value = scenario.id;
      applyScenario(scenario);
      setStatus(`Loaded "${scenario.title}" into the form.`, "neutral");
    });
    scenarioStrip.appendChild(button);
  }
}

async function loadScenarios() {
  const response = await fetch("/api/scenarios");
  const data = await response.json();
  scenarios = data.scenarios;

  scenarioSelect.innerHTML = "";
  for (const scenario of scenarios) {
    const option = document.createElement("option");
    option.value = scenario.id;
    option.textContent = `${scenario.title} (${scenario.track})`;
    scenarioSelect.appendChild(option);
  }

  renderScenarioStrip(scenarios);

  if (scenarios[0]) {
    scenarioSelect.value = scenarios[0].id;
    applyScenario(scenarios[0]);
  }
}

async function loadHealth() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();

    if (data.reachable && data.defaultModelInstalled) {
      healthBadge.textContent = `Ollama detected (${data.defaultModel})`;
      healthBadge.dataset.state = "ready";
    } else if (data.reachable) {
      const installed = (data.installedModels || []).map((model) => model.name).join(", ");
      healthBadge.textContent = `Ollama ready, model missing (${data.defaultModel})`;
      healthBadge.dataset.state = "missing";
      if (installed) {
        setStatus(
          `Ollama is running, but ${data.defaultModel} is not installed yet. Installed models: ${installed}. Demo mode will work now.`,
          "neutral"
        );
      }
    } else {
      healthBadge.textContent = "Ollama not detected";
      healthBadge.dataset.state = "missing";
    }
  } catch {
    healthBadge.textContent = "Ollama check failed";
    healthBadge.dataset.state = "missing";
  }
}

scenarioSelect.addEventListener("change", () => {
  const scenario = scenarios.find((item) => item.id === scenarioSelect.value);
  if (scenario) {
    applyScenario(scenario);
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  setStatus("Generating your support pack...", "loading");

  try {
    const imageBase64 = await fileToBase64(fieldIds.artifactImage.files[0]);
    const payload = {
      mode: fieldIds.mode.value,
      scenarioId: scenarioSelect.value,
      gradeBand: fieldIds.gradeBand.value,
      subject: fieldIds.subject.value,
      connectivityMode: fieldIds.connectivityMode.value,
      languages: parseLanguages(fieldIds.languages.value),
      teacherGoal: fieldIds.teacherGoal.value.trim(),
      sourceText: fieldIds.sourceText.value.trim(),
      imageBase64
    };

    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "The run failed.");
    }

    renderResult(result);
  } catch (error) {
    emptyState.hidden = false;
    resultRoot.hidden = true;
    setStatus(error.message || "The run failed.", "error");
  } finally {
    submitButton.disabled = false;
  }
});

await Promise.all([loadScenarios(), loadHealth()]);
