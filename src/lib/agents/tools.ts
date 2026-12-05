import { and, eq } from "drizzle-orm";
import { tool } from "ai";
import { z } from "zod";

import db from "@/db";
import { chats, readingFeedback } from "@/db/schema";

const readingCatalog = [
  {
    title: "Groundwork of the Metaphysics of Morals",
    author: "Immanuel Kant",
    description: "An introduction to duty, moral laws, and the categorical imperative.",
    keywords: ["ethics", "morality", "duty", "categorical imperative", "right", "wrong"],
  },
  {
    title: "Utilitarianism",
    author: "John Stuart Mill",
    description: "A classic argument about consequences, happiness, and the principle of utility.",
    keywords: ["ethics", "morality", "consequences", "happiness", "utilitarianism"],
  },
  {
    title: "Nicomachean Ethics",
    author: "Aristotle",
    description: "An inquiry into virtue, practical wisdom, character, and human flourishing.",
    keywords: ["ethics", "virtue", "character", "flourishing", "happiness", "good life"],
  },
  {
    title: "Apology",
    author: "Plato",
    description: "Socrates' defense of the examined life and philosophical questioning.",
    keywords: ["socrates", "knowledge", "wisdom", "truth", "examined life"],
  },
  {
    title: "Meditations",
    author: "Marcus Aurelius",
    description: "Personal reflections on attention, responsibility, and what lies within our control.",
    keywords: ["stoicism", "control", "attention", "responsibility", "meaning"],
  },
];

export function recommendReadings(topic: string, excludedTitles: string[] = []) {
  const topicWords = new Set(topic.toLowerCase().match(/[a-z0-9]+/g) ?? []);
  const excluded = new Set(excludedTitles.map(title => title.toLowerCase()));
  const recommendations = readingCatalog
    .filter(reading => reading.keywords.some(
      keyword => keyword.split(/\s+/).every(word => topicWords.has(word)),
    ))
    .filter(reading => !excluded.has(reading.title.toLowerCase()))
    .slice(0, 3)
    .map(({ title, author, description }) => ({ title, author, description }));

  return {
    recommendations,
    message: recommendations.length
      ? "Curated reading suggestions related to the topic."
      : "No close match in the curated reading list; do not invent a recommendation.",
  };
}

export async function getReadingRecommendations(userId: number, topic: string) {
  const feedback = await db.query.readingFeedback.findMany({
    where: (fields, operators) => operators.eq(fields.userId, userId),
    columns: { readingTitle: true, rating: true },
  });
  const notRecommended = feedback
    .filter(item => item.rating <= 2)
    .map(item => item.readingTitle);
  const result = recommendReadings(topic, notRecommended);

  if (notRecommended.length > 0) {
    result.message += " Sources rated poorly in prior feedback were excluded.";
  }
  return result;
}

export function createSocraticTools(userId: number, chatId: number) {
  return {
    recommendReadings: tool({
      description: "Find curated philosophical books relevant to a topic when the user asks for further reading.",
      inputSchema: z.object({
        topic: z.string().trim().min(2).max(200),
      }),
      execute: async ({ topic }) => getReadingRecommendations(userId, topic),
    }),
    saveLessonSummary: tool({
      description: "Save a concise recap of ideas actually discussed when the user requests one or the conversation has established a useful takeaway.",
      inputSchema: z.object({
        summary: z.string().trim().min(20).max(10_000),
      }),
      execute: async ({ summary }) => {
        const [saved] = await db.update(chats)
          .set({ summary })
          .where(and(eq(chats.id, chatId), eq(chats.userId, userId)))
          .returning({ id: chats.id });

        if (!saved) {
          throw new Error("The conversation could not be found while saving its summary.");
        }

        return { saved: true, summary };
      },
    }),
  };
}
