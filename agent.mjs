import { chatWithOllama, defaultModel, getOllamaStatus } from "./ollama-client.mjs";
import {
  executeToolCall,
  formatParentNote,
  getAssessmentRubric,
  getConnectivityPlan,
  getGradeBandDefaults,
  getLanguageSupport,
  getToolSchemas
} from "./tools.mjs";

const extractionSchema = {
  type: "object",
  required: [
    "title",
    "subject",
    "detectedLanguage",
    "observedText",
    "concepts",
    "studentTasks",
    "teacherRisks",
    "uncertainties"
  ],
  properties: {
    title: { type: "string" },
    subject: { type: "string" },
    detectedLanguage: { type: "string" },
    observedText: {
      type: "array",
      items: { type: "string" }
    },
    concepts: {
      type: "array",
      items: { type: "string" }
    },
    studentTasks: {
      type: "array",
      items: { type: "string" }
    },
    teacherRisks: {
      type: "array",
      items: { type: "string" }
    },
    uncertainties: {
      type: "array",
      items: { type: "string" }
    }
  }
};

const finalPackSchema = {
  type: "object",
  required: [
    "headline",
    "impactStory",
    "teacherPlan",
    "studentPaths",
    "parentSupport",
    "safetyChecks",
    "demoNotes"
  ],
  properties: {
    headline: { type: "string" },
    impactStory: { type: "string" },
    teacherPlan: {
      type: "object",
      required: [
        "learningObjectives",
        "hook",
        "miniLesson",
        "activities",
        "checksForUnderstanding",
        "offlineFallback"
      ],
      properties: {
        learningObjectives: {
          type: "array",
          items: { type: "string" }
        },
        hook: { type: "string" },
        miniLesson: { type: "string" },
        activities: {
          type: "array",
          items: { type: "string" }
        },
        checksForUnderstanding: {
          type: "array",
          items: { type: "string" }
        },
        offlineFallback: { type: "string" }
      }
    },
    studentPaths: {
      type: "array",
      items: {
        type: "object",
        required: ["level", "support", "practice", "extension"],
        properties: {
          level: { type: "string" },
          support: { type: "string" },
          practice: { type: "string" },
          extension: { type: "string" }
        }
      }
    },
    parentSupport: {
      type: "array",
      items: {
        type: "object",
        required: ["language", "message"],
        properties: {
          language: { type: "string" },
          message: { type: "string" }
        }
      }
    },
    safetyChecks: {
      type: "object",
      required: ["groundedEvidence", "uncertainties", "recommendedTeacherReview"],
      properties: {
        groundedEvidence: {
          type: "array",
          items: { type: "string" }
        },
        uncertainties: {
          type: "array",
          items: { type: "string" }
        },
        recommendedTeacherReview: {
          type: "array",
          items: { type: "string" }
        }
      }
    },
    demoNotes: {
      type: "object",
      required: [
        "judgeWowFactor",
        "ollamaStory",
        "estimatedTeacherTimeSavedMinutes"
      ],
      properties: {
        judgeWowFactor: { type: "string" },
        ollamaStory: { type: "string" },
        estimatedTeacherTimeSavedMinutes: { type: "number" }
      }
    }
  }
};

function normalizeJsonText(text = "") {
  return text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/, "").trim();
}

function parseModelContent(text = "") {
  const cleaned = normalizeJsonText(text);
  return JSON.parse(cleaned);
}

function toMessageContent(value) {
  return JSON.stringify(value, null, 2);
}

function buildSourcePrompt({ teacherGoal, sourceText, languages, subject, gradeBand, connectivityMode }) {
  return [
    `Teacher goal: ${teacherGoal || "Build a classroom support pack."}`,
    `Subject: ${subject || "General"}`,
    `Grade band: ${gradeBand || "3-5"}`,
    `Connectivity mode: ${connectivityMode || "offline-first"}`,
    `Target languages: ${(languages || ["English"]).join(", ")}`,
    `Source text: ${sourceText || "No source text was provided."}`
  ].join("\n");
}

