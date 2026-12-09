import Document from "./document";
import Navbar from "./navbar";
import reflectionScript from "./reflection-script";

export default function ReflectionPage() {
  return (
    <Document title="Reflect">
      <>
        <Navbar showCta={false} />
        <main class="reflect-shell">
          <div class="reflect-layout">
            <div class="reflect-main">
              <section id="starter-panel">
                <p class="eyebrow">Your reflection space</p>
                <h1>Where shall we begin?</h1>
                <p class="reflect-lead">
                  Choose an idea, bring an open question, or start with a classic thought experiment.
                  The guide will follow your reasoning, one question at a time.
                </p>
                <div class="starter-section">
                  <h2>From your interests</h2>
                  <div class="starter-grid" id="interest-starters"></div>
                </div>
                <div class="starter-section">
                  <h2>Try a thought experiment</h2>
                  <div class="starter-grid">
                    <button
                      class="starter-card"
                      type="button"
                      data-topic="The trolley problem"
                      data-opening="I'd like to explore the trolley problem. What values are in tension here?"
                    >
                      <strong>The trolley problem</strong>
                      <span>Can the consequences of a choice justify causing harm?</span>
                    </button>
                  </div>
                </div>
                <div class="starter-section">
                  <h2>Bring your own question</h2>
                  <form class="topic-form" id="topic-form">
                    <input id="topic-input" name="topic" required maxLength={300} placeholder="A topic, question, or dilemma" />
                    <button class="button" type="submit">Explore it <span aria-hidden="true">→</span></button>
                  </form>
                </div>
              </section>
              <section id="chat-panel" hidden>
                <div class="chat-head">
                  <div>
                    <p class="eyebrow">In conversation</p>
                    <h1 id="chat-title"></h1>
                  </div>
                  <button class="quiet-button" id="new-reflection" type="button">New reflection</button>
                </div>
                <blockquote class="chat-summary" id="chat-summary" hidden></blockquote>
                <div class="chat-messages" id="chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
                <form class="message-form" id="message-form">
                  <label class="sr-only" for="message-input">Your response</label>
                  <textarea id="message-input" name="content" maxLength={5000} required placeholder="Take your time. What are you thinking?"></textarea>
                  <button class="button" id="send-message" type="submit">Send <span aria-hidden="true">→</span></button>
                </form>
                <p class="chat-status" id="turn-status" role="status" aria-live="polite"></p>
                <details class="feedback">
                  <summary>Share feedback on a reading</summary>
                  <form class="feedback-form" id="feedback-form">
                    <label>
                      Reading title
                      <input name="readingTitle" required maxLength={300} placeholder="The book or essay you read" />
                    </label>
                    <label>
                      How useful was it?
                      <select name="rating" required>
                        <option value="5">Very useful</option>
                        <option value="4">Useful</option>
                        <option value="3">Somewhat useful</option>
                        <option value="2">Not very useful</option>
                        <option value="1">Not useful</option>
                      </select>
                    </label>
                    <label class="wide">
                      Anything you would like us to know? <span>(optional)</span>
                      <textarea name="note" maxLength={2000} placeholder="What resonated, or what did not?"></textarea>
                    </label>
                    <button class="button" type="submit">Send feedback</button>
                    <p class="feedback-status" id="feedback-status" role="status" aria-live="polite"></p>
                  </form>
                </details>
              </section>
            </div>
            <aside class="sidebar">
              <p class="eyebrow">Your reflections</p>
              <button class="button" id="new-reflection-side" type="button">Start a reflection <span aria-hidden="true">+</span></button>
              <h2>Your conversations</h2>
              <ul class="chat-list" id="chat-list"></ul>
            </aside>
          </div>
          <p class="chat-status" id="reflect-status" role="status" aria-live="polite"></p>
        </main>
        <script dangerouslySetInnerHTML={{ __html: reflectionScript }} />
      </>
    </Document>
  );
}
