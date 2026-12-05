import { createGroq } from "@ai-sdk/groq";
import { generateText, stepCountIs } from "ai";
import { z } from "zod";

import env from "@/env";

import profilerSystemPrompt from "./agents/prompts/profiler.system-prompt";
import socraticSystemPrompt from "./agents/prompts/socratic.system-prompt";
import { createSocraticTools } from "./agents/tools";

export interface ProfileInput {
  interests: string[];
  goals: string[];
  agentMode: "gentle" | "direct" | "brutal";
}

export interface SocraticInput extends ProfileInput {
  userId: number;
  chatId: number;
  profileSummary: string;
  chatSummary: string | null;
  topic: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  message: string;
}

const profileSummarySchema = z.string().trim().min(40).max(1_500);
const replySchema = z.string().trim().min(1).max(10_000);

function getGroqModel() {
  if (!env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY must be configured to use reflection agents.");
  }
  return createGroq({ apiKey: env.GROQ_API_KEY })("openai/gpt-oss-20b");
}

export async function generateProfileSummary(profile: ProfileInput) {
  const { text } = await generateText({
    model: getGroqModel(),
    system: profilerSystemPrompt,
    prompt: JSON.stringify(profile),
    maxOutputTokens: 500,
    providerOptions: {
      groq: {
        reasoningEffort: "low",
        reasoningFormat: "hidden",
      },
    },
    abortSignal: AbortSignal.timeout(20_000),
  });

  const parsed = profileSummarySchema.safeParse(text);
  if (!parsed.success) {
    throw new Error("The Profiler returned an invalid reflection profile.");
  }

  return parsed.data;
}

export async function generateSocraticReply(input: SocraticInput) {
  const { userId, chatId, profileSummary, chatSummary, topic, history, message, ...preferences } = input;
  const system = [
    socraticSystemPrompt,
    `Saved reflection profile: ${JSON.stringify(profileSummary)}`,
    `Current preferences: ${JSON.stringify(preferences)}`,
    `Saved conversation summary: ${JSON.stringify(chatSummary ?? "")}`,
    `Conversation topic: ${JSON.stringify(topic)}`,
  ].join("\n\n");

  const { text } = await generateText({
    model: getGroqModel(),
    system,
    messages: [
      ...history.slice(-24),
      { role: "user" as const, content: message },
    ],
    tools: createSocraticTools(userId, chatId),
    stopWhen: stepCountIs(3),
    maxOutputTokens: 500,
    abortSignal: AbortSignal.timeout(30_000),
  });

  const parsed = replySchema.safeParse(text);
  if (!parsed.success) {
    throw new Error("The Socratic Guide returned an empty or invalid reply.");
  }

  return parsed.data;
}
