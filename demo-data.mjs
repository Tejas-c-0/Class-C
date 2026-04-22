import {
  formatParentNote,
  getAssessmentRubric,
  getConnectivityPlan,
  getGradeBandDefaults,
  getLanguageSupport
} from "./tools.mjs";

const demoScenarios = [
  {
    id: "fractions-board",
    title: "Grade 5 fractions board photo",
    track: "Future of Education",
    subject: "Math",
    gradeBand: "3-5",
    languages: ["English", "Hindi"],
    connectivityMode: "offline-first",
    sourceText:
      "Blackboard notes show equivalent fractions, 1/2 = 2/4 = 4/8, plus three practice questions and one shaded-circle diagram.",
    extraction: {
      title: "Equivalent fractions mini-lesson",
      subject: "Math",
      detectedLanguage: "English",
      observedText: [
        "Equivalent Fractions",
        "1/2 = 2/4 = 4/8",
        "Find equivalent fractions for 3/6 and 2/3"
      ],
      concepts: ["equivalent fractions", "visual representation", "numerator and denominator"],
      studentTasks: ["solve three board questions", "explain why two fractions are equal"],
      teacherRisks: ["students may memorize without understanding", "students may confuse multiplication with addition"],
      uncertainties: ["full text of the diagram labels is not visible"]
    }
  },
  {
    id: "water-cycle-worksheet",
    title: "Grade 7 science worksheet",
    track: "Health & Sciences",
    subject: "Science",
    gradeBand: "6-8",
    languages: ["English", "Marathi"],
    connectivityMode: "intermittent",
    sourceText:
      "Worksheet asks students to label evaporation, condensation, and precipitation, and connect the water cycle to local weather.",
    extraction: {
      title: "Water cycle explanation and labeling task",
      subject: "Science",
      detectedLanguage: "English",
      observedText: [
        "Label the diagram: evaporation, condensation, precipitation",
        "Explain how water changes form",
        "Give one local example"
      ],
      concepts: ["states of water", "water cycle", "local weather observations"],
      studentTasks: ["label a diagram", "write one explanation sentence", "connect concept to life"],
      teacherRisks: ["students may mix process names", "students may know vocabulary but not sequence"],
      uncertainties: ["the lower-right notes on the worksheet are partially obscured"]
    }
  },
  {
    id: "reading-circle",
    title: "Grade 3 reading circle handout",
    track: "Digital Equity & Inclusivity",
    subject: "Literacy",
    gradeBand: "3-5",
    languages: ["English", "Tamil"],
    connectivityMode: "offline-first",
    sourceText:
      "Handout includes a short passage about market day and asks students to identify the main idea, two details, and one new word.",
    extraction: {
      title: "Reading comprehension support pack",
      subject: "Literacy",
      detectedLanguage: "English",
      observedText: [
        "Read the story and underline two details.",
        "What is the main idea?",
        "Circle one new word."
      ],
      concepts: ["main idea", "supporting detail", "vocabulary confidence"],
      studentTasks: ["read aloud", "underline details", "share one new word"],
      teacherRisks: ["students may copy sentences instead of summarizing", "reluctant readers may stay quiet"],
      uncertainties: ["the full passage text is not included in the demo seed"]
    }
  }
];

function makeStudentPaths(subject, gradeBand) {
  if (subject === "Math") {
    return [
      {
        level: "Emerging",
        support: "Use folded paper or shaded circles to show why two fractions can name the same amount.",
        practice: "Match three visual pairs before solving symbols only.",
        extension: "Explain one correct and one incorrect fraction pair aloud."
      },
      {
        level: "On-track",
        support: "Solve two equivalent fraction questions and justify the step.",
        practice: "Create one new fraction pair for a partner.",
        extension: "Turn a picture into two symbolic fraction statements."
      },
      {
        level: "Stretch",
        support: "Generalize the rule for creating equivalent fractions.",
        practice: "Build a fraction chain with three equivalent forms.",
        extension: "Design a trick question that exposes a misconception."
      }
    ];
  }

  if (subject === "Science") {
    return [
      {
        level: "Emerging",
        support: "Use gestures and a simple diagram to act out each water-cycle step.",
        practice: "Point and name each stage with teacher prompts.",
        extension: "Give one home or community example for each stage."
      },
      {
        level: "On-track",
        support: "Sequence the stages and write one sentence for each.",
        practice: "Pair-share how heat or cooling changes water.",
        extension: "Compare a cloudy day and a hot day using the cycle."
      },
      {
        level: "Stretch",
        support: "Move from labeling to explaining the full system.",
        practice: "Predict how weather conditions affect the cycle locally.",
        extension: "Create a short voice note teaching a younger student."
      }
    ];
  }

  return [
    {
      level: "Emerging",
      support: "Read aloud with teacher echo and identify one strong detail.",
      practice: "Answer orally before writing.",
      extension: "Draw the scene from the passage."
    },
    {
      level: "On-track",
      support: "Write the main idea in one sentence and support it with two details.",
      practice: "Share one new vocabulary word with a partner.",
      extension: "Change the title of the passage and explain why."
    },
    {
      level: "Stretch",
      support: "Infer what the passage suggests beyond the explicit text.",
      practice: "Write a new detail that still fits the main idea.",
      extension: "Retell the passage from a different point of view."
    }
  ];
}

