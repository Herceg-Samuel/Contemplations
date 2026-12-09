const styles = `
  :root { color-scheme: light; --paper: #f5f2e9; --ink: #1d2925; --muted: #65716a; --green: #2e5948; --line: #deded1; --serif: Georgia, "Times New Roman", serif; }
  * { box-sizing: border-box; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
  body { margin: 0; background: var(--paper); color: var(--ink); font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  a { color: inherit; }
  .shell { width: min(1120px, calc(100% - 48px)); margin: 0 auto; }
  .nav { height: 88px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--line); }
  .brand { display: inline-flex; gap: 12px; align-items: center; text-decoration: none; font-family: var(--serif); font-size: 22px; font-weight: 700; letter-spacing: -.04em; }
  .brand-mark { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%; background: var(--green); color: #f8f6ef; font-family: var(--serif); font-size: 19px; font-weight: 400; }
  .nav-link { color: var(--ink); font-size: 14px; font-weight: 600; text-decoration: none; }
  .nav-link:hover, .text-link:hover { color: var(--green); }
  .hero { display: grid; grid-template-columns: 1.15fr .85fr; gap: 10%; align-items: center; padding: 92px 0 106px; }
  .eyebrow { margin: 0 0 20px; color: var(--green); font-size: 11px; font-weight: 750; letter-spacing: .18em; text-transform: uppercase; }
  h1, h2 { font-family: var(--serif); font-weight: 400; letter-spacing: -.055em; }
  h1 { max-width: 650px; margin: 0; font-size: clamp(52px, 7vw, 82px); line-height: .99; }
  .lead { max-width: 500px; margin: 26px 0 32px; color: var(--muted); font-size: 17px; line-height: 1.75; }
  .button { min-height: 54px; display: inline-flex; align-items: center; justify-content: center; gap: 20px; padding: 0 22px; border: 1px solid var(--green); border-radius: 4px; background: var(--green); color: white; font: inherit; font-size: 14px; font-weight: 650; text-decoration: none; cursor: pointer; transition: background .18s ease, transform .18s ease; }
  .button:hover { background: #244738; transform: translateY(-1px); }
  .button:focus-visible, a:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible { outline: 3px solid #91aa7f; outline-offset: 3px; }
  .prompt-wrap { position: relative; padding: 22px 0 22px 22px; }
  .prompt-wrap::before { position: absolute; top: 0; right: 0; width: 190px; height: 190px; border: 1px solid #c9d0be; border-radius: 50%; content: ""; }
  .prompt-card { position: relative; min-height: 340px; display: flex; flex-direction: column; justify-content: space-between; padding: 30px; border: 1px solid var(--line); background: #fbfaf6; box-shadow: 0 22px 70px #28382d0d; }
  .prompt-label { color: var(--muted); font-size: 10px; font-weight: 750; letter-spacing: .16em; text-transform: uppercase; }
  .prompt-card blockquote { margin: 44px 0; font-family: var(--serif); font-size: 30px; line-height: 1.26; letter-spacing: -.035em; }
  .prompt-source { display: flex; align-items: center; gap: 10px; color: var(--muted); font-size: 12px; }
  .prompt-source::before { width: 22px; height: 1px; background: #9aa392; content: ""; }
  .principles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; padding: 28px 0 64px; border-top: 1px solid var(--line); }
  .principle { padding-right: 22px; }
  .principle-number { color: var(--green); font-family: var(--serif); font-size: 16px; }
  .principle h2 { margin: 16px 0 8px; font-size: 23px; letter-spacing: -.03em; }
  .principle p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.7; }
  .footer { display: flex; justify-content: space-between; padding: 22px 0 30px; border-top: 1px solid var(--line); color: var(--muted); font-size: 11px; }
  .onboard-main { width: min(740px, calc(100% - 40px)); margin: 0 auto; padding: 62px 0 90px; }
  .onboard-main h1 { max-width: 620px; font-size: clamp(42px, 6vw, 62px); line-height: 1.04; }
  .intro { max-width: 580px; margin: 16px 0 30px; color: var(--muted); line-height: 1.7; }
  .step { margin-bottom: 12px; color: var(--green); font-size: 10px; font-weight: 750; letter-spacing: .16em; text-transform: uppercase; }
  .form-card { padding: clamp(22px, 5vw, 42px); border: 1px solid var(--line); background: #fbfaf6; }
  .field { margin-bottom: 25px; }
  .field label, .legend { display: block; margin-bottom: 9px; font-size: 13px; font-weight: 700; }
  .hint { margin: -3px 0 10px; color: var(--muted); font-size: 12px; line-height: 1.6; }
  input, textarea, select { width: 100%; padding: 13px 14px; border: 1px solid #cfd3c8; border-radius: 3px; background: #fffefa; color: var(--ink); font: inherit; font-size: 14px; }
  textarea { min-height: 105px; resize: vertical; line-height: 1.6; overflow-wrap: anywhere; word-break: break-word; }
  input::placeholder, textarea::placeholder { color: #929990; }
  fieldset { margin: 0 0 28px; padding: 0; border: 0; }
  .mode-options { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .mode-option { position: relative; }
  .mode-option input { position: absolute; width: 1px; height: 1px; opacity: 0; }
  .mode-option label { min-height: 78px; display: flex; flex-direction: column; justify-content: center; gap: 5px; padding: 12px; border: 1px solid #cfd3c8; background: #fffefa; cursor: pointer; }
  .mode-option label span { font-size: 13px; font-weight: 700; }
  .mode-option label small { color: var(--muted); font-size: 11px; line-height: 1.4; }
  .mode-option input:checked + label { border-color: var(--green); box-shadow: inset 0 0 0 1px var(--green); }
  .mode-option input:focus-visible + label { outline: 3px solid #91aa7f; outline-offset: 3px; }
  .submit-row { display: flex; align-items: center; gap: 18px; }
  .submit-row .button { flex: 0 0 auto; }
  .status { min-height: 22px; margin: 0; color: var(--muted); font-size: 12px; line-height: 1.6; }
  .status[data-state="error"] { color: #a13d2d; }
  .complete { min-height: 65vh; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
  .complete h1 { max-width: 600px; }
  .complete .lead { margin-bottom: 24px; }
  .profile-summary { max-width: 640px; margin: 0 0 28px; padding: 18px 22px; border-left: 2px solid var(--green); background: #fbfaf6; color: var(--ink); font-family: var(--serif); font-size: 19px; line-height: 1.65; }
  .reflect-shell { width: min(1120px, calc(100% - 48px)); margin: 0 auto; padding: 50px 0 80px; }
  .reflect-layout { display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 42px; align-items: start; }
  .reflect-main h1 { margin: 0; font-size: clamp(38px, 5vw, 56px); line-height: 1.05; }
  .reflect-lead { max-width: 640px; margin: 14px 0 30px; color: var(--muted); line-height: 1.7; }
  .starter-section { margin: 30px 0; }
  .starter-section h2, .sidebar h2 { margin: 0 0 12px; font-size: 23px; }
  .starter-section p { color: var(--muted); font-size: 13px; line-height: 1.6; }
  .starter-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .starter-card { min-height: 112px; padding: 18px; border: 1px solid var(--line); background: #fbfaf6; color: var(--ink); text-align: left; cursor: pointer; transition: border-color .16s ease, transform .16s ease; }
  .starter-card:hover { border-color: var(--green); transform: translateY(-2px); }
  .starter-card strong, .starter-card span { display: block; }
  .starter-card strong { margin-bottom: 7px; font-family: var(--serif); font-size: 19px; font-weight: 400; }
  .starter-card span { color: var(--muted); font-size: 12px; line-height: 1.5; }
  .topic-form { display: flex; gap: 10px; }
  .topic-form input { flex: 1; }
  .sidebar { position: sticky; top: 24px; padding: 22px; border: 1px solid var(--line); background: #fbfaf6; }
  .sidebar .eyebrow { margin-bottom: 12px; }
  .sidebar .button { width: 100%; min-height: 44px; margin-bottom: 22px; padding: 0 12px; font-size: 12px; }
  .chat-list { display: grid; gap: 5px; margin: 0; padding: 0; list-style: none; }
  .chat-list a { display: block; overflow: hidden; padding: 10px; border-radius: 3px; color: var(--muted); font-size: 12px; text-decoration: none; text-overflow: ellipsis; white-space: nowrap; }
  .chat-list a:hover, .chat-list a[aria-current="page"] { background: var(--paper); color: var(--ink); }
  .chat-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 20px; }
  .chat-head h1 { font-size: 34px; }
  .quiet-button { padding: 9px 12px; border: 1px solid var(--line); background: transparent; color: var(--green); font: inherit; font-size: 12px; font-weight: 650; cursor: pointer; }
  .chat-summary { margin: 0 0 20px; padding: 14px 17px; border-left: 2px solid var(--green); background: #fbfaf6; color: var(--muted); font-family: var(--serif); font-size: 16px; line-height: 1.55; }
  .chat-messages { display: grid; gap: 16px; max-height: 56vh; overflow-y: auto; padding: 6px 6px 22px 0; }
  .chat-message { max-width: 86%; min-width: 0; padding: 15px 18px; border: 1px solid var(--line); background: #fbfaf6; overflow-wrap: anywhere; }
  .chat-message[data-role="user"] { justify-self: end; border-color: #d7dfd1; background: #e9eee5; }
  .chat-message strong { display: block; margin-bottom: 6px; color: var(--muted); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
  .chat-message-content { font-size: 14px; line-height: 1.7; overflow-wrap: anywhere; word-break: break-word; }
  .chat-message-content p, .chat-message-content li { margin: 0; white-space: pre-wrap; }
  .chat-message-content p + p, .chat-message-content p + ul, .chat-message-content p + ol { margin-top: 8px; }
  .chat-message-content ul, .chat-message-content ol { margin: 8px 0; padding-left: 20px; }
  .chat-message-content h1, .chat-message-content h2, .chat-message-content h3, .chat-message-content h4, .chat-message-content h5, .chat-message-content h6 { margin: 12px 0 6px; font-size: 1.05em; line-height: 1.35; }
  .chat-message-content code { padding: 1px 4px; border-radius: 3px; background: #eceade; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .92em; }
  .message-form { display: flex; gap: 10px; align-items: flex-end; padding-top: 16px; border-top: 1px solid var(--line); }
  .message-form textarea { min-height: 54px; max-height: 180px; width: 100%; min-width: 0; resize: vertical; }
  .message-form .button { min-height: 50px; }
  .chat-status { min-height: 20px; margin: 10px 0 0; color: var(--muted); font-size: 12px; }
  .chat-status[data-state="error"] { color: #a13d2d; }
  .feedback { margin-top: 24px; border-top: 1px solid var(--line); }
  .feedback summary { padding: 15px 0; color: var(--green); font-size: 12px; font-weight: 700; cursor: pointer; }
  .feedback-form { display: grid; grid-template-columns: 1fr 150px; gap: 12px; padding-bottom: 16px; }
  .feedback-form label { display: grid; gap: 6px; color: var(--muted); font-size: 11px; }
  .feedback-form input, .feedback-form select, .feedback-form textarea { font-size: 12px; }
  .feedback-form .wide { grid-column: 1 / -1; }
  .feedback-form .button { justify-self: start; min-height: 42px; font-size: 12px; }
  .feedback-status { grid-column: 1 / -1; margin: 0; color: var(--muted); font-size: 12px; }
  [hidden] { display: none !important; }
  @media (max-width: 760px) {
    .shell { width: min(100% - 36px, 560px); }
    .nav { height: 72px; }
    .hero { grid-template-columns: 1fr; gap: 48px; padding: 65px 0 70px; }
    .prompt-wrap { max-width: 460px; padding-left: 12px; }
    .prompt-card { min-height: 280px; }
    .prompt-card blockquote { margin: 32px 0; font-size: 27px; }
    .principles { grid-template-columns: 1fr; gap: 28px; padding-bottom: 42px; }
    .principle { padding-right: 0; }
    .onboard-main { padding-top: 46px; }
    .footer { gap: 12px; flex-wrap: wrap; }
    .reflect-shell { width: min(100% - 36px, 560px); padding-top: 36px; }
    .reflect-layout { grid-template-columns: 1fr; gap: 30px; }
    .sidebar { position: static; order: 2; }
    .starter-grid { grid-template-columns: 1fr; }
    .chat-messages { max-height: 52vh; }
  }
  @media (max-width: 460px) {
    .mode-options { grid-template-columns: 1fr; }
    .mode-option label { min-height: 64px; }
    .submit-row { align-items: flex-start; flex-direction: column; }
    .topic-form, .message-form { align-items: stretch; flex-direction: column; }
    .topic-form .button, .message-form .button { width: 100%; }
    .chat-head { flex-direction: column; }
    .feedback-form { grid-template-columns: 1fr; }
    .feedback-form .wide { grid-column: auto; }
  }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; } }
`;

export default styles;
