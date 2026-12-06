import Document from "./document";
import Navbar from "./navbar";

const completionScript = `
  const summary = localStorage.getItem("contemplations.profileSummary");
  if (summary) {
    const element = document.querySelector("#profile-summary");
    element.textContent = summary;
    element.hidden = false;
  }
`;

export default function CompletePage() {
  return (
    <Document title="You are ready">
      <>
        <Navbar />
        <main class="shell complete">
          <p class="eyebrow">A good place to begin</p>
          <h1>Your starting point is saved.</h1>
          <p class="lead">
            This is the context we will carry into your reflections. You can return to it
            whenever you want to remember where you began.
          </p>
          <blockquote class="profile-summary" id="profile-summary" hidden></blockquote>
          <a class="button" href="/reflect">Start reflecting <span aria-hidden="true">→</span></a>
        </main>
        <script dangerouslySetInnerHTML={{ __html: completionScript }} />
      </>
    </Document>
  );
}
