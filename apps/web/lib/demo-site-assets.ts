export const demoSiteCss = String.raw`/* Website Factory premium public templates -------------------------------- */
.wf-site {
  --wf-paper: #f5f7fb;
  --wf-surface: #ffffff;
  --wf-ink: #111827;
  --wf-ink-soft: #27344a;
  --wf-muted: #6b768a;
  --wf-accent: #315ee7;
  --wf-accent-2: #6f8cff;
  --wf-accent-dark: #17389b;
  --wf-soft: #eaf0ff;
  --wf-line: #dce3ef;
  --wf-dark: #0d1424;
  --wf-gold: #dca75e;
  --wf-shadow: 0 28px 90px rgba(15, 28, 52, .13);
  --wf-shadow-soft: 0 16px 48px rgba(18, 31, 52, .07);
  --wf-radius-xl: 34px;
  --wf-radius-lg: 24px;
  --wf-radius-md: 17px;
  --wf-container: 1220px;
  --wf-display: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  min-height: 100vh;
  overflow: clip;
  color: var(--wf-ink);
  background: var(--wf-paper);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  line-height: 1.55;
}

.wf-site.wf-theme-warm {
  --wf-paper: #f8f3eb;
  --wf-surface: #fffdf9;
  --wf-ink: #241d19;
  --wf-ink-soft: #463b34;
  --wf-muted: #746a63;
  --wf-accent: #b25f42;
  --wf-accent-2: #d9906f;
  --wf-accent-dark: #743923;
  --wf-soft: #f1e2d5;
  --wf-line: #e6d9cd;
  --wf-dark: #211a17;
  --wf-gold: #c59a53;
  --wf-display: Georgia, "Times New Roman", serif;
}

.wf-site.wf-theme-emerald {
  --wf-paper: #f1f7f4;
  --wf-surface: #fbfefd;
  --wf-ink: #102820;
  --wf-ink-soft: #29443b;
  --wf-muted: #5d756d;
  --wf-accent: #18795d;
  --wf-accent-2: #49aa89;
  --wf-accent-dark: #0b4f3b;
  --wf-soft: #dcefe7;
  --wf-line: #d1e5dd;
  --wf-dark: #0d261f;
  --wf-gold: #d6aa62;
  --wf-display: Inter, ui-sans-serif, system-ui, sans-serif;
}

.wf-site *, .wf-site *::before, .wf-site *::after { box-sizing: border-box; }
.wf-site a { color: inherit; text-decoration: none; }
.wf-site button, .wf-site input, .wf-site textarea { font: inherit; }
.wf-site h1, .wf-site h2, .wf-site h3, .wf-site p { margin-top: 0; }
.wf-site h1, .wf-site h2, .wf-site h3 { margin-bottom: 0; font-family: var(--wf-display); font-weight: 600; line-height: 1.04; letter-spacing: -.045em; }
.wf-site img, .wf-site svg { display: block; }
.wf-site svg { width: 1.15em; height: 1.15em; }
.wf-container { width: min(calc(100% - 56px), var(--wf-container)); margin-inline: auto; }
.wf-section { position: relative; padding: 116px 0; }
.wf-eyebrow { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; color: var(--wf-accent); font-size: .72rem; font-weight: 850; letter-spacing: .17em; text-transform: uppercase; }
.wf-eyebrow::before { width: 28px; height: 1px; content: ""; background: currentColor; }

.wf-demo-notice { position: relative; z-index: 100; display: flex; min-height: 42px; align-items: center; justify-content: center; gap: 12px; padding: 8px 24px; color: #5d470d; background: #fff4c6; border-bottom: 1px solid #e7d58a; font-size: .75rem; text-align: center; }
.wf-demo-notice strong { white-space: nowrap; }

.wf-header { position: relative; z-index: 90; display: flex; width: min(calc(100% - 56px), var(--wf-container)); min-height: 86px; align-items: center; justify-content: space-between; gap: 28px; margin-inline: auto; }
.wf-brand { display: inline-flex; min-width: 0; align-items: center; gap: 12px; }
.wf-brand-mark { display: grid; width: 44px; height: 44px; place-items: center; flex: 0 0 auto; color: #fff; background: linear-gradient(145deg, var(--wf-accent-2), var(--wf-accent-dark)); border-radius: 14px; box-shadow: 0 12px 28px color-mix(in srgb, var(--wf-accent) 27%, transparent); font-size: .9rem; font-weight: 900; }
.wf-brand-copy { display: grid; min-width: 0; }
.wf-brand-copy strong { overflow: hidden; max-width: 270px; font-size: .92rem; text-overflow: ellipsis; white-space: nowrap; }
.wf-brand-copy small { color: var(--wf-muted); font-size: .62rem; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; }
.wf-nav { display: flex; align-items: center; gap: 26px; color: var(--wf-muted); font-size: .8rem; font-weight: 720; }
.wf-nav > a { transition: color .2s ease, transform .2s ease; }
.wf-nav > a:hover { color: var(--wf-accent); transform: translateY(-1px); }
.wf-nav-cta { display: inline-flex; min-height: 42px; align-items: center; gap: 8px; padding: 9px 15px; color: #fff !important; background: var(--wf-dark); border-radius: 999px; }
.wf-nav-cta svg { width: 14px; }
.wf-menu-toggle { display: none; align-items: center; gap: 8px; padding: 9px 12px; color: var(--wf-ink); background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 999px; cursor: pointer; font-size: .75rem; font-weight: 800; }

.wf-hero { min-height: 720px; padding-top: 58px; padding-bottom: 120px; }
.wf-hero::before { position: absolute; z-index: 0; top: -240px; left: 50%; width: 940px; height: 600px; content: ""; background: radial-gradient(circle, color-mix(in srgb, var(--wf-accent) 15%, transparent), transparent 68%); transform: translateX(-50%); pointer-events: none; }
.wf-hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.02fr) minmax(400px, .98fr); align-items: center; gap: clamp(48px, 8vw, 116px); }
.wf-hero-copy h1 { max-width: 760px; font-size: clamp(3.5rem, 6.7vw, 7rem); line-height: .94; letter-spacing: -.072em; }
.wf-theme-warm .wf-hero-copy h1 { font-weight: 500; letter-spacing: -.058em; }
.wf-hero-lead { max-width: 680px; margin: 28px 0 30px; color: var(--wf-muted); font-size: clamp(1.02rem, 1.65vw, 1.2rem); }
.wf-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; }
.wf-button { display: inline-flex; min-height: 53px; align-items: center; justify-content: center; gap: 10px; padding: 13px 21px; border: 1px solid transparent; border-radius: 999px; cursor: pointer; font-size: .82rem; font-weight: 820; transition: transform .22s ease, background .22s ease, color .22s ease, box-shadow .22s ease; }
.wf-button:hover { transform: translateY(-3px); }
.wf-button-primary { color: #fff; background: var(--wf-accent); box-shadow: 0 16px 36px color-mix(in srgb, var(--wf-accent) 30%, transparent); }
.wf-button-primary:hover { background: var(--wf-accent-dark); box-shadow: 0 20px 46px color-mix(in srgb, var(--wf-accent) 35%, transparent); }
.wf-button-light { color: var(--wf-dark); background: #fff; }
.wf-text-link { display: inline-flex; align-items: center; gap: 10px; font-size: .82rem; font-weight: 800; }
.wf-text-link span { color: var(--wf-accent); font-size: 1.2rem; }
.wf-trust-list { display: flex; flex-wrap: wrap; gap: 12px 22px; margin: 34px 0 0; padding: 0; color: var(--wf-muted); list-style: none; font-size: .72rem; font-weight: 700; }
.wf-trust-list li { display: inline-flex; align-items: center; gap: 7px; }
.wf-trust-list svg { width: 15px; color: var(--wf-accent); }
.wf-scroll-cue { position: absolute; bottom: 35px; left: 50%; display: grid; width: 28px; height: 44px; place-items: start center; padding-top: 8px; border: 1px solid var(--wf-line); border-radius: 999px; transform: translateX(-50%); }
.wf-scroll-cue span { width: 4px; height: 8px; background: var(--wf-accent); border-radius: 999px; animation: wf-scroll 1.8s ease-in-out infinite; }

.wf-visual { position: relative; min-height: 530px; transform: translate(var(--wf-pointer-x, 0), var(--wf-pointer-y, 0)); transition: transform .3s ease-out; }
.wf-orbit { position: absolute; border: 1px solid color-mix(in srgb, var(--wf-accent) 20%, transparent); border-radius: 50%; }
.wf-orbit-one { inset: 65px 35px 35px 40px; animation: wf-spin 26s linear infinite; }
.wf-orbit-two { inset: 125px 95px 95px 100px; border-style: dashed; animation: wf-spin 19s linear infinite reverse; }
.wf-float-card { position: absolute; background: color-mix(in srgb, var(--wf-surface) 92%, transparent); border: 1px solid color-mix(in srgb, var(--wf-line) 75%, transparent); box-shadow: var(--wf-shadow); backdrop-filter: blur(18px); }
.wf-float-main { top: 90px; left: 50%; width: min(360px, 72%); min-height: 300px; padding: 30px; border-radius: 30px; transform: translateX(-50%) rotate(-2deg); }
.wf-card-topline { display: flex; align-items: center; justify-content: space-between; gap: 14px; color: var(--wf-muted); font-size: .66rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; }
.wf-card-topline b { display: inline-flex; align-items: center; gap: 6px; color: var(--wf-accent); font-weight: 800; }
.wf-card-topline b i { width: 7px; height: 7px; background: var(--wf-accent); border-radius: 50%; box-shadow: 0 0 0 5px color-mix(in srgb, var(--wf-accent) 12%, transparent); }
.wf-metric { display: block; margin-top: 42px; font: 600 clamp(5rem, 9vw, 7rem)/.85 var(--wf-display); letter-spacing: -.08em; }
.wf-float-main > p { margin: 14px 0 35px; color: var(--wf-muted); }
.wf-mini-bars { display: flex; height: 75px; align-items: end; gap: 10px; }
.wf-mini-bars i { flex: 1; height: 30%; background: var(--wf-soft); border-radius: 8px 8px 3px 3px; }
.wf-mini-bars i:nth-child(2) { height: 48%; }
.wf-mini-bars i:nth-child(3) { height: 42%; }
.wf-mini-bars i:nth-child(4) { height: 72%; }
.wf-mini-bars i:nth-child(5) { height: 92%; background: var(--wf-accent); }
.wf-float-small { display: flex; align-items: center; gap: 13px; max-width: 270px; padding: 16px 19px; border-radius: 18px; }
.wf-float-small > svg { width: 36px; height: 36px; padding: 8px; color: #fff; background: var(--wf-accent); border-radius: 12px; }
.wf-float-small span { display: grid; }
.wf-float-small strong { font-size: .79rem; }
.wf-float-small small { color: var(--wf-muted); font-size: .66rem; }
.wf-float-a { top: 35px; right: -8px; transform: rotate(3deg); }
.wf-float-b { right: 0; bottom: 55px; transform: rotate(-3deg); }

.wf-soft-blob { position: absolute; inset: 35px 15px 30px 30px; background: radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--wf-accent-2) 42%, #fff), var(--wf-soft) 55%, transparent 56%); border-radius: 44% 56% 59% 41% / 38% 41% 59% 62%; animation: wf-blob 8s ease-in-out infinite; }
.wf-appointment-card { position: absolute; top: 78px; left: 50%; width: min(410px, 82%); padding: 30px; background: color-mix(in srgb, var(--wf-surface) 94%, transparent); border: 1px solid var(--wf-line); border-radius: 32px; box-shadow: var(--wf-shadow); transform: translateX(-50%) rotate(1deg); backdrop-filter: blur(20px); }
.wf-calendar-head { display: flex; align-items: center; justify-content: space-between; margin: 35px 0 22px; }
.wf-calendar-head strong { font: 600 1.4rem/1.1 var(--wf-display); }
.wf-calendar-head svg { color: var(--wf-accent); }
.wf-calendar-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.wf-calendar-row span { display: grid; place-items: center; min-height: 78px; color: var(--wf-muted); background: var(--wf-paper); border: 1px solid var(--wf-line); border-radius: 14px; font-size: .6rem; font-weight: 800; }
.wf-calendar-row small { font-size: 1.05rem; }
.wf-calendar-row .is-active { color: #fff; background: var(--wf-accent); border-color: var(--wf-accent); transform: translateY(-6px); box-shadow: 0 12px 24px color-mix(in srgb, var(--wf-accent) 25%, transparent); }
.wf-slot-preview { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 18px; }
.wf-slot-preview span { padding: 9px; text-align: center; background: var(--wf-paper); border-radius: 999px; font-size: .7rem; font-weight: 750; }
.wf-slot-preview .is-active { color: var(--wf-accent-dark); background: var(--wf-soft); }

.wf-visual-rapid { min-height: 510px; }
.wf-radar { position: absolute; top: 30px; left: 50%; width: 440px; max-width: 92%; aspect-ratio: 1; overflow: hidden; background: radial-gradient(circle, color-mix(in srgb, var(--wf-accent) 11%, transparent), transparent 65%); border: 1px solid color-mix(in srgb, var(--wf-accent) 18%, transparent); border-radius: 50%; transform: translateX(-50%); }
.wf-radar::before, .wf-radar::after, .wf-radar i { position: absolute; inset: 15%; content: ""; border: 1px solid color-mix(in srgb, var(--wf-accent) 20%, transparent); border-radius: 50%; }
.wf-radar::after { inset: 32%; }
.wf-radar i:nth-child(1) { inset: 49% 0 auto; border: 0; border-top: 1px solid color-mix(in srgb, var(--wf-accent) 22%, transparent); border-radius: 0; }
.wf-radar i:nth-child(2) { inset: 0 49% 0 auto; border: 0; border-left: 1px solid color-mix(in srgb, var(--wf-accent) 22%, transparent); border-radius: 0; }
.wf-radar i:nth-child(3) { inset: 50%; width: 48%; height: 1px; background: linear-gradient(90deg, var(--wf-accent), transparent); border: 0; border-radius: 0; transform-origin: left; animation: wf-radar 4s linear infinite; }
.wf-radar span { position: absolute; top: 28%; right: 25%; width: 12px; height: 12px; background: var(--wf-accent); border-radius: 50%; box-shadow: 0 0 0 8px color-mix(in srgb, var(--wf-accent) 14%, transparent); }
.wf-rapid-card { position: absolute; top: 135px; left: 50%; display: grid; width: min(335px, 72%); min-height: 245px; place-items: center; padding: 35px; color: #fff; background: var(--wf-dark); border-radius: 30px; box-shadow: var(--wf-shadow); text-align: center; transform: translateX(-50%); }
.wf-rapid-icon { display: grid; width: 64px; height: 64px; place-items: center; background: var(--wf-accent); border-radius: 22px; box-shadow: 0 16px 35px color-mix(in srgb, var(--wf-accent) 35%, transparent); }
.wf-rapid-icon svg { width: 30px; height: 30px; }
.wf-rapid-card small { color: rgba(255,255,255,.55); font-size: .68rem; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
.wf-rapid-card strong { font: 600 1.8rem/1.08 var(--wf-display); }
.wf-rapid-card p { margin: 0; color: rgba(255,255,255,.62); font-size: .72rem; }

.wf-visual-showcase { display: grid; min-height: 510px; grid-template-columns: 1.2fr .8fr; grid-template-rows: .9fr 1.1fr; gap: 14px; }
.wf-showcase-tile { position: relative; display: flex; min-height: 150px; flex-direction: column; justify-content: flex-end; overflow: hidden; padding: 24px; color: #fff; background: var(--wf-dark); border-radius: 24px; box-shadow: var(--wf-shadow-soft); }
.wf-showcase-tile::before { position: absolute; inset: 0; content: ""; background: radial-gradient(circle at 75% 15%, color-mix(in srgb, var(--wf-accent) 75%, #fff), transparent 38%), linear-gradient(135deg, transparent, rgba(255,255,255,.08)); }
.wf-showcase-tile span, .wf-showcase-tile strong { position: relative; z-index: 1; }
.wf-showcase-tile span { margin-bottom: auto; color: rgba(255,255,255,.52); font-size: .68rem; font-weight: 800; }
.wf-showcase-tile strong { max-width: 260px; font: 600 1.35rem/1.12 var(--wf-display); }
.wf-showcase-1 { grid-row: span 2; }
.wf-showcase-2 { background: var(--wf-accent); }
.wf-showcase-3 { background: color-mix(in srgb, var(--wf-accent-dark) 82%, var(--wf-dark)); }
.wf-showcase-4 { display: none; }
.wf-showcase-stamp { position: absolute; right: -22px; bottom: 36px; display: grid; width: 120px; height: 120px; place-items: center; color: var(--wf-dark); background: var(--wf-gold); border: 8px solid var(--wf-paper); border-radius: 50%; text-align: center; transform: rotate(9deg); }
.wf-showcase-stamp svg { width: 22px; }
.wf-showcase-stamp span { font: 700 .66rem/1.2 var(--wf-display); letter-spacing: .05em; text-transform: uppercase; }

.wf-local-map { position: absolute; inset: 20px 20px 40px; overflow: hidden; background: linear-gradient(45deg, transparent 48%, color-mix(in srgb, var(--wf-line) 80%, transparent) 49%, color-mix(in srgb, var(--wf-line) 80%, transparent) 51%, transparent 52%), linear-gradient(-45deg, transparent 48%, color-mix(in srgb, var(--wf-line) 55%, transparent) 49%, color-mix(in srgb, var(--wf-line) 55%, transparent) 51%, transparent 52%), var(--wf-soft); background-size: 70px 70px; border-radius: 50% 45% 48% 52%; }
.wf-local-map i { position: absolute; height: 10px; background: var(--wf-surface); border-radius: 999px; box-shadow: var(--wf-shadow-soft); transform: rotate(-22deg); }
.wf-local-map i:nth-child(1) { top: 24%; left: 10%; width: 70%; }
.wf-local-map i:nth-child(2) { top: 52%; left: 26%; width: 62%; transform: rotate(28deg); }
.wf-local-map i:nth-child(3) { bottom: 20%; left: 7%; width: 68%; transform: rotate(8deg); }
.wf-local-map > span { position: absolute; top: 35%; left: 55%; display: grid; width: 72px; height: 72px; place-items: center; color: #fff; background: var(--wf-accent); border: 10px solid color-mix(in srgb, var(--wf-surface) 70%, transparent); border-radius: 50% 50% 50% 8%; box-shadow: var(--wf-shadow); transform: rotate(-45deg); }
.wf-local-map > span svg { width: 24px; height: 24px; transform: rotate(45deg); }
.wf-local-card { position: absolute; right: 5px; bottom: 35px; width: min(300px, 67%); padding: 26px; background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 24px; box-shadow: var(--wf-shadow); }
.wf-local-card small { color: var(--wf-accent); font-size: .65rem; font-weight: 850; letter-spacing: .14em; text-transform: uppercase; }
.wf-local-card strong { display: block; margin: 12px 0; font: 600 1.35rem/1.15 var(--wf-display); }
.wf-local-card p { margin: 0; color: var(--wf-muted); font-size: .76rem; }

.wf-section-heading { display: grid; grid-template-columns: 1fr .7fr; align-items: end; gap: 80px; margin-bottom: 58px; }
.wf-section-heading h2 { max-width: 780px; font-size: clamp(2.7rem, 5.1vw, 5.3rem); }
.wf-section-heading > p { max-width: 560px; margin: 0; color: var(--wf-muted); }
.wf-services { background: color-mix(in srgb, var(--wf-surface) 75%, var(--wf-paper)); }
.wf-services-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.wf-service-card { position: relative; display: flex; min-height: 360px; flex-direction: column; padding: 30px; overflow: hidden; background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: var(--wf-radius-lg); box-shadow: var(--wf-shadow-soft); transition: transform .28s ease, box-shadow .28s ease, border-color .28s ease; }
.wf-service-card:hover { z-index: 2; border-color: color-mix(in srgb, var(--wf-accent) 35%, var(--wf-line)); box-shadow: var(--wf-shadow); transform: translateY(-8px); }
.wf-service-card.is-featured { color: #fff; background: var(--wf-dark); border-color: transparent; }
.wf-service-card.is-featured p, .wf-service-card.is-featured .wf-service-no { color: rgba(255,255,255,.58); }
.wf-service-no { color: var(--wf-muted); font-size: .68rem; font-weight: 850; letter-spacing: .12em; }
.wf-service-icon { display: grid; width: 54px; height: 54px; place-items: center; margin: 40px 0 30px; color: var(--wf-accent); background: var(--wf-soft); border-radius: 17px; }
.wf-service-card.is-featured .wf-service-icon { color: #fff; background: var(--wf-accent); }
.wf-service-icon svg { width: 26px; height: 26px; }
.wf-service-card h3 { font-size: 1.45rem; letter-spacing: -.035em; }
.wf-service-card p { margin: 14px 0 24px; color: var(--wf-muted); font-size: .86rem; }
.wf-service-card > a { display: inline-flex; align-items: center; gap: 8px; margin-top: auto; color: var(--wf-accent); font-size: .75rem; font-weight: 820; }
.wf-service-card.is-featured > a { color: #fff; }

.wf-process { background: var(--wf-paper); }
.wf-process-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.wf-process-grid article { min-height: 280px; padding: 34px; background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: var(--wf-radius-lg); }
.wf-process-grid article > span { display: block; margin-bottom: 72px; color: var(--wf-accent); font-size: .74rem; font-weight: 900; letter-spacing: .12em; }
.wf-process-grid h3 { font-size: 1.45rem; }
.wf-process-grid p { margin: 15px 0 0; color: var(--wf-muted); }

.wf-booking { background: var(--wf-dark); color: #fff; }
.wf-booking .wf-eyebrow { color: var(--wf-gold); }
.wf-booking-shell { display: grid; grid-template-columns: .82fr 1.18fr; align-items: center; gap: clamp(50px, 9vw, 130px); }
.wf-booking-copy h2 { font-size: clamp(2.8rem, 5.4vw, 5.4rem); }
.wf-booking-copy > p:not(.wf-eyebrow) { max-width: 520px; margin: 24px 0 36px; color: rgba(255,255,255,.62); }
.wf-booking-selection { display: inline-flex; min-width: 280px; align-items: center; gap: 14px; padding: 14px 18px; color: var(--wf-ink); background: #fff; border-radius: 16px; }
.wf-booking-selection > svg { width: 28px; height: 28px; color: var(--wf-accent); }
.wf-booking-selection span { display: grid; }
.wf-booking-selection small { color: var(--wf-muted); font-size: .62rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
.wf-calendar-panel { padding: clamp(28px, 4vw, 46px); color: var(--wf-ink); background: var(--wf-surface); border-radius: var(--wf-radius-xl); box-shadow: 0 32px 100px rgba(0,0,0,.32); }
.wf-calendar-days { display: grid; grid-template-columns: repeat(5, 1fr); gap: 9px; }
.wf-calendar-days span { display: grid; min-height: 92px; place-content: center; gap: 6px; text-align: center; background: var(--wf-paper); border: 1px solid var(--wf-line); border-radius: 15px; }
.wf-calendar-days small { color: var(--wf-muted); font-size: .58rem; font-weight: 850; letter-spacing: .08em; }
.wf-calendar-days strong { font-size: 1.1rem; }
.wf-calendar-days .is-active { color: #fff; background: var(--wf-accent); border-color: var(--wf-accent); transform: translateY(-7px); }
.wf-calendar-days .is-active small { color: rgba(255,255,255,.67); }
.wf-calendar-slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-top: 28px; }
.wf-calendar-slots button { min-height: 44px; color: var(--wf-ink); background: transparent; border: 1px solid var(--wf-line); border-radius: 999px; cursor: pointer; font-size: .72rem; font-weight: 800; transition: .2s ease; }
.wf-calendar-slots button:hover, .wf-calendar-slots button.is-selected { color: #fff; background: var(--wf-accent); border-color: var(--wf-accent); transform: translateY(-2px); }
.wf-calendar-slots button.is-popular:not(.is-selected) { color: var(--wf-accent-dark); background: var(--wf-soft); border-color: transparent; }
.wf-calendar-panel > p { display: flex; align-items: center; gap: 8px; margin: 24px 0 0; color: var(--wf-muted); font-size: .7rem; }

.wf-rapid-band { position: relative; overflow: hidden; padding: 64px 0; color: #fff; background: var(--wf-accent-dark); }
.wf-rapid-band::after { position: absolute; top: -160px; right: -80px; width: 480px; height: 480px; content: ""; border: 1px solid rgba(255,255,255,.14); border-radius: 50%; }
.wf-rapid-band > .wf-container { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 42px; }
.wf-rapid-band .wf-eyebrow { color: rgba(255,255,255,.62); }
.wf-rapid-band h2 { max-width: 760px; font-size: clamp(2.1rem, 4vw, 4rem); }
.wf-service-area { padding: 32px 0 90px; }
.wf-service-area > .wf-container { display: grid; grid-template-columns: auto 1fr 1fr; align-items: center; gap: 22px; padding: 28px 32px; background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 22px; box-shadow: var(--wf-shadow-soft); }
.wf-service-area > .wf-container > svg { width: 46px; height: 46px; padding: 11px; color: #fff; background: var(--wf-accent); border-radius: 15px; }
.wf-service-area div { display: grid; }
.wf-service-area small { color: var(--wf-muted); font-size: .62rem; font-weight: 850; letter-spacing: .1em; text-transform: uppercase; }
.wf-service-area p { margin: 0; color: var(--wf-muted); font-size: .82rem; }

.wf-showcase { background: var(--wf-paper); }
.wf-showcase-grid { display: grid; grid-template-columns: 1.15fr .85fr; grid-template-rows: repeat(2, minmax(240px, 1fr)); gap: 14px; }
.wf-project-card { position: relative; display: flex; min-height: 260px; flex-direction: column; justify-content: space-between; overflow: hidden; padding: 34px; color: #fff; background: var(--wf-dark); border-radius: var(--wf-radius-lg); box-shadow: var(--wf-shadow-soft); }
.wf-project-card::before { position: absolute; inset: 0; content: ""; background: radial-gradient(circle at 85% 10%, color-mix(in srgb, var(--wf-accent) 78%, #fff), transparent 35%), linear-gradient(140deg, transparent 30%, rgba(255,255,255,.07)); transition: transform .4s ease; }
.wf-project-card:hover::before { transform: scale(1.08) rotate(2deg); }
.wf-project-card > * { position: relative; z-index: 1; }
.wf-project-card > span { color: rgba(255,255,255,.48); font-size: .7rem; font-weight: 850; }
.wf-project-card small { color: rgba(255,255,255,.55); font-size: .62rem; font-weight: 850; letter-spacing: .13em; text-transform: uppercase; }
.wf-project-card h3 { margin-top: 10px; font-size: clamp(1.8rem, 3vw, 3.2rem); }
.wf-project-card p { max-width: 520px; margin: 14px 0 0; color: rgba(255,255,255,.66); }
.wf-project-1 { grid-row: span 2; }
.wf-project-2 { background: var(--wf-accent); }
.wf-project-3 { background: color-mix(in srgb, var(--wf-dark) 75%, var(--wf-accent)); }
.wf-project-4 { display: none; }
.wf-project-note { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 20px; margin-top: 18px; padding: 25px 28px; background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 20px; }
.wf-project-note > svg { width: 42px; height: 42px; padding: 10px; color: var(--wf-accent); background: var(--wf-soft); border-radius: 13px; }
.wf-project-note p { margin: 4px 0 0; color: var(--wf-muted); font-size: .8rem; }
.wf-project-note > a { display: inline-flex; align-items: center; gap: 8px; color: var(--wf-accent); font-size: .78rem; font-weight: 850; }

.wf-visit { background: var(--wf-paper); }
.wf-visit-grid { display: grid; grid-template-columns: 1.1fr .9fr; gap: 18px; }
.wf-visit-card, .wf-local-offer { min-height: 460px; padding: clamp(34px, 5vw, 60px); border-radius: var(--wf-radius-xl); }
.wf-visit-card { position: relative; overflow: hidden; color: #fff; background: var(--wf-dark); }
.wf-visit-card::after { position: absolute; right: -160px; bottom: -230px; width: 520px; height: 520px; content: ""; border: 1px solid rgba(255,255,255,.12); border-radius: 50%; box-shadow: 0 0 0 65px rgba(255,255,255,.025), 0 0 0 130px rgba(255,255,255,.018); }
.wf-visit-card > * { position: relative; z-index: 1; }
.wf-visit-icon { display: grid; width: 58px; height: 58px; place-items: center; margin-bottom: 55px; color: #fff; background: var(--wf-accent); border-radius: 18px; }
.wf-visit-card .wf-eyebrow { color: var(--wf-gold); }
.wf-visit-card h2 { max-width: 680px; font-size: clamp(2.5rem, 4.7vw, 4.7rem); }
.wf-visit-card > p:not(.wf-eyebrow) { max-width: 600px; margin: 24px 0 34px; color: rgba(255,255,255,.65); }
.wf-contact-pills { display: flex; flex-wrap: wrap; gap: 10px; }
.wf-contact-pills a { display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.12); border-radius: 999px; font-size: .72rem; font-weight: 750; }
.wf-local-offer { display: flex; flex-direction: column; background: var(--wf-surface); border: 1px solid var(--wf-line); box-shadow: var(--wf-shadow-soft); }
.wf-local-offer > div { display: grid; grid-template-columns: 42px 1fr; align-items: center; gap: 14px; padding: 22px 0; border-bottom: 1px solid var(--wf-line); }
.wf-local-offer > div span { display: grid; width: 38px; height: 38px; place-items: center; color: var(--wf-accent); background: var(--wf-soft); border-radius: 12px; font-size: .68rem; font-weight: 850; }
.wf-local-offer .wf-button { align-self: flex-start; margin-top: auto; }

.wf-about { background: var(--wf-surface); }
.wf-about-grid { display: grid; grid-template-columns: .85fr 1.15fr; align-items: center; gap: clamp(60px, 10vw, 140px); }
.wf-about-art { position: relative; min-height: 520px; }
.wf-about-monogram { position: absolute; inset: 30px 40px 30px 0; display: grid; place-items: center; color: color-mix(in srgb, var(--wf-accent) 72%, #fff); background: var(--wf-soft); border-radius: 48% 52% 38% 62% / 55% 37% 63% 45%; font: 600 clamp(10rem, 22vw, 18rem)/1 var(--wf-display); letter-spacing: -.1em; }
.wf-about-card { position: absolute; right: 0; bottom: 60px; display: flex; max-width: 300px; align-items: center; gap: 14px; padding: 20px 22px; background: var(--wf-surface); border: 1px solid var(--wf-line); border-radius: 18px; box-shadow: var(--wf-shadow); }
.wf-about-card > svg { width: 40px; height: 40px; padding: 9px; color: #fff; background: var(--wf-accent); border-radius: 13px; }
.wf-about-card span { display: grid; }
.wf-about-card small { color: var(--wf-muted); font-size: .62rem; font-weight: 800; letter-spacing: .09em; text-transform: uppercase; }
.wf-about-copy h2 { max-width: 760px; margin-bottom: 28px; font-size: clamp(2.7rem, 5vw, 5.2rem); }
.wf-about-copy > p:not(.wf-eyebrow) { color: var(--wf-muted); }
.wf-about-copy > p + p { margin-top: 18px; }
.wf-about-copy ul { display: grid; gap: 12px; margin: 32px 0 0; padding: 0; list-style: none; }
.wf-about-copy li { display: grid; grid-template-columns: 34px 1fr; align-items: start; gap: 12px; }
.wf-about-copy li > svg { width: 30px; height: 30px; padding: 7px; color: var(--wf-accent); background: var(--wf-soft); border-radius: 10px; }
.wf-about-copy li span { display: grid; }
.wf-about-copy li small { color: var(--wf-muted); }

.wf-faq-grid { display: grid; grid-template-columns: .7fr 1.3fr; align-items: start; gap: clamp(50px, 9vw, 130px); }
.wf-faq-grid > div:first-child h2 { font-size: clamp(2.7rem, 5vw, 5.1rem); }
.wf-faq-grid > div:first-child > p:not(.wf-eyebrow) { margin-top: 22px; color: var(--wf-muted); }
.wf-faq-list details { border-top: 1px solid var(--wf-line); }
.wf-faq-list details:last-child { border-bottom: 1px solid var(--wf-line); }
.wf-faq-list summary { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 24px 2px; cursor: pointer; font: 600 1.05rem/1.3 var(--wf-display); list-style: none; }
.wf-faq-list summary::-webkit-details-marker { display: none; }
.wf-faq-list summary span { display: grid; width: 30px; height: 30px; place-items: center; flex: 0 0 auto; color: var(--wf-accent); background: var(--wf-soft); border-radius: 50%; transition: transform .2s ease; }
.wf-faq-list details[open] summary span { transform: rotate(45deg); }
.wf-faq-list details p { max-width: 730px; margin: -4px 44px 26px 2px; color: var(--wf-muted); }

.wf-contact { position: relative; overflow: hidden; padding: 120px 0; color: #fff; background: var(--wf-dark); }
.wf-contact::before { position: absolute; left: -260px; bottom: -390px; width: 720px; height: 720px; content: ""; border: 1px solid rgba(255,255,255,.09); border-radius: 50%; box-shadow: 0 0 0 90px rgba(255,255,255,.018), 0 0 0 180px rgba(255,255,255,.012); }
.wf-contact-grid { position: relative; z-index: 1; display: grid; grid-template-columns: .85fr 1.15fr; align-items: center; gap: clamp(55px, 9vw, 120px); }
.wf-contact-copy .wf-eyebrow { color: var(--wf-gold); }
.wf-contact-copy h2 { max-width: 650px; font-size: clamp(2.8rem, 5.2vw, 5.4rem); }
.wf-contact-copy > p:not(.wf-eyebrow) { max-width: 560px; margin: 25px 0 38px; color: rgba(255,255,255,.64); }
.wf-contact-details { display: flex; flex-wrap: wrap; gap: 20px 34px; }
.wf-contact-details a, .wf-contact-details span { display: grid; }
.wf-contact-details small { color: color-mix(in srgb, var(--wf-accent-2) 65%, #fff); font-size: .6rem; font-weight: 850; letter-spacing: .12em; text-transform: uppercase; }
.wf-contact-details strong { overflow-wrap: anywhere; font: 500 1rem/1.35 var(--wf-display); }
.wf-form-card { padding: clamp(28px, 4.5vw, 48px); color: var(--wf-ink); background: var(--wf-surface); border-radius: var(--wf-radius-xl); box-shadow: 0 35px 100px rgba(0,0,0,.28); }
.wf-form-heading { display: flex; align-items: center; gap: 15px; margin-bottom: 30px; }
.wf-form-heading > span { display: grid; width: 50px; height: 50px; place-items: center; color: #fff; background: var(--wf-accent); border-radius: 16px; }
.wf-form-heading small { color: var(--wf-muted); font-size: .62rem; font-weight: 850; letter-spacing: .12em; text-transform: uppercase; }
.wf-form-heading h3 { margin-top: 4px; font-size: 1.6rem; }
.wf-form-card form { display: grid; gap: 17px; }
.wf-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.wf-form-card label { display: grid; gap: 7px; }
.wf-form-card label > span { color: var(--wf-ink-soft); font-size: .69rem; font-weight: 800; }
.wf-form-card input, .wf-form-card textarea { width: 100%; padding: 13px 14px; color: var(--wf-ink); background: var(--wf-paper); border: 1px solid var(--wf-line); border-radius: 12px; outline: 0; transition: border-color .2s ease, box-shadow .2s ease; }
.wf-form-card textarea { resize: vertical; }
.wf-form-card input:focus, .wf-form-card textarea:focus { border-color: var(--wf-accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--wf-accent) 11%, transparent); }
.wf-form-card .wf-consent { display: grid; grid-template-columns: 18px 1fr; align-items: start; gap: 9px; }
.wf-form-card .wf-consent input { width: 16px; height: 16px; margin-top: 2px; accent-color: var(--wf-accent); }
.wf-form-card .wf-consent span { color: var(--wf-muted); font-size: .65rem; font-weight: 500; }
.wf-form-card .wf-button { justify-self: start; border: 0; }
.wf-form-message { margin: 0; padding: 12px 14px; color: var(--wf-accent-dark); background: var(--wf-soft); border-radius: 11px; font-size: .72rem; }

.wf-footer { padding: 65px 0 26px; color: #fff; background: #080d17; }
.wf-footer .wf-brand-copy small { color: rgba(255,255,255,.46); }
.wf-footer-top { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: center; gap: 30px; padding-bottom: 50px; }
.wf-footer-top > p { margin: 0; color: rgba(255,255,255,.48); font-family: var(--wf-display); font-size: 1rem; font-style: italic; }
.wf-footer-top nav { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 20px; color: rgba(255,255,255,.72); font-size: .72rem; font-weight: 750; }
.wf-footer-bottom { display: flex; justify-content: space-between; gap: 20px; padding-top: 22px; color: rgba(255,255,255,.36); border-top: 1px solid rgba(255,255,255,.08); font-size: .65rem; }
.wf-mobile-call { position: fixed; z-index: 80; right: 16px; bottom: 16px; display: none; min-height: 48px; align-items: center; gap: 8px; padding: 11px 16px; color: #fff !important; background: var(--wf-accent); border-radius: 999px; box-shadow: 0 18px 45px color-mix(in srgb, var(--wf-accent) 38%, transparent); font-size: .75rem; font-weight: 850; }

.wf-js [data-reveal] { opacity: 0; transform: translateY(30px); transition: opacity .75s ease var(--wf-delay, 0ms), transform .75s cubic-bezier(.2,.72,.22,1) var(--wf-delay, 0ms); }
.wf-js [data-reveal].is-visible { opacity: 1; transform: translateY(0); }

@keyframes wf-scroll { 0%,100% { transform: translateY(0); opacity: .5; } 50% { transform: translateY(15px); opacity: 1; } }
@keyframes wf-spin { to { transform: rotate(360deg); } }
@keyframes wf-blob { 0%,100% { border-radius: 44% 56% 59% 41% / 38% 41% 59% 62%; transform: rotate(0); } 50% { border-radius: 57% 43% 42% 58% / 54% 62% 38% 46%; transform: rotate(3deg); } }
@keyframes wf-radar { to { transform: rotate(360deg); } }

@media (max-width: 1050px) {
  .wf-hero-grid { grid-template-columns: 1fr 1fr; gap: 36px; }
  .wf-hero-copy h1 { font-size: clamp(3.2rem, 7vw, 5.8rem); }
  .wf-services-grid { grid-template-columns: repeat(2, 1fr); }
  .wf-section-heading { gap: 40px; }
  .wf-about-grid, .wf-contact-grid { gap: 55px; }
}

@media (max-width: 860px) {
  .wf-container, .wf-header { width: min(calc(100% - 36px), var(--wf-container)); }
  .wf-section { padding: 92px 0; }
  .wf-menu-toggle { display: inline-flex; }
  .wf-nav { position: fixed; z-index: 105; inset: 0; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; gap: 26px; padding: 130px 24px 50px; color: var(--wf-ink); background: color-mix(in srgb, var(--wf-paper) 96%, transparent); opacity: 0; visibility: hidden; transform: translateY(-18px); transition: opacity .28s ease, visibility .28s ease, transform .28s ease; backdrop-filter: blur(20px); }
  .wf-nav.is-open { opacity: 1; visibility: visible; transform: translateY(0); }
  .wf-nav > a:not(.wf-nav-cta) { font: 600 1.8rem/1.2 var(--wf-display); }
  .wf-nav-cta { margin-top: 12px; }
  .wf-menu-open { overflow: hidden; }
  .wf-hero { min-height: auto; padding-top: 55px; }
  .wf-hero-grid { grid-template-columns: 1fr; }
  .wf-hero-copy { text-align: center; }
  .wf-hero-copy .wf-eyebrow, .wf-actions, .wf-trust-list { justify-content: center; }
  .wf-hero-lead { margin-inline: auto; }
  .wf-visual { width: min(600px, 100%); margin-inline: auto; }
  .wf-section-heading, .wf-booking-shell, .wf-about-grid, .wf-faq-grid, .wf-contact-grid, .wf-visit-grid { grid-template-columns: 1fr; }
  .wf-process-grid { grid-template-columns: 1fr; }
  .wf-process-grid article { min-height: auto; }
  .wf-process-grid article > span { margin-bottom: 35px; }
  .wf-booking-copy { text-align: center; }
  .wf-booking-copy .wf-eyebrow { justify-content: center; }
  .wf-booking-copy > p:not(.wf-eyebrow) { margin-inline: auto; }
  .wf-showcase-grid { grid-template-columns: 1fr; grid-template-rows: none; }
  .wf-project-1 { grid-row: auto; }
  .wf-project-4 { display: flex; }
  .wf-about-art { width: min(600px, 100%); margin-inline: auto; }
  .wf-contact-copy { text-align: center; }
  .wf-contact-copy .wf-eyebrow, .wf-contact-details { justify-content: center; }
  .wf-contact-copy > p:not(.wf-eyebrow), .wf-contact-copy h2 { margin-inline: auto; }
  .wf-footer-top { grid-template-columns: 1fr; text-align: center; }
  .wf-footer-top .wf-brand { justify-self: center; }
  .wf-footer-top nav { justify-content: center; }
  .wf-rapid-band > .wf-container { align-items: flex-start; flex-direction: column; }
  .wf-service-area > .wf-container { grid-template-columns: auto 1fr; }
  .wf-service-area p { grid-column: 1 / -1; }
}

@media (max-width: 620px) {
  .wf-container, .wf-header { width: min(calc(100% - 28px), var(--wf-container)); }
  .wf-demo-notice { align-items: flex-start; flex-direction: column; gap: 1px; text-align: left; }
  .wf-header { min-height: 74px; }
  .wf-brand-copy strong { max-width: 180px; }
  .wf-hero { padding-top: 38px; padding-bottom: 90px; }
  .wf-hero-copy h1 { font-size: clamp(3rem, 15vw, 4.7rem); }
  .wf-actions { flex-direction: column; }
  .wf-actions .wf-button { width: 100%; }
  .wf-trust-list { display: grid; justify-items: start; max-width: 330px; margin-inline: auto; }
  .wf-scroll-cue { display: none; }
  .wf-visual { min-height: 455px; transform: scale(.88) translate(var(--wf-pointer-x, 0), var(--wf-pointer-y, 0)); transform-origin: top center; margin-bottom: -35px; }
  .wf-float-main { width: 78%; padding: 24px; }
  .wf-float-a { right: -6px; }
  .wf-float-b { right: -5px; bottom: 28px; }
  .wf-radar { top: 25px; }
  .wf-rapid-card { top: 120px; }
  .wf-visual-showcase { min-height: 440px; }
  .wf-showcase-stamp { right: -8px; bottom: 25px; }
  .wf-section-heading { margin-bottom: 42px; }
  .wf-section-heading h2, .wf-about-copy h2, .wf-faq-grid > div:first-child h2, .wf-contact-copy h2 { font-size: clamp(2.45rem, 12vw, 3.8rem); }
  .wf-services-grid { grid-template-columns: 1fr; }
  .wf-service-card { min-height: 320px; }
  .wf-calendar-days { gap: 5px; }
  .wf-calendar-days span { min-height: 78px; }
  .wf-calendar-slots { grid-template-columns: repeat(2, 1fr); }
  .wf-booking-selection { min-width: 0; width: 100%; }
  .wf-project-note { grid-template-columns: auto 1fr; }
  .wf-project-note > a { grid-column: 1 / -1; }
  .wf-visit-card, .wf-local-offer { min-height: auto; padding: 32px 26px; }
  .wf-visit-icon { margin-bottom: 35px; }
  .wf-about-art { min-height: 400px; }
  .wf-about-monogram { inset: 15px 28px 20px 0; font-size: 11rem; }
  .wf-about-card { right: 0; bottom: 30px; max-width: 260px; }
  .wf-form-row { grid-template-columns: 1fr; }
  .wf-contact { padding: 92px 0; }
  .wf-form-card { padding: 26px 20px; border-radius: 23px; }
  .wf-footer-bottom { align-items: flex-start; flex-direction: column; }
  .wf-mobile-call { display: inline-flex; }
}

@media (prefers-reduced-motion: reduce) {
  .wf-site *, .wf-site *::before, .wf-site *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  .wf-js [data-reveal] { opacity: 1; transform: none; }
}

/* Static production fallback contact ------------------------------------- */
.wf-direct-card > p { margin: 0 0 24px; color: var(--wf-muted); }
.wf-direct-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.wf-direct-actions .wf-button-light { border: 1px solid var(--wf-line); }

/* Premium polish v3 ------------------------------------------------------ */
.wf-site {
  --wf-header-shadow: 0 18px 55px rgba(15, 28, 52, .10);
  --wf-header-shadow-scrolled: 0 22px 70px rgba(15, 28, 52, .16);
  --wf-ease-premium: cubic-bezier(.2, .78, .2, 1);
}

/* Premium floating header */
.wf-header {
  position: sticky;
  top: 12px;
  z-index: 160;
  min-height: 72px;
  margin-top: 12px;
  padding: 9px 10px 9px 12px;
  background: var(--wf-surface);
  background: color-mix(in srgb, var(--wf-surface) 94%, transparent);
  border: 1px solid color-mix(in srgb, var(--wf-line) 88%, transparent);
  border-radius: 22px;
  box-shadow: var(--wf-header-shadow);
  backdrop-filter: blur(22px) saturate(145%);
  -webkit-backdrop-filter: blur(22px) saturate(145%);
  isolation: isolate;
  transition: min-height .3s var(--wf-ease-premium), box-shadow .3s ease, background .3s ease, border-color .3s ease;
}
.wf-header::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  content: "";
  border-radius: inherit;
  background: linear-gradient(105deg, color-mix(in srgb, var(--wf-accent) 10%, transparent), transparent 34%, color-mix(in srgb, var(--wf-accent-2) 8%, transparent));
  pointer-events: none;
}
.wf-js .wf-header[data-reveal],
.wf-js .wf-header[data-reveal].is-visible { transform: none; }
.wf-header.is-scrolled {
  min-height: 66px;
  background: var(--wf-surface);
  border-color: color-mix(in srgb, var(--wf-accent) 16%, var(--wf-line));
  box-shadow: var(--wf-header-shadow-scrolled);
}
.wf-brand-mark {
  position: relative;
  overflow: hidden;
}
.wf-brand-mark::after {
  position: absolute;
  inset: -55% auto -55% -70%;
  width: 48%;
  content: "";
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.48), transparent);
  transform: rotate(18deg);
  animation: wf-brand-sheen 6.8s ease-in-out infinite;
}
.wf-nav { display: block; }
.wf-nav-links { display: flex; align-items: center; gap: 25px; }
.wf-nav-links > a:not(.wf-nav-cta) {
  position: relative;
  padding: 8px 0;
  color: var(--wf-muted);
  transition: color .22s ease, transform .22s ease;
}
.wf-nav-links > a:not(.wf-nav-cta)::after {
  position: absolute;
  right: 100%;
  bottom: 2px;
  left: 0;
  height: 2px;
  content: "";
  background: linear-gradient(90deg, var(--wf-accent), var(--wf-accent-2));
  border-radius: 999px;
  transition: right .28s var(--wf-ease-premium);
}
.wf-nav-links > a:not(.wf-nav-cta):hover { color: var(--wf-ink); transform: translateY(-1px); }
.wf-nav-links > a:not(.wf-nav-cta):hover::after { right: 0; }
.wf-nav-cta {
  position: relative;
  overflow: hidden;
  padding-inline: 18px;
  background: linear-gradient(135deg, var(--wf-dark), color-mix(in srgb, var(--wf-dark) 75%, var(--wf-accent)));
  box-shadow: 0 12px 28px rgba(10, 18, 33, .16);
}
.wf-nav-cta::before,
.wf-button-primary::before {
  position: absolute;
  inset: -40% auto -40% -70%;
  width: 42%;
  content: "";
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent);
  transform: rotate(16deg);
  transition: left .55s var(--wf-ease-premium);
}
.wf-nav-cta:hover::before,
.wf-button-primary:hover::before { left: 130%; }
.wf-nav-mobile-brand,
.wf-nav-mobile-note { display: none; }

/* Real hamburger icon with an accessible animated close state */
.wf-menu-toggle {
  position: relative;
  z-index: 180;
  min-width: 104px;
  min-height: 46px;
  justify-content: center;
  padding: 10px 14px;
  color: #fff;
  background: var(--wf-dark);
  border-color: transparent;
  box-shadow: 0 13px 30px rgba(8, 14, 27, .18);
}
.wf-menu-label { line-height: 1; }
.wf-menu-icon { position: relative; display: block; width: 22px; height: 16px; flex: 0 0 auto; }
.wf-menu-icon i {
  position: absolute;
  left: 0;
  display: block;
  width: 22px;
  height: 2px;
  background: currentColor;
  border-radius: 999px;
  transform-origin: center;
  transition: top .25s ease, transform .32s var(--wf-ease-premium), opacity .2s ease, width .25s ease;
}
.wf-menu-icon i:nth-child(1) { top: 1px; }
.wf-menu-icon i:nth-child(2) { top: 7px; width: 16px; }
.wf-menu-icon i:nth-child(3) { top: 13px; }
.wf-menu-toggle[aria-expanded="true"] .wf-menu-icon i:nth-child(1) { top: 7px; transform: rotate(45deg); }
.wf-menu-toggle[aria-expanded="true"] .wf-menu-icon i:nth-child(2) { opacity: 0; width: 0; }
.wf-menu-toggle[aria-expanded="true"] .wf-menu-icon i:nth-child(3) { top: 7px; transform: rotate(-45deg); }

/* Stronger hero motion without sacrificing reduced-motion support */
.wf-button-primary { position: relative; overflow: hidden; isolation: isolate; }
.wf-float-a { animation: wf-float-a 5.8s ease-in-out infinite; }
.wf-float-b { animation: wf-float-b 6.7s ease-in-out infinite; }
.wf-appointment-card { animation: wf-float-main 7s ease-in-out infinite; }
.wf-local-card { animation: wf-float-main 7.6s ease-in-out infinite reverse; }
.wf-rapid-card { animation: wf-float-main 6.6s ease-in-out infinite; }

/* Balanced service mosaic: 1, 2, 3, 4, 5 or 6 cards never leave an awkward orphan. */
.wf-services {
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(circle at 8% 8%, color-mix(in srgb, var(--wf-accent) 9%, transparent), transparent 28%),
    radial-gradient(circle at 92% 88%, color-mix(in srgb, var(--wf-accent-2) 8%, transparent), transparent 30%),
    color-mix(in srgb, var(--wf-surface) 75%, var(--wf-paper));
}
.wf-services::before {
  position: absolute;
  z-index: -1;
  top: 72px;
  right: -150px;
  width: 390px;
  height: 390px;
  content: "";
  border: 1px solid color-mix(in srgb, var(--wf-accent) 12%, transparent);
  border-radius: 50%;
  box-shadow: 0 0 0 54px color-mix(in srgb, var(--wf-accent) 2.5%, transparent), 0 0 0 108px color-mix(in srgb, var(--wf-accent) 1.8%, transparent);
  pointer-events: none;
}
.wf-services-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 18px;
}
.wf-services-grid > .wf-service-card { grid-column: span 2; }
.wf-services-grid[data-count="1"] > .wf-service-card { grid-column: 1 / -1; min-height: 320px; }
.wf-services-grid[data-count="2"] > .wf-service-card { grid-column: span 3; }
.wf-services-grid[data-count="3"] > .wf-service-card { grid-column: span 2; }
.wf-services-grid[data-count="4"] > .wf-service-card { grid-column: span 3; }
.wf-services-grid[data-count="5"] > .wf-service-card:nth-child(-n+3) { grid-column: span 2; }
.wf-services-grid[data-count="5"] > .wf-service-card:nth-child(n+4) { grid-column: span 3; }
.wf-services-grid[data-count="6"] > .wf-service-card { grid-column: span 2; }
.wf-service-card {
  --wf-card-x: 72%;
  --wf-card-y: 18%;
  --wf-card-rx: 0deg;
  --wf-card-ry: 0deg;
  min-height: 382px;
  padding: 34px;
  overflow: hidden;
  isolation: isolate;
  border-color: color-mix(in srgb, var(--wf-line) 88%, transparent);
  border-radius: 29px;
  background:
    linear-gradient(155deg, color-mix(in srgb, var(--wf-surface) 97%, transparent), var(--wf-surface));
  box-shadow: 0 20px 55px rgba(15, 28, 52, .075);
  transform: perspective(1000px) translateY(0) rotateX(var(--wf-card-rx)) rotateY(var(--wf-card-ry));
  transform-style: preserve-3d;
  transition: transform .38s var(--wf-ease-premium), box-shadow .38s ease, border-color .3s ease, background .3s ease;
}
.wf-service-card::before {
  position: absolute;
  z-index: -2;
  inset: -1px;
  content: "";
  background: radial-gradient(circle at var(--wf-card-x) var(--wf-card-y), color-mix(in srgb, var(--wf-accent) 17%, transparent), transparent 34%);
  opacity: .48;
  transition: opacity .35s ease, transform .5s var(--wf-ease-premium);
}
.wf-service-card::after {
  position: absolute;
  z-index: 3;
  top: 0;
  right: 30px;
  left: 30px;
  height: 3px;
  content: "";
  background: linear-gradient(90deg, transparent, var(--wf-accent), var(--wf-accent-2), transparent);
  border-radius: 999px;
  opacity: .62;
  transform: scaleX(.24);
  transform-origin: left;
  transition: transform .45s var(--wf-ease-premium), opacity .3s ease;
}
.wf-service-card > * { position: relative; z-index: 2; }
.wf-service-card:hover {
  z-index: 4;
  border-color: color-mix(in srgb, var(--wf-accent) 32%, var(--wf-line));
  box-shadow: 0 32px 90px rgba(15, 28, 52, .16), 0 0 0 1px color-mix(in srgb, var(--wf-accent) 8%, transparent);
  transform: perspective(1000px) translateY(-10px) rotateX(var(--wf-card-rx)) rotateY(var(--wf-card-ry));
}
.wf-service-card:hover::before { opacity: .9; transform: scale(1.08); }
.wf-service-card:hover::after { opacity: 1; transform: scaleX(1); }
.wf-service-card.is-featured {
  background:
    radial-gradient(circle at 86% 12%, color-mix(in srgb, var(--wf-accent) 55%, transparent), transparent 33%),
    linear-gradient(145deg, color-mix(in srgb, var(--wf-dark) 92%, var(--wf-accent)), var(--wf-dark));
}
.wf-service-card.is-featured::before {
  background: radial-gradient(circle at var(--wf-card-x) var(--wf-card-y), color-mix(in srgb, var(--wf-accent-2) 35%, transparent), transparent 42%);
}
.wf-service-no {
  position: absolute;
  top: 27px;
  right: 28px;
  display: inline-flex;
  min-width: 40px;
  min-height: 28px;
  align-items: center;
  justify-content: center;
  padding: 5px 9px;
  background: color-mix(in srgb, var(--wf-paper) 78%, transparent);
  border: 1px solid color-mix(in srgb, var(--wf-line) 80%, transparent);
  border-radius: 999px;
  font-size: .62rem;
}
.wf-service-card.is-featured .wf-service-no {
  color: rgba(255,255,255,.68);
  background: rgba(255,255,255,.09);
  border-color: rgba(255,255,255,.11);
}
.wf-service-icon {
  width: 64px;
  height: 64px;
  margin: 42px 0 32px;
  border: 1px solid color-mix(in srgb, var(--wf-accent) 14%, transparent);
  border-radius: 21px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.66), 0 14px 34px color-mix(in srgb, var(--wf-accent) 12%, transparent);
  transition: transform .38s var(--wf-ease-premium), border-radius .38s ease, background .3s ease;
}
.wf-service-card:hover .wf-service-icon { transform: translateY(-4px) rotate(-4deg) scale(1.05); border-radius: 18px 25px 18px 25px; }
.wf-service-icon svg { width: 29px; height: 29px; }
.wf-service-card h3 { max-width: 88%; font-size: clamp(1.45rem, 2vw, 1.72rem); }
.wf-service-card p { font-size: .89rem; line-height: 1.68; }
.wf-service-card > a { gap: 10px; font-size: .77rem; }
.wf-service-card > a svg { transition: transform .3s var(--wf-ease-premium); }
.wf-service-card > a:hover svg { transform: translate(5px, -2px); }

/* More dimensional supporting sections */
.wf-process-grid article,
.wf-local-offer,
.wf-form-card,
.wf-calendar-panel {
  border: 1px solid color-mix(in srgb, var(--wf-line) 84%, transparent);
  box-shadow: 0 22px 65px rgba(15, 28, 52, .08);
}
.wf-process-grid article { position: relative; overflow: hidden; transition: transform .32s var(--wf-ease-premium), box-shadow .32s ease, border-color .32s ease; }
.wf-process-grid article::after {
  position: absolute;
  right: -55px;
  bottom: -70px;
  width: 160px;
  height: 160px;
  content: "";
  background: var(--wf-soft);
  border-radius: 50%;
  opacity: .7;
  transition: transform .5s var(--wf-ease-premium);
}
.wf-process-grid article > * { position: relative; z-index: 1; }
.wf-process-grid article:hover { border-color: color-mix(in srgb, var(--wf-accent) 28%, var(--wf-line)); box-shadow: 0 28px 75px rgba(15, 28, 52, .13); transform: translateY(-7px); }
.wf-process-grid article:hover::after { transform: scale(1.35); }
.wf-section-heading::after {
  display: block;
  width: 100%;
  height: 1px;
  grid-column: 1 / -1;
  margin-top: 10px;
  content: "";
  background: linear-gradient(90deg, color-mix(in srgb, var(--wf-accent) 36%, transparent), var(--wf-line) 42%, transparent);
}

@keyframes wf-brand-sheen {
  0%, 68% { left: -70%; opacity: 0; }
  76% { opacity: 1; }
  90%, 100% { left: 145%; opacity: 0; }
}
@keyframes wf-float-a { 0%,100% { transform: rotate(3deg) translateY(0); } 50% { transform: rotate(1deg) translateY(-10px); } }
@keyframes wf-float-b { 0%,100% { transform: rotate(-3deg) translateY(0); } 50% { transform: rotate(-1deg) translateY(9px); } }
@keyframes wf-float-main { 0%,100% { translate: 0 0; } 50% { translate: 0 -8px; } }

@media (max-width: 1050px) {
  .wf-services-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .wf-services-grid > .wf-service-card,
  .wf-services-grid[data-count] > .wf-service-card { grid-column: span 1; }
  .wf-services-grid[data-count="1"] > .wf-service-card,
  .wf-services-grid[data-count="3"] > .wf-service-card:last-child,
  .wf-services-grid[data-count="5"] > .wf-service-card:last-child { grid-column: 1 / -1; }
}

@media (max-width: 860px) {
  .wf-header {
    top: 10px;
    z-index: 170;
    min-height: 68px;
    padding: 8px 9px 8px 11px;
    background: var(--wf-surface);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    border-radius: 20px;
    box-shadow: 0 16px 46px rgba(15, 28, 52, .13);
  }
  .wf-menu-toggle { display: inline-flex; }
  .wf-nav {
    position: fixed;
    z-index: 150;
    inset: 0;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    padding: 102px 20px 28px;
    overflow-y: auto;
    overscroll-behavior: contain;
    color: var(--wf-ink);
    background: var(--wf-paper);
    background:
      radial-gradient(circle at 92% 7%, color-mix(in srgb, var(--wf-accent) 18%, transparent), transparent 27%),
      radial-gradient(circle at 5% 94%, color-mix(in srgb, var(--wf-accent-2) 12%, transparent), transparent 31%),
      var(--wf-paper);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transform: translateX(100%);
    transition: opacity .3s ease, visibility .3s ease, transform .42s var(--wf-ease-premium);
    backdrop-filter: none;
  }
  .wf-nav::before {
    position: fixed;
    z-index: -1;
    inset: 0;
    content: "";
    background: linear-gradient(180deg, color-mix(in srgb, var(--wf-surface) 72%, transparent), transparent 32%);
    pointer-events: none;
  }
  .wf-nav.is-open { opacity: 1; visibility: visible; pointer-events: auto; transform: translateX(0); }
  .wf-nav-mobile-brand {
    position: relative;
    z-index: 1;
    display: flex;
    width: min(100%, 520px);
    align-items: center;
    gap: 14px;
    margin: 8px auto 20px;
    padding: 17px;
    background: var(--wf-surface);
    border: 1px solid var(--wf-line);
    border-radius: 22px;
    box-shadow: 0 18px 55px rgba(15, 28, 52, .10);
  }
  .wf-nav-mobile-brand .wf-brand-mark { width: 48px; height: 48px; }
  .wf-nav-mobile-brand > span:last-child { display: grid; min-width: 0; }
  .wf-nav-mobile-brand strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .wf-nav-mobile-brand small { color: var(--wf-muted); font-size: .62rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
  .wf-nav-links {
    position: relative;
    z-index: 1;
    display: flex;
    width: min(100%, 520px);
    align-items: stretch;
    flex-direction: column;
    gap: 0;
    margin: 0 auto;
    padding: 8px 20px 20px;
    background: var(--wf-surface);
    border: 1px solid var(--wf-line);
    border-radius: 26px;
    box-shadow: 0 24px 75px rgba(15, 28, 52, .12);
  }
  .wf-nav-links > a:not(.wf-nav-cta) {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding: 19px 3px;
    color: var(--wf-ink);
    border-bottom: 1px solid var(--wf-line);
    font: 600 clamp(1.35rem, 6vw, 1.8rem)/1.15 var(--wf-display);
    letter-spacing: -.035em;
  }
  .wf-nav-links > a:not(.wf-nav-cta)::after {
    position: static;
    width: 31px;
    height: 31px;
    display: grid;
    place-items: center;
    flex: 0 0 auto;
    content: "↗";
    color: var(--wf-accent);
    background: var(--wf-soft);
    border-radius: 50%;
    transform: none;
  }
  .wf-nav-links > a:not(.wf-nav-cta):hover { transform: none; }
  .wf-nav-cta {
    width: 100%;
    min-height: 55px;
    justify-content: center;
    margin-top: 18px;
    font-size: .83rem;
  }
  .wf-nav-mobile-note {
    position: relative;
    z-index: 1;
    display: block;
    width: min(100%, 520px);
    margin: 18px auto 0;
    padding-inline: 7px;
    color: var(--wf-muted);
    font-size: .72rem;
    text-align: center;
  }
  body.wf-menu-open { overflow: hidden; overscroll-behavior: none; touch-action: none; }
  body.wf-menu-open .wf-site { overflow: visible; }
  body.wf-menu-open .wf-mobile-call { opacity: 0; pointer-events: none; }
  .wf-services-grid { gap: 15px; }
  .wf-service-card { min-height: 350px; }
}

@media (max-width: 620px) {
  .wf-header { width: calc(100% - 20px); top: 8px; border-radius: 18px; }
  .wf-brand-copy strong { max-width: min(44vw, 170px); }
  .wf-menu-toggle { min-width: 50px; width: 50px; padding-inline: 0; }
  .wf-menu-label { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
  .wf-nav { padding: 92px 12px 22px; }
  .wf-nav-mobile-brand { margin-top: 4px; padding: 14px; border-radius: 19px; }
  .wf-nav-links { padding: 6px 16px 16px; border-radius: 22px; }
  .wf-nav-links > a:not(.wf-nav-cta) { padding-block: 17px; }
  .wf-services-grid,
  .wf-services-grid[data-count] { grid-template-columns: 1fr; }
  .wf-services-grid > .wf-service-card,
  .wf-services-grid[data-count] > .wf-service-card,
  .wf-services-grid[data-count="1"] > .wf-service-card,
  .wf-services-grid[data-count="3"] > .wf-service-card:last-child,
  .wf-services-grid[data-count="5"] > .wf-service-card:last-child { grid-column: 1; }
  .wf-service-card { min-height: 330px; padding: 29px 26px; border-radius: 25px; }
  .wf-service-icon { width: 58px; height: 58px; margin: 40px 0 27px; border-radius: 19px; }
  .wf-service-no { top: 24px; right: 24px; }
  .wf-section-heading::after { margin-top: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .wf-brand-mark::after,
  .wf-float-a,
  .wf-float-b,
  .wf-appointment-card,
  .wf-local-card,
  .wf-rapid-card { animation: none !important; }
  .wf-service-card,
  .wf-service-card:hover { transform: none !important; }
}`;

