import { execSync } from "node:child_process";
import fs from "node:fs";
import { Script } from "node:vm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import app from "@/app";
import env from "@/env";
import { generateProfileSummary, generateSocraticReply } from "@/lib/agents";
import { getReadingRecommendations, recommendReadings } from "@/lib/agents/tools";
import reflectionScript from "@/routes/pages/components/reflection-script";

vi.mock("@/lib/agents", () => ({
  generateProfileSummary: vi.fn(async () => "A curious thinker exploring ethics to reason more clearly, with a gentle pace for future conversations."),
  generateSocraticReply: vi.fn(async () => "What makes that principle fair to everyone involved?"),
}));

if (env.NODE_ENV !== "test") {
  throw new Error("NODE_ENV must be 'test'");
}

async function request(path: string, method: string, body?: unknown) {
  return app.request(path, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe("contemplations API", () => {
  beforeAll(() => {
    execSync("pnpm drizzle-kit push");
  });

  afterAll(() => {
    fs.rmSync("test.db", { force: true });
  });

  it("serves the landing page and onboarding form", async () => {
    const homeResponse = await request("/", "GET");
    expect(homeResponse.status).toBe(200);
    expect(homeResponse.headers.get("content-type")).toContain("text/html");
    expect(await homeResponse.text()).toContain("Stay with the question a little longer.");

    const onboardingResponse = await request("/onboarding", "GET");
    expect(onboardingResponse.status).toBe(200);
    const html = await onboardingResponse.text();
    expect(html).toContain('id="onboarding-form"');
    expect(html).toContain('name="agentMode"');

    const reflectionResponse = await request("/reflect", "GET");
    expect(reflectionResponse.status).toBe(200);
    const reflectionHtml = await reflectionResponse.text();
    expect(reflectionHtml).toContain('id="interest-starters"');
    expect(reflectionHtml).toContain("The trolley problem");
    expect(reflectionHtml).not.toContain("Get started");
    expect(() => new Script(reflectionScript)).not.toThrow();

    const staleSessionResponse = await app.request("/reflect", {
      headers: { cookie: "contemplations.userId=999999" },
    });
    expect(staleSessionResponse.status).toBe(302);
    expect(staleSessionResponse.headers.get("location")).toBe("/onboarding");
  });

  it("supports onboarding and conversation lifecycle", async () => {
    const onboardingResponse = await request("/v1/users", "POST", {
      name: "Ada",
      interests: ["ethics"],
      goals: ["think more clearly"],
      agentMode: "gentle",
    });
    expect(onboardingResponse.status).toBe(201);
    const profile = await onboardingResponse.json();
    const userId = profile.user.id as number;
    expect(profile.user.profileSummary).toContain("curious thinker");

    const existingSessionResponse = await app.request("/onboarding", {
      headers: { cookie: `contemplations.userId=${userId}` },
    });
    expect(existingSessionResponse.status).toBe(302);
    expect(existingSessionResponse.headers.get("location")).toBe("/reflect");

    const homeResponse = await app.request("/", {
      headers: { cookie: `contemplations.userId=${userId}` },
    });
    expect(await homeResponse.text()).toContain("Continue reflecting");

    const profileResponse = await request(`/v1/users/${userId}`, "GET");
    expect(profileResponse.status).toBe(200);
    const savedProfile = await profileResponse.json();
    expect(savedProfile.preferences.interests).toEqual(["ethics"]);
    expect(savedProfile.user.profileSummary).toContain("curious thinker");

    const preferenceResponse = await request(
      `/v1/users/${userId}/preferences`,
      "PATCH",
      { agentMode: "direct" },
    );
    expect(preferenceResponse.status).toBe(200);
    expect((await preferenceResponse.json()).agentMode).toBe("direct");
    expect(generateProfileSummary).toHaveBeenLastCalledWith({
      interests: ["ethics"],
      goals: ["think more clearly"],
      agentMode: "direct",
    });

    const createChatResponse = await request(`/v1/users/${userId}/chats`, "POST", {
      topic: "Fairness",
      history: [{ role: "user", content: "What makes a decision fair?" }],
    });
    expect(createChatResponse.status).toBe(201);
    const chat = await createChatResponse.json();

    const listResponse = await request(`/v1/users/${userId}/chats`, "GET");
    expect((await listResponse.json()).map((item: { id: number }) => item.id)).toContain(chat.id);

    const messageResponse = await request(
      `/v1/users/${userId}/chats/${chat.id}/messages`,
      "POST",
      { content: "Fairness should apply to everyone." },
    );
    expect(messageResponse.status).toBe(200);
    const conversation = await messageResponse.json();
    expect(conversation.history.slice(-2)).toEqual([
      { role: "user", content: "Fairness should apply to everyone." },
      { role: "assistant", content: "What makes that principle fair to everyone involved?" },
    ]);
    expect(generateSocraticReply).toHaveBeenCalledWith(expect.objectContaining({
      userId,
      chatId: chat.id,
      profileSummary: profile.user.profileSummary,
      agentMode: "direct",
      message: "Fairness should apply to everyone.",
    }));

    const feedbackResponse = await request(
      `/v1/users/${userId}/chats/${chat.id}/reading-feedback`,
      "POST",
      {
        readingTitle: "Groundwork of the Metaphysics of Morals",
        rating: 1,
        note: "The distinction was helpful.",
      },
    );
    expect(feedbackResponse.status).toBe(201);
    expect((await feedbackResponse.json()).rating).toBe(1);
    const adjustedRecommendations = await getReadingRecommendations(userId, "ethics");
    expect(adjustedRecommendations.recommendations.map((item: { title: string }) => item.title))
      .not.toContain("Groundwork of the Metaphysics of Morals");
    expect(adjustedRecommendations.message).toContain("prior feedback");

    const updateResponse = await request(
      `/v1/users/${userId}/chats/${chat.id}`,
      "PATCH",
      { summary: "A reflection on fairness." },
    );
    expect(updateResponse.status).toBe(200);
    expect((await updateResponse.json()).summary).toBe("A reflection on fairness.");

    const deleteResponse = await request(
      `/v1/users/${userId}/chats/${chat.id}`,
      "DELETE",
    );
    expect(deleteResponse.status).toBe(204);
  });

  it("rejects onboarding without the required profile and preference fields", async () => {
    const response = await request("/v1/users", "POST", { name: "" });
    expect(response.status).toBe(422);
  });

  it("recommends a curated source for a matching philosophical topic", () => {
    expect(recommendReadings("categorical imperative").recommendations[0]).toMatchObject({
      title: "Groundwork of the Metaphysics of Morals",
      author: "Immanuel Kant",
    });
    expect(recommendReadings("bright").recommendations).toEqual([]);
  });
});
