const onboardingScript = `
  const form = document.querySelector("#onboarding-form");
  const status = document.querySelector("#form-status");
  const toList = (value) => value
    .split(String.fromCharCode(10))
    .flatMap((line) => line.split(","))
    .map((item) => item.trim())
    .filter(Boolean);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      interests: toList(String(data.get("interests") || "")),
      goals: toList(String(data.get("goals") || "")),
      agentMode: String(data.get("agentMode") || "gentle"),
    };

    status.dataset.state = "";
    status.textContent = "Saving your starting point…";
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
      const response = await fetch("/v1/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        const detail = result.error?.issues?.[0]?.message || result.message;
        throw new Error(detail || "Your profile could not be saved. Please review the form and try again.");
      }
      localStorage.setItem("contemplations.userId", String(result.user.id));
      localStorage.setItem("contemplations.profileSummary", result.user.profileSummary);
      window.location.assign("/onboarding/complete");
    } catch (error) {
      status.dataset.state = "error";
      status.textContent = error instanceof Error
        ? error.message
        : "A network error prevented saving. Please try again.";
      button.disabled = false;
    }
  });
`;

export default onboardingScript;