function makeActivities(subject, connectivityMode) {
  const connectivityPlan = getConnectivityPlan(connectivityMode);

  if (subject === "Math") {
    return [
      `Warm-up: students show half, quarter, and eighth using paper folds or hand-drawn circles.`,
      "Mini-lesson: teacher explains why multiplying numerator and denominator by the same number preserves value.",
      "Partner task: compare two fraction pairs and decide which are equivalent.",
      `Offline backup: ${connectivityPlan.backup}.`
    ];
  }

  if (subject === "Science") {
    return [
      "Warm-up: ask where students have seen water change form in daily life.",
      "Mini-lesson: label the cycle and narrate the movement of water with one local example.",
      "Partner task: sequence the stages and explain the reason for each transition.",
      `Offline backup: ${connectivityPlan.backup}.`
    ];
  }

  return [
    "Warm-up: shared reading with expression and choral response.",
    "Mini-lesson: model how to separate main idea from interesting detail.",
    "Partner task: students find two supporting details and justify them.",
    `Offline backup: ${connectivityPlan.backup}.`
  ];
}

function buildHeadline(subject, track) {
  if (subject === "Math") {
    return "Turn a blackboard snapshot into a multilingual fraction intervention pack";
  }

  if (subject === "Science") {
    return "Convert one worksheet into an explainable science lesson for mixed-connectivity classrooms";
  }

  return `Build a local-first reading coach for ${track.toLowerCase()} classrooms`;
}

function normalizeLanguages(inputLanguages, fallbackLanguages) {
  if (Array.isArray(inputLanguages) && inputLanguages.length > 0) {
    return inputLanguages;
  }

  return fallbackLanguages;
}

export function listScenarioSummaries() {
  return demoScenarios.map((scenario) => ({
    id: scenario.id,
    title: scenario.title,
    subject: scenario.subject,
    gradeBand: scenario.gradeBand,
    languages: scenario.languages,
    connectivityMode: scenario.connectivityMode,
    sourceText: scenario.sourceText,
    track: scenario.track
  }));
}

export function buildDemoAnalysis(payload = {}) {
  const scenario =
    demoScenarios.find((item) => item.id === payload.scenarioId) || demoScenarios[0];
  const gradeBand = payload.gradeBand || scenario.gradeBand;
  const subject = payload.subject || scenario.subject;
  const connectivityMode = payload.connectivityMode || scenario.connectivityMode;
  const languages = normalizeLanguages(payload.languages, scenario.languages);
  const teacherGoal =
    payload.teacherGoal ||
    "Help the teacher reuse one classroom artifact across mixed-ability learners.";

  const gradeProfile = getGradeBandDefaults(gradeBand);
  const assessment = getAssessmentRubric(subject);
  const languageSupport = getLanguageSupport(languages);
  const connectivityPlan = getConnectivityPlan(connectivityMode);
  const studentPaths = makeStudentPaths(subject, gradeBand);
  const parentSupport = languages.map((language) =>
    formatParentNote({
      language,
      topic: scenario.extraction.concepts[0],
      action: "one short example from class"
    })
  );

  return {
    mode: "demo",
    model: "demo-pack",
    request: {
      gradeBand,
      subject,
      connectivityMode,
      languages,
      teacherGoal
    },
    extraction: scenario.extraction,
    pack: {
      headline: buildHeadline(subject, scenario.track),
      impactStory:
        "ClassBridge gives a teacher one grounded artifact and turns it into an explanation, differentiated support, and a family-facing summary without needing constant internet.",
      teacherPlan: {
        learningObjectives: [
          `Students understand ${scenario.extraction.concepts[0]}.`,
          "Students can explain the idea in plain language.",
          "Students complete one guided and one independent task."
        ],
        hook:
          "Start with what students can already point to or name from the board, worksheet, or handout.",
        miniLesson:
          `Use ${gradeProfile.readingLevel} and ${gradeProfile.pacing}. Keep every explanation tied to the original artifact.`,
        activities: makeActivities(subject, connectivityMode),
        checksForUnderstanding: assessment.successCriteria,
        offlineFallback: connectivityPlan.delivery
      },
      studentPaths,
      parentSupport,
      safetyChecks: {
        groundedEvidence: scenario.extraction.observedText,
        uncertainties: scenario.extraction.uncertainties,
        recommendedTeacherReview: [
          "Verify any text that was partly obscured in the source image.",
          "Check local language tone before sending the parent note.",
          "Confirm the learner level for the stretch task."
        ]
      },
      demoNotes: {
        judgeWowFactor:
          "One photo becomes teacher guidance, multi-level student support, and parent outreach in a single local workflow.",
        ollamaStory:
          "The real mode runs through Ollama with Gemma 4 for structured reasoning, tool use, and local-first deployment.",
        estimatedTeacherTimeSavedMinutes: 22
      }
    },
    trace: [
      {
        step: "Artifact grounding",
        detail: "Demo scenario converted into a structured evidence pack."
      },
      {
        step: "Pedagogy tool",
        detail: `Applied ${gradeBand} pacing and support defaults.`
      },
      {
        step: "Connectivity tool",
        detail: connectivityPlan.demoStory
      },
      {
        step: "Language tool",
        detail: languageSupport.sharedGuidance[0]
      }
    ]
  };
}
