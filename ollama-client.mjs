const defaultBaseUrl = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
const defaultModel = process.env.OLLAMA_MODEL || "gemma4:e4b";

function cleanErrorMessage(message) {
  if (!message) {
    return "Unknown Ollama error";
  }

  try {
    const parsed = JSON.parse(message);
    if (parsed && typeof parsed.error === "string") {
      return parsed.error;
    }
  } catch {
    // Keep the original message if it is not JSON.
  }

  return message;
}

async function parseJsonResponse(response) {
  const text = await response.text();

  if (!response.ok) {
    throw new Error(cleanErrorMessage(text || `Ollama request failed with status ${response.status}`));
  }

  return text ? JSON.parse(text) : {};
}

export async function listOllamaModels() {
  const response = await fetch(`${defaultBaseUrl}/api/tags`);
  const body = await parseJsonResponse(response);
  const models = Array.isArray(body.models) ? body.models : [];

  return models.map((model) => ({
    name: model.name,
    family: model.details?.family || null,
    parameterSize: model.details?.parameter_size || null
  }));
}

export async function getOllamaStatus() {
  try {
    const [versionResponse, installedModels] = await Promise.all([
      fetch(`${defaultBaseUrl}/api/version`),
      listOllamaModels()
    ]);
    const body = await parseJsonResponse(versionResponse);
    const installedModelNames = installedModels.map((model) => model.name);

    return {
      reachable: true,
      baseUrl: defaultBaseUrl,
      defaultModel,
      defaultModelInstalled: installedModelNames.includes(defaultModel),
      installedModels,
      version: body.version || "unknown"
    };
  } catch {
    return {
      reachable: false,
      baseUrl: defaultBaseUrl,
      defaultModel,
      defaultModelInstalled: false,
      installedModels: [],
      version: null
    };
  }
}

export async function chatWithOllama({
  messages,
  tools,
  format,
  model = defaultModel,
  options
}) {
  const response = await fetch(`${defaultBaseUrl}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      stream: false,
      messages,
      tools,
      format,
      options
    })
  });

  return parseJsonResponse(response);
}

export { defaultBaseUrl, defaultModel };
