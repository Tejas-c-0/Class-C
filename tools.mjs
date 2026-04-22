const gradeBandProfiles = {
  "K-2": {
    readingLevel: "short spoken directions and very short sentences",
    pacing: "5 minute chunks with repetition",
    activityStyle: "movement, pointing, and call-and-response",
    misconceptionStrategy: "anchor every explanation in one concrete example"
  },
  "3-5": {
    readingLevel: "simple paragraphs with worked examples",
    pacing: "8 to 10 minute chunks with quick checks",
    activityStyle: "guided practice plus peer explanation",
    misconceptionStrategy: "contrast correct and incorrect examples"
  },
  "6-8": {
    readingLevel: "compact explanations with key vocabulary",
    pacing: "10 to 12 minute chunks with independent practice",
    activityStyle: "small-group problem solving and reflection",
    misconceptionStrategy: "surface the common wrong step explicitly"
  },
  "9-12": {
    readingLevel: "discipline-specific language with concise scaffolds",
    pacing: "15 minute chunks with student-led application",
    activityStyle: "discussion, critique, and transfer tasks",
    misconceptionStrategy: "use evidence, not intuition, to correct errors"
  }
};

const subjectRubrics = {
  Math: {
    successCriteria: [
      "Student can explain the process in words before solving.",
      "Student can solve one familiar and one slightly changed problem.",
      "Student can identify where a wrong answer came from."
    ],
    evidenceToWatch: [
      "Confusing steps with final answers.",
      "Copying procedures without understanding units or meaning.",
      "Overreliance on one example."
    ]
  },
  Science: {
    successCriteria: [
      "Student can describe the phenomenon using the lesson vocabulary.",
      "Student can connect the concept to a local example or observation.",
      "Student can distinguish evidence from a guess."
    ],
    evidenceToWatch: [
      "Mixing cause and effect.",
      "Treating one observation as proof of a broad rule.",
      "Using memorized terms without explanation."
    ]
  },
  Literacy: {
    successCriteria: [
      "Student can restate the main idea in their own words.",
      "Student can point to a detail that supports their answer.",
      "Student can answer in a full sentence or oral response."
    ],
    evidenceToWatch: [
      "Repeating the text without understanding it.",
      "Missing the difference between topic and main idea.",
      "Low confidence when responding aloud."
    ]
  },
  SocialStudies: {
    successCriteria: [
      "Student can sequence events or ideas correctly.",
      "Student can compare two perspectives fairly.",
      "Student can connect the lesson to everyday life."
    ],
    evidenceToWatch: [
      "Collapsing multiple viewpoints into one.",
      "Remembering names without understanding significance.",
      "Answering from assumption instead of evidence."
    ]
  },
  General: {
    successCriteria: [
      "Student can explain the key idea simply.",
      "Student can complete one guided task and one solo task.",
      "Student can ask a relevant follow-up question."
    ],
    evidenceToWatch: [
      "Repeating words without meaning.",
      "Needing repeated re-teaching before starting work.",
      "Uncertainty about what success looks like."
    ]
  }
};

const connectivityModes = {
  "offline-first": {
    delivery: "board work, printed slips, and one-device facilitation",
    backup: "peer teaching with a student volunteer repeating the instructions",
    homework: "paper reflection or oral retell at home",
    demoStory: "Runs fully local and still creates teacher, student, and parent outputs."
  },
  intermittent: {
    delivery: "local generation first with optional sync when connectivity returns",
    backup: "cache the support pack and print or read it aloud",
    homework: "send a short parent note when signal is available",
    demoStory: "Designed for unreliable internet rather than perfect connectivity."
  },
  connected: {
    delivery: "local generation with optional cloud follow-up tools",
    backup: "switch to the offline pack if latency spikes",
    homework: "share the parent note digitally and on paper",
    demoStory: "Local-first by default, connected only when it adds value."
  }
};

export function getGradeBandDefaults(gradeBand = "3-5") {
  return gradeBandProfiles[gradeBand] || gradeBandProfiles["3-5"];
}

export function getAssessmentRubric(subject = "General") {
  return subjectRubrics[subject] || subjectRubrics.General;
}

export function getConnectivityPlan(connectivityMode = "offline-first") {
  return connectivityModes[connectivityMode] || connectivityModes["offline-first"];
}

export function getLanguageSupport(languages = ["English"]) {
  const cleanLanguages = Array.isArray(languages) && languages.length > 0 ? languages : ["English"];

  return {
    languages: cleanLanguages.map((language) => ({
      language,
      teacherGuidance: `Keep one teacher-facing anchor version in ${language} when possible.`,
      parentGuidance: `Use plain language and keep the parent note short enough to read on a low-end phone in ${language}.`
    })),
    sharedGuidance: [
      "Avoid idioms when translating key instructions.",
      "Put action words first in parent-facing messages.",
      "Keep spoken prompts shorter than written prompts."
    ]
  };
}

export function formatParentNote({ language = "English", topic, action }) {
  return {
    language,
    message: `Today we learned ${topic}. Please ask your child to explain one example and finish ${action}.`
  };
}

export function getToolSchemas() {
  return [
    {
      type: "function",
      function: {
        name: "get_grade_band_defaults",
        description: "Returns pacing, reading level, and activity style for a classroom age band.",
        parameters: {
          type: "object",
          required: ["grade_band"],
          properties: {
            grade_band: {
              type: "string",
              enum: ["K-2", "3-5", "6-8", "9-12"]
            }
          }
        }
      }
    },
    {
      type: "function",
      function: {
        name: "get_connectivity_plan",
        description: "Returns execution advice for classrooms with different internet conditions.",
        parameters: {
          type: "object",
          required: ["connectivity_mode"],
          properties: {
            connectivity_mode: {
              type: "string",
              enum: ["offline-first", "intermittent", "connected"]
            }
          }
        }
      }
    },
    {
      type: "function",
      function: {
        name: "get_language_support",
        description: "Returns teacher and parent guidance for the requested languages.",
        parameters: {
          type: "object",
          required: ["languages"],
          properties: {
            languages: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      }
    },
    {
      type: "function",
      function: {
        name: "get_assessment_rubric",
        description: "Returns success criteria and evidence to watch for a subject.",
        parameters: {
          type: "object",
          required: ["subject"],
          properties: {
            subject: {
              type: "string",
              enum: ["Math", "Science", "Literacy", "SocialStudies", "General"]
            }
          }
        }
      }
    },
    {
      type: "function",
      function: {
        name: "format_parent_note",
        description: "Formats a short parent message for a target language.",
        parameters: {
          type: "object",
          required: ["language", "topic", "action"],
          properties: {
            language: { type: "string" },
            topic: { type: "string" },
            action: { type: "string" }
          }
        }
      }
    }
  ];
}

function safeParseArguments(argumentsText) {
  if (!argumentsText) {
    return {};
  }

  if (typeof argumentsText === "object") {
    return argumentsText;
  }

  return JSON.parse(argumentsText);
}

export function executeToolCall(toolCall) {
  const name = toolCall?.function?.name;
  const args = safeParseArguments(toolCall?.function?.arguments);

  switch (name) {
    case "get_grade_band_defaults":
      return getGradeBandDefaults(args.grade_band);
    case "get_connectivity_plan":
      return getConnectivityPlan(args.connectivity_mode);
    case "get_language_support":
      return getLanguageSupport(args.languages);
    case "get_assessment_rubric":
      return getAssessmentRubric(args.subject);
    case "format_parent_note":
      return formatParentNote(args);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
