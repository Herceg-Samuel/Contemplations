import { generateText } from "ai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import profilerSystemPrompt from "./agents/prompts/profiler.system-prompt";
import socraticSystemPrompt from "./agents/prompts/socratic.system-prompt";

vi.mock("@ai-sdk/groq", () => ({
  createGroq: vi.fn(() => (model: string) => ({ model })),
}));

vi.mock("ai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ai")>();
  return {
    ...actual,
    generateText: vi.fn(async () => ({
      text: "A reflective profile connecting ethics and clarity with a direct conversational tone.",
    })),
  };
});

describe("reflection agents", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "test-api-key");
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses separate detailed prompts and Socratic tools", async () => {
    const { generateProfileSummary, generateSocraticReply } = await import("./agents");
    const profile = {
      interests: ["ethics"],
      goals: ["reason more clearly"],
      agentMode: "direct" as const,
    };

    await generateProfileSummary(profile);
    expect(generateText).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        system: profilerSystemPrompt,
        prompt: JSON.stringify(profile),
        maxOutputTokens: 500,
        providerOptions: {
          groq: {
            reasoningEffort: "low",
            reasoningFormat: "hidden",
          },
        },
      }),
    );

    await generateSocraticReply({
      ...profile,
      userId: 7,
      chatId: 11,
      profileSummary: "Interested in ethics and reasoning clearly.",
      chatSummary: null,
      topic: "Fairness",
      history: [{ role: "user", content: "What makes a choice fair?" }],
      message: "Fairness should apply equally.",
    });

    expect(generateText).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        system: expect.stringContaining(socraticSystemPrompt),
        tools: expect.objectContaining({
          recommendReadings: expect.anything(),
          saveLessonSummary: expect.anything(),
        }),
        messages: [
          { role: "user", content: "What makes a choice fair?" },
          { role: "user", content: "Fairness should apply equally." },
        ],
      }),
    );
    expect(generateText).toHaveBeenCalledTimes(2);
  });
});
