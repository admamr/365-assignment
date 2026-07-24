# 365 Interactive Growth Concepts

<div align="center">

**Two mobile-first campaign concepts built to move users from curiosity to one clear action.**

![HTML](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-Responsive-663399?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=111)
![Mobile First](https://img.shields.io/badge/Design-Mobile--first-22C55E?style=flat-square)
![No Frameworks](https://img.shields.io/badge/Dependencies-None-111827?style=flat-square)

[Live Demo](#-live-demo) · [Concepts](#-the-concepts) · [Strategy](#-strategy--competitors) · [Technical Approach](#-technical-approach) · [Next Steps](#-next-steps)

</div>

---

## 👋 Overview

This project was created for the **Growth Product Builder home assignment**.

It contains two short interactive experiences:

- **Crowd Call** — a match prediction that turns one pick into a crowd verdict.
- **Diamond Drop** — a one-spin slot experience with staggered reels and an instant reward reveal.

Both concepts use the same focused journey:

```text
Clear hook → One action → Short anticipation → Visual result → One CTA
```

The project is built with HTML, modern CSS and Vanilla JavaScript. It has no framework, package dependency, external font or animation library.

## 🔗 Live Demo

### [Open the live site →](https://365-assignment.vercel.app/)

### Available routes

| Experience      | Default                                           | Variant A                                                     | Variant B                                                     |
| --------------- | ------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| ⚽ Crowd Call   | [Open](https://365-assignment.vercel.app/sports/) | [Open A](https://365-assignment.vercel.app/sports/?variant=A) | [Open B](https://365-assignment.vercel.app/sports/?variant=B) |
| 🎰 Diamond Drop | [Open](https://365-assignment.vercel.app/casino/) | [Open A](https://365-assignment.vercel.app/casino/?variant=A) | [Open B](https://365-assignment.vercel.app/casino/?variant=B) |

Variant A is used when the URL parameter is missing or invalid.

---

## ✨ The Concepts

| ⚽ Crowd Call                                                                                 | 🎰 Diamond Drop                                                                                         |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| <img src="assets/images/matchday.webp" alt="Crowd Call sports concept preview" width="520">   | <img src="assets/images/casino.webp" alt="Diamond Drop casino concept preview" width="520">             |
| Predict the match, reveal the crowd split and discover whether the call follows the majority. | Take one free spin, watch each reel lock into place and reveal the reward behind the final combination. |

### ⚽ Crowd Call

The user predicts one outcome: **Real Madrid**, **Draw** or **Manchester City**.

Once a choice is made, the controls lock and a short “Reading the crowd” sequence begins. The result opens in a focused modal that compares the pick with the audience percentages and labels it either **With the crowd** or **Against the crowd**.

```text
Choose an outcome
        ↓
Read the crowd
        ↓
Reveal the verdict
        ↓
View the match offer
```

**Why this direction:** match predictions are already familiar to sports users. The added crowd verdict gives the choice a stronger payoff without making the interaction harder to understand.

### 🎰 Diamond Drop

The user receives one free spin on a three-reel slot machine.

The Spin control locks immediately. Credits and Bet move into their active states, then the reels stop at staggered intervals. The final combination maps to a configured reward and opens a result modal with one CTA.

```text
Start one free spin
        ↓
Watch the reels settle
        ↓
Reveal the reward
        ↓
Claim the reward
```

**Why this direction:** the spin mechanic is instantly recognizable. Staggered reel stops create anticipation and a clear visual payoff without requiring a heavy game engine or multiple rounds.

Each interaction can be completed only once per page load.

---

## 🔍 Strategy & Competitors

I reviewed sportsbook prediction products, free-to-play sports games and casino reward mechanics. I focused on the first interaction, the amount of friction before participation and the transition from engagement to conversion.

### Sports references

- [DraftKings Free-to-Play Pools](https://support.draftkings.com/dk/en-us/what-is-a-free-to-play-pool?id=kb_article_view&sysparm_article=KB0010555)
- [FanDuel Predicts](https://www.fanduel.com/predicts)
- [BetMGM Penalty Kick Shootout](https://sports.betmgm.com/en/blog/betmgms-free-to-play-penalty-kick-shootout-win-daily-prizes-bm03/)
- [365Scores](https://www.365scores.com/)

### Casino references

- [888casino Daily Wish](https://www.888casino.com/promotions/dailywishgame-ie/)
- [FanDuel Reward Machine](https://www.fanduel.com/research/theduel/fanduel-casino-promo-reward-machine-01gf1mennx1s/)
- [Ladbrokes Instant Spins](https://sports.ladbrokes.com/promotions/details/100)
- [Coral Rewards Grabber](https://www.coral.co.uk/en/sports/promotions/details/rewardsgrabber)

The strongest experiences shared three qualities:

1. The value was clear before the interaction.
2. Participation required one understandable action.
3. The result led naturally to one next step.

The full research notes are available in [`docs/research-notes.md`](docs/research-notes.md).

---

## ⚙️ Technical Approach

| Area            | Implementation                                                                                                         |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Content**     | Headlines, teams, badges, percentages, symbols, outcomes, rewards and CTA data come from [`config.json`](config.json). |
| **State**       | Both concepts use explicit loading, ready, active, completed and error states.                                         |
| **Loading**     | Configuration loading and the required 1.5-second delay run in parallel.                                               |
| **A/B test**    | `?variant=A` and `?variant=B` change only the headline, leaving one clear test variable.                               |
| **Protection**  | The first valid action locks the controls and prevents repeated sequences or duplicate results.                        |
| **Measurement** | Important actions are pushed to `window.dataLayer` for later analytics integration.                                    |
| **Motion**      | Animations rely mainly on `transform` and `opacity`, with reduced-motion support.                                      |

### Dynamic configuration

The HTML contains the semantic structure, JavaScript controls behavior, and CSS handles presentation and motion.

Campaign-specific content is kept in [`config.json`](config.json), including:

- A/B headlines.
- Teams, badges and match details.
- Prediction percentages and verdict copy.
- Casino symbols, reel outcomes and reward mappings.
- CTA labels and destinations.

This keeps campaign content separate from the interaction logic.

### Loading and error handling

Each experience loads `config.json` and starts a 1.5-second timer at the same time. It becomes interactive only after both complete.

If configuration loading fails, the controls stay disabled and a retry state is shown instead of a partially rendered experience.

### Interaction protection

State checks prevent:

- Double-clicks.
- Input during loading or animation.
- Repeated reveal sequences.
- Duplicate result modals.
- A second reward during the same page load.

### Accessibility

- Semantic landmarks and real buttons.
- Full keyboard interaction.
- Visible focus states.
- Accessible status messages.
- Dialog focus management and focus restoration.
- Readable contrast.
- Reduced-motion support.
- No horizontal overflow at mobile widths.

### Performance choices

- No third-party runtime code.
- No external fonts.
- Compressed WebP artwork.
- One 58KB sprite sheet for all reel symbols.
- Defined image dimensions to reduce layout shift.
- Deferred JavaScript.
- Lightweight `transform` and `opacity` animation.

---

## ⚡ Lighthouse Results

Local Lighthouse audits were run on **24 July 2026** before deployment, after the final responsive pass.

| Page   | Mode    | Performance | Accessibility | Best Practices |     SEO |
| ------ | ------- | ----------: | ------------: | -------------: | ------: |
| Entry  | Mobile  |      **96** |       **100** |        **100** | **100** |
| Entry  | Desktop |     **100** |       **100** |        **100** | **100** |
| Sports | Mobile  |      **96** |       **100** |        **100** | **100** |
| Sports | Desktop |     **100** |       **100** |        **100** | **100** |
| Casino | Mobile  |     **100** |       **100** |        **100** | **100** |
| Casino | Desktop |     **100** |       **100** |        **100** | **100** |

---

## 🗂️ Project Structure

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

## ▶️ Run Locally

The project fetches `config.json`, so it must be served through a local server.

```bash
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173/
```

---

## 🧭 Next Steps

With one additional week, I would focus on turning the two prototypes into measurable, production-ready growth experiments. I would start with real data and measurement, then complete the campaign states, validate the experience with users and finish with production hardening.

### Product features

1. **Connect live data** — replace the simulated match, audience percentages and rewards with live campaign or API data.
2. **Complete the campaign journey** — add eligibility, expired-offer and already-participated states so every user receives a clear outcome.
3. **Run the experiments** — send real traffic to both headline variants and compare interaction rate, completion rate and CTA clicks.
4. **Test the offer framing** — compare CTA copy, reward presentation and the timing of the result reveal.
5. **Validate with users** — run short mobile usability sessions and add the required regional and responsible-gaming content.

### Technical optimizations

1. **Validate the configuration** — add schema validation so incomplete campaign data fails safely before rendering.
2. **Complete analytics integration** — connect `window.dataLayer` to the production analytics stack and persist anonymous variant assignment.
3. **Automate QA** — add interaction, accessibility and visual-regression tests for both concepts and variants.
4. **Improve delivery** — add asset fingerprinting, production cache policies and monitoring for failed configuration requests.
5. **Test real-world conditions** — verify the experiences on low-end devices, slower mobile networks and the final production domain.

The current version intentionally stays focused on the assignment scope: two short interactions, one result per concept and one clear next step.

---

## ℹ️ Disclaimer

This is a frontend demonstration. It does not perform real betting or casino activity and does not issue real rewards.
