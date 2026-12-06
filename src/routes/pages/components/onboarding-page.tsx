import Document from "./document";
import Navbar from "./navbar";
import onboardingScript from "./onboarding-script";

export default function OnboardingPage() {
  return (
    <Document title="Your starting point">
      <>
        <Navbar />
        <main class="onboard-main">
          <p class="step">01 / 01 <span aria-hidden="true">·</span> Your starting point</p>
          <h1>What would you like to think about?</h1>
          <p class="intro">
            A little context helps shape a conversation that feels like yours.
            There are no wrong answers, and you can change these preferences later.
          </p>
          <form class="form-card" id="onboarding-form">
            <div class="field">
              <label for="name">What should we call you?</label>
              <input id="name" name="name" autocomplete="given-name" maxLength={200} required placeholder="Your name" />
            </div>
            <div class="field">
              <label for="interests">What ideas are you curious about?</label>
              <p class="hint" id="interests-hint">Add one per line or separate them with commas.</p>
              <textarea id="interests" name="interests" aria-describedby="interests-hint" required placeholder="For example: ethics, consciousness, what makes a good life"></textarea>
            </div>
            <div class="field">
              <label for="goals">What would you like to get from reflecting?</label>
              <p class="hint" id="goals-hint">A few words about what you hope to understand or practice.</p>
              <textarea id="goals" name="goals" aria-describedby="goals-hint" required placeholder="For example: make sense of a difficult choice"></textarea>
            </div>
            <fieldset>
              <legend class="legend">How should your guide challenge you?</legend>
              <div class="mode-options">
                <div class="mode-option">
                  <input id="mode-gentle" type="radio" name="agentMode" value="gentle" checked />
                  <label for="mode-gentle"><span>Gentle</span><small>Patient, encouraging questions</small></label>
                </div>
                <div class="mode-option">
                  <input id="mode-direct" type="radio" name="agentMode" value="direct" />
                  <label for="mode-direct"><span>Direct</span><small>Clear questions that get to it</small></label>
                </div>
                <div class="mode-option">
                  <input id="mode-brutal" type="radio" name="agentMode" value="brutal" />
                  <label for="mode-brutal"><span>Brutal</span><small>Push back on easy answers</small></label>
                </div>
              </div>
            </fieldset>
            <p class="hint">
              Your interests, goals, and preferred tone are sent to Groq to create this summary.
              Your name is saved with your local profile but is not sent to the model.
            </p>
            <div class="submit-row">
              <button class="button" type="submit">Save and continue <span aria-hidden="true">→</span></button>
              <p class="status" id="form-status" role="status" aria-live="polite"></p>
            </div>
          </form>
        </main>
        <script dangerouslySetInnerHTML={{ __html: onboardingScript }} />
      </>
    </Document>
  );
}
