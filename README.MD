# 365 Interactive Growth Concepts

Two mobile-first campaign concepts built for the Growth Product Builder home assignment:

- **Crowd Call** — a match prediction that turns one pick into a crowd verdict.
- **Diamond Drop** — a one-spin slot experience with staggered reels and an instant reward reveal.

The project uses HTML, modern CSS and Vanilla JavaScript only. There are no frameworks, external animation libraries, package dependencies or external fonts.

## Live Demo

Add the production URL here before submission.

## Routes and A/B Variants

```text
/sports/
/sports/?variant=A
/sports/?variant=B

/casino/
/casino/?variant=A
/casino/?variant=B
```

Variant A is the default when the parameter is missing or invalid.

---

## Concepts

### Crowd Call

The user predicts one match outcome: Real Madrid, Draw or Manchester City.

The first selection locks the controls and starts a short “Reading the crowd” sequence. A result modal then compares the prediction with the audience percentages and labels it either **With the crowd** or **Against the crowd** before presenting one CTA.

### Diamond Drop

The user receives one free spin on a three-reel slot machine.

The Spin control locks immediately, Credits and Bet move into their active states, and the three reels stop at staggered intervals. The final combination maps to a reward in `config.json`. The result modal repeats the winning symbols, displays the reward and presents one CTA.

The interaction can run only once per page load.

---

## Strategy & Competitors

I reviewed Sportsbook prediction products, free-to-play sports games and Casino reward mechanics. The main references were:

### Sports

- [DraftKings Free-to-Play Pools](https://support.draftkings.com/dk/en-us/what-is-a-free-to-play-pool?id=kb_article_view&sysparm_article=KB0010555)
- [FanDuel Predicts](https://www.fanduel.com/predicts)
- [BetMGM Penalty Kick Shootout](https://sports.betmgm.com/en/blog/betmgms-free-to-play-penalty-kick-shootout-win-daily-prizes-bm03/)
- [365Scores](https://www.365scores.com/)

### Casino

- [888casino Daily Wish](https://www.888casino.com/promotions/dailywishgame-ie/)
- [FanDuel Reward Machine](https://www.fanduel.com/research/theduel/fanduel-casino-promo-reward-machine-01gf1mennx1s/)
- [Ladbrokes Instant Spins](https://sports.ladbrokes.com/promotions/details/100)
- [Coral Rewards Grabber](https://www.coral.co.uk/en/sports/promotions/details/rewardsgrabber)

The clearest pattern was:

```text
Clear hook
→ One understandable action
→ Short anticipation
→ Visual result
→ One CTA
```

Crowd Call keeps the familiar match-prediction format but gives the choice a stronger ending. Instead of placing percentages directly below the buttons, it uses a short reveal and a focused verdict modal.

Diamond Drop uses a familiar slot-machine action so the user immediately knows what to do. The staggered reels, changing readouts and final reward modal create a complete interaction without adding progression rules, multiple rounds or a heavy game engine.

Detailed notes are available in [`docs/research-notes.md`](docs/research-notes.md).

---

## Technical Approach

### Dynamic Content

Campaign content is loaded from [`config.json`](config.json), including:

- A/B headlines.
- Teams, badges and match details.
- Prediction percentages and verdict copy.
- Casino symbols, outcomes and reward mappings.
- CTA labels and destinations.

The HTML provides the structure. JavaScript controls state and behavior. CSS handles layout and animation.

### Loading Gate

Both experiences load `config.json` and start a 1.5-second timer at the same time. The page becomes interactive only after both have completed.

If the configuration fails to load, the interaction stays disabled and a retry state is shown.

### Interaction Protection

The Sports selection and Casino Spin are locked on the first valid action. State checks prevent:

- Double-clicks.
- Repeated animation sequences.
- Multiple result modals.
- A second reward in the same page load.
- Input while the page is loading or revealing a result.

### A/B Headline Test

The `variant` URL parameter changes only the headline. Keeping the rest of the experience identical leaves one clear test variable.

### Accessibility

- Semantic landmarks and real buttons.
- Keyboard-accessible controls.
- Visible focus styles.
- Accessible status messages.
- Dialog focus management and focus restoration.
- Reduced-motion support.
- Readable contrast and no horizontal overflow.

### Measurement

Key actions are pushed into `window.dataLayer`, including variant assignment, experience load, prediction selection, slot spin, result reveal and CTA click. The current layer is local and can be connected to GTM, Segment or another analytics transport later.

### Performance

- No third-party runtime code.
- Local system fonts.
- Compressed WebP assets.
- A single 58KB sprite sheet for all Casino reel symbols.
- Image dimensions defined in the HTML.
- Animation based mainly on `transform` and `opacity`.
- Deferred JavaScript.

---

## Lighthouse QA

Local Lighthouse audits were run on 24 July 2026 after the final responsive pass.

| Page | Mode | Performance | Accessibility | Best Practices | SEO |
| --- | --- | ---: | ---: | ---: | ---: |
| Entry | Mobile | 96 | 100 | 100 | 100 |
| Entry | Desktop | 100 | 100 | 100 | 100 |
| Sports | Mobile | 96 | 100 | 100 | 100 |
| Sports | Desktop | 100 | 100 | 100 | 100 |
| Casino | Mobile | 100 | 100 | 100 | 100 |
| Casino | Desktop | 100 | 100 | 100 | 100 |

The deployed URL should be audited again before submission because hosting headers, caching and compression can affect the final result.

---

## Project Structure

```text
365-ASSIGNMENT/
├── assets/
│   ├── css/
│   │   ├── casino.css
│   │   ├── core.css
│   │   └── sports.css
│   ├── images/
│   │   ├── casino.webp
│   │   ├── matchday.webp
│   │   ├── slot-machine-cabinet.webp
│   │   ├── slot-symbols.webp
│   │   └── team badges
│   └── js/
│       ├── analytics.js
│       ├── casino.js
│       ├── main.js
│       └── sports.js
├── casino/
│   └── index.html
├── docs/
│   ├── concept-requirements.md
│   └── research-notes.md
├── sports/
│   └── index.html
├── config.json
├── index.html
└── README.MD
```

## Running Locally

The project fetches `config.json`, so it should be served rather than opened directly from the filesystem.

```bash
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173/
```

---

## Next Steps

With an additional week, I would:

### Product

- Connect Crowd Call to live match and audience data.
- Add eligibility, expired-offer and already-participated states.
- Test the direct and curiosity-led headlines with real traffic.
- Test reward framing and CTA copy.
- Run short mobile usability sessions.
- Add responsible-gaming and regional campaign content where required.

### Technical

- Add schema validation for `config.json`.
- Connect the analytics layer to a real endpoint.
- Add anonymous experiment assignment and reporting.
- Add automated interaction, accessibility and visual-regression tests.
- Add asset fingerprinting and production cache policies.
- Test on slower mobile networks and low-end devices.

The current implementation stays intentionally focused: two short interactions, one result per concept and one clear next step.

---

## Disclaimer

This is a frontend demonstration. It does not perform real betting or Casino activity and does not issue real rewards.
# 365-assignment