async function extractEvidence(payload, model) {
  const hasImage = Boolean(payload.imageBase64);

  const messages = [
    {
      role: "system",
      content:
        "You are a precise classroom artifact parser. Extract only what is visible or explicitly provided. If uncertain, put the detail in uncertainties."
    },
    {
      role: "user",
      content: buildSourcePrompt(payload),
      ...(hasImage ? { images: [payload.imageBase64] } : {})
    }
  ];

  const extraction = await chatWithOllama({
    model,
    messages,
    format: extractionSchema,
    options: {
      temperature: 0.1
    }
  });

  return parseModelContent(extraction.message?.content || "{}");
}

function buildBootstrapTools({ gradeBand, subject, connectivityMode, languages, extraction }) {
  return {
    gradeProfile: getGradeBandDefaults(gradeBand),
    assessment: getAssessmentRubric(subject),
    connectivity: getConnectivityPlan(connectivityMode),
    languageSupport: getLanguageSupport(languages),
    starterParentNotes: (languages || ["English"]).map((language) =>
      formatParentNote({
        language,
        topic: extraction.concepts?.[0] || extraction.title || "today's concept",
        action: "one short example from class"
      })
    )
  };
}

export async function runClassBridgeAgent(payload = {}) {
  const ollamaStatus = await getOllamaStatus();

  if (!ollamaStatus.reachable) {
    throw new Error(
      `Ollama is not reachable at ${ollamaStatus.baseUrl}. Start Ollama and pull a Gemma 4 model, or switch the app to Demo mode.`
    );
  }

  const model = payload.model || defaultModel;
  const gradeBand = payload.gradeBand || "3-5";
  const subject = payload.subject || "General";
  const connectivityMode = payload.connectivityMode || "offline-first";
  const languages = Array.isArray(payload.languages) && payload.languages.length > 0 ? payload.languages : ["English"];
  const teacherGoal =
    payload.teacherGoal ||
    "Generate a grounded lesson pack for a multilingual classroom with mixed learner needs.";

  const extraction = await extractEvidence(
    {
      ...payload,
      gradeBand,
      subject,
      connectivityMode,
      languages,
      teacherGoal
    },
    model
  );

  const messages = [
    {
      role: "system",
      content:
        "You are ClassBridge, a local-first classroom copilot built for low-connectivity schools. Use tools to gather grade-band, language, connectivity, and assessment guidance. Do not invent evidence. Everything must stay grounded in the extracted artifact."
    },
    {
      role: "user",
      content: toMessageContent({
        teacherGoal,
        gradeBand,
        subject,
        connectivityMode,
        languages,
        extraction
      })
    }
  ];

  const toolTrace = [];
  let modelResponse = await chatWithOllama({
    model,
    messages,
    tools: getToolSchemas(),
    options: {
      temperature: 0.2
    }
  });

  messages.push(modelResponse.message);

  const toolCalls = modelResponse.message?.tool_calls || [];

  if (toolCalls.length > 0) {
    for (const toolCall of toolCalls) {
      const result = executeToolCall(toolCall);
      toolTrace.push({
        tool: toolCall.function.name,
        arguments: toolCall.function.arguments,
        result
      });

      messages.push({
        role: "tool",
        tool_name: toolCall.function.name,
        content: JSON.stringify(result)
      });
    }
  } else {
    const bootstrap = buildBootstrapTools({
      gradeBand,
      subject,
      connectivityMode,
      languages,
      extraction
    });

    toolTrace.push({
      tool: "bootstrap_support_profiles",
      arguments: JSON.stringify({ gradeBand, subject, connectivityMode, languages }),
      result: bootstrap
    });

    messages.push({
      role: "tool",
      tool_name: "bootstrap_support_profiles",
      content: JSON.stringify(bootstrap)
    });
  }

  messages.push({
    role: "user",
    content:
      "Produce the final classroom support pack as JSON only. Keep it concise, practical, and grounded. If a detail is uncertain, say so in safetyChecks.uncertainties."
  });

  modelResponse = await chatWithOllama({
    model,
    messages,
    format: finalPackSchema,
    options: {
      temperature: 0.25
    }
  });

  const pack = parseModelContent(modelResponse.message?.content || "{}");

  return {
    mode: "ollama",
    model,
    request: {
      gradeBand,
      subject,
      connectivityMode,
      languages,
      teacherGoal
    },
    extraction,
    pack,
    trace: toolTrace.map((entry) => ({
      step: entry.tool,
      detail:
        typeof entry.result === "string" ? entry.result : JSON.stringify(entry.result, null, 2)
    }))
  };
}