export const demoSiteJavaScript = String.raw`(() => {
  'use strict';

  const root = document.querySelector('[data-wf-site]');
  if (!root) return;

  root.classList.add('wf-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const revealItems = Array.from(root.querySelectorAll('[data-reveal]'));
  if (reduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach((item) => observer.observe(item));
  }

  const header = root.querySelector('[data-header]');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const toggle = root.querySelector('[data-menu-toggle]');
  const nav = root.querySelector('[data-menu]');
  const menuLabel = toggle?.querySelector('.wf-menu-label');
  let focusBeforeMenu = null;

  const focusableItems = () => Array.from(nav?.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') || []);
  const closeMenu = (restoreFocus = false) => {
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Odpri glavni meni');
    if (menuLabel) menuLabel.textContent = 'Meni';
    nav?.classList.remove('is-open');
    document.body.classList.remove('wf-menu-open');
    if (restoreFocus && focusBeforeMenu instanceof HTMLElement) focusBeforeMenu.focus();
  };
  const openMenu = () => {
    focusBeforeMenu = document.activeElement instanceof HTMLElement ? document.activeElement : toggle;
    toggle?.setAttribute('aria-expanded', 'true');
    toggle?.setAttribute('aria-label', 'Zapri glavni meni');
    if (menuLabel) menuLabel.textContent = 'Zapri';
    nav?.classList.add('is-open');
    document.body.classList.add('wf-menu-open');
    window.setTimeout(() => focusableItems()[0]?.focus(), 90);
  };

  toggle?.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
    else openMenu();
  });
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (toggle?.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusableItems();
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) closeMenu(false);
  }, { passive: true });

  const visual = root.querySelector('[data-parallax]');
  if (visual && !reduced && finePointer) {
    visual.addEventListener('pointermove', (event) => {
      const bounds = visual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      visual.style.setProperty('--wf-pointer-x', String(x * 12) + 'px');
      visual.style.setProperty('--wf-pointer-y', String(y * 12) + 'px');
    });
    visual.addEventListener('pointerleave', () => {
      visual.style.removeProperty('--wf-pointer-x');
      visual.style.removeProperty('--wf-pointer-y');
    });
  }

  if (!reduced && finePointer) {
    root.querySelectorAll('[data-service-card]').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const bounds = card.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
        const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
        card.style.setProperty('--wf-card-x', String(x * 100) + '%');
        card.style.setProperty('--wf-card-y', String(y * 100) + '%');
        card.style.setProperty('--wf-card-rx', String((0.5 - y) * 3.2) + 'deg');
        card.style.setProperty('--wf-card-ry', String((x - 0.5) * 3.2) + 'deg');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--wf-card-rx', '0deg');
        card.style.setProperty('--wf-card-ry', '0deg');
      });
    });
  }

  const slots = Array.from(root.querySelectorAll('[data-booking-slot]'));
  const output = root.querySelector('[data-booking-selection]');
  slots.forEach((button) => button.addEventListener('click', () => {
    slots.forEach((item) => {
      item.classList.toggle('is-selected', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    if (output) output.textContent = button.dataset.bookingSlot || 'Izbrani termin';
  }));

  root.querySelector('[data-demo-form]')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = root.querySelector('[data-demo-form-message]');
    if (message) {
      message.hidden = false;
      message.focus();
    }
  });

  root.querySelectorAll('[data-current-year]').forEach((item) => {
    item.textContent = String(new Date().getFullYear());
  });
})();`;
