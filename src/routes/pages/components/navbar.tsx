export default function Navbar() {
  return (
    <header class="shell nav">
      <a class="brand" href="/" aria-label="Contemplations home">
        <span class="brand-mark" aria-hidden="true">c.</span>
        <span>Contemplations</span>
      </a>
      <a class="nav-link" href="/onboarding">Get started <span aria-hidden="true">↗</span></a>
    </header>
  );
}
