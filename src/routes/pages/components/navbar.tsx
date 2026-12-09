interface NavbarProps {
  hasSession?: boolean;
  showCta?: boolean;
}

export default function Navbar({ hasSession = false, showCta = true }: NavbarProps = {}) {
  return (
    <header class="shell nav">
      <a class="brand" href="/" aria-label="Contemplations home">
        <span class="brand-mark" aria-hidden="true">c.</span>
        <span>Contemplations</span>
      </a>
      {showCta && (
        <a class="nav-link" href={hasSession ? "/reflect" : "/onboarding"}>
          {hasSession ? "Continue reflecting" : "Get started"} <span aria-hidden="true">↗</span>
        </a>
      )}
    </header>
  );
}
