import Document from "./document";
import Navbar from "./navbar";

interface HomePageProps {
  hasSession?: boolean;
}

export default function HomePage({ hasSession = false }: HomePageProps = {}) {
  return (
    <Document title="A space to think">
      <>
        <Navbar hasSession={hasSession} />
        <main class="shell">
          <section class="hero">
            <div>
              <p class="eyebrow">A practice in thinking</p>
              <h1>Stay with the question a little longer.</h1>
              <p class="lead">
                Explore the ideas that matter to you through calm, curious conversation.
                No lectures. No right answers. Just a better question, and room to think.
              </p>
              <a class="button" href={hasSession ? "/reflect" : "/onboarding"}>
                {hasSession ? "Continue reflecting" : "Begin with what matters"} <span aria-hidden="true">→</span>
              </a>
            </div>
            <aside class="prompt-wrap" aria-label="A question to consider">
              <div class="prompt-card">
                <span class="prompt-label">A question to sit with</span>
                <blockquote>
                  If no one could see the choice you made, would you still call it the right one?
                </blockquote>
                <span class="prompt-source">A starting point, not a test</span>
              </div>
            </aside>
          </section>
          <section class="principles" aria-label="How it works">
            <article class="principle">
              <span class="principle-number">01</span>
              <h2>Bring your curiosity</h2>
              <p>Start with a question, a dilemma, or something you have never quite understood.</p>
            </article>
            <article class="principle">
              <span class="principle-number">02</span>
              <h2>Follow the thought</h2>
              <p>Take one idea at a time. Make space for uncertainty and unexpected connections.</p>
            </article>
            <article class="principle">
              <span class="principle-number">03</span>
              <h2>Keep what you find</h2>
              <p>Your reflections stay with your profile, ready for you to return to when you are.</p>
            </article>
          </section>
        </main>
        <footer class="shell footer">
          <span>Contemplations</span>
          <span>A little more room to think.</span>
        </footer>
      </>
    </Document>
  );
}
