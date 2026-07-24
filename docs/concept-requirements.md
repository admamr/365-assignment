# Concept Requirements

## Purpose

This document describes the final scope and behavior of the two interactive concepts.

The goal is not to build two full games. Each page should present one clear action, create a short moment of anticipation and end with one focused CTA.

---

## Shared Requirements

Both concepts must:

- Be designed mobile-first.
- Use HTML, modern CSS and Vanilla JavaScript only.
- Avoid frameworks and external animation libraries.
- Load campaign content from `config.json`.
- Display a loading spinner for exactly 1.5 seconds.
- Remain non-interactive while loading.
- Support `?variant=A` and `?variant=B`.
- Use Variant A when the parameter is missing or invalid.
- Prevent repeated actions while an animation is running.
- Allow one completed interaction per page load.
- End with one clear result and one CTA.
- Remain lightweight enough for PageSpeed Insights and Lighthouse.

## Shared State Model

The pages begin with the same shared states:

```text
loading
→ ready
```

The Sports route then uses:

```text
ready
→ revealing
→ completed
```

The Casino route uses:

```text
ready
→ spinning
→ completed
```

An `error` state is available if `config.json` cannot be loaded.

### Loading

- The loading indicator appears immediately.
- `config.json` and the 1.5-second timer begin together.
- The main page is marked as busy and inert.
- Interactive controls remain disabled.
- The page changes to `ready` only when the timer and configuration request have both completed.

### Ready

- Dynamic content is visible.
- The main control is enabled.
- No result is visible.

### Revealing or Spinning

- The first valid action locks the experience.
- Additional pointer and keyboard input is ignored.
- A short visual sequence runs.
- The result modal remains hidden until the sequence is complete.

### Completed

- The result modal is visible.
- The CTA is available.
- Closing the modal does not reset the page.
- The interaction cannot run again without a refresh.

### Error

- The main experience stays disabled.
- A clear error message is displayed.
- A retry control starts the loading flow again.

---

## Dynamic Content

Campaign content comes from `config.json`.

This includes:

- A/B headlines.
- Category labels and instructions.
- Teams, badges and match details.
- Audience percentages and feedback.
- Casino machine copy and image paths.
- Reel symbols and sprite positions.
- Casino outcomes and reward mappings.
- Result-modal copy.
- CTA labels and destinations.

Animation durations, state names and DOM behavior stay in JavaScript because they are implementation rules rather than campaign content.

---

## A/B Headline Test

Both routes support:

```text
?variant=A
?variant=B
```

Only the main headline changes. The layout, interaction, result and CTA stay identical so the experiment has one clear variable.

---

# Sports Concept — Crowd Call

## Goal

Ask the user to make one match prediction and turn that selection into a crowd-verdict reveal.

## Initial Content

The user sees:

- `Crowd Call` category label.
- The selected A/B headline.
- Competition, date and time.
- Real Madrid and Manchester City badges.
- The question `Who will win?`
- Real Madrid, Draw and Manchester City controls.

The reveal state and result modal are hidden.

## Primary Interaction

The user selects one outcome:

- Real Madrid.
- Draw.
- Manchester City.

## Flow

```text
Choose an outcome
→ Lock all three controls
→ Highlight the selected choice
→ Show “Reading the crowd...”
→ Open the result modal
→ Count the audience percentages
→ Present one CTA
```

## Selection Behavior

After the first valid selection:

- All prediction controls are disabled.
- The selected option remains highlighted.
- The other options become visually quieter.
- Additional clicks are ignored.
- The page changes to `revealing`.
- A short football and crowd-reading animation begins.

## Result Modal

The modal contains:

- `Crowd Verdict` label.
- `Prediction Locked` heading.
- Confirmation of the selected choice.
- Majority or contrarian verdict.
- Audience percentages.
- One CTA.

Example:

```text
CROWD VERDICT

PREDICTION LOCKED

You backed Real Madrid.

WITH THE CROWD

52% of fans made the same prediction.

Real Madrid       52%
Draw              18%
Manchester City   30%

[View Match Offer]
```

## Majority Logic

If the chosen outcome has the highest percentage, the result is:

```text
With the crowd
```

Otherwise:

```text
Against the crowd
```

This is a comparison with audience data, not a real match result.

## Dynamic Sports Data

- Variant headlines.
- Category label.
- Question and interaction hint.
- Competition, date and time.
- Team names, short names and badge paths.
- Draw label.
- Audience title and percentages.
- Feedback messages.
- Majority and contrarian verdicts.
- Reveal and modal copy.
- CTA.

---

# Casino Concept — Diamond Drop

## Goal

Use one familiar slot-machine action to create movement, anticipation and an immediate reward reveal.

## Initial Content

The user sees:

- `Diamond Drop` category label.
- The selected A/B headline.
- One short instruction.
- A three-reel slot machine.
- One available credit.
- Winnings set to zero.
- Bet shown as `Free`.
- An enabled Spin control after loading completes.

The reward modal is hidden.

## Primary Interaction

The user activates the Spin control once.

The control is a real button and works with pointer, touch and keyboard input.

## Flow

```text
Press Spin
→ Lock the control
→ Change Credits, Bet and status text
→ Spin all three reels
→ Stop each reel at a staggered interval
→ Resolve the configured outcome
→ Update Winnings
→ Open the reward modal
```

## Spin Behavior

After the first valid activation:

- The interaction locks immediately.
- The Spin label is replaced by a small loading indicator.
- Credits change from `1` to `0`.
- Bet changes from `Free` to `In play`.
- The status changes to `Reels in motion...`.
- Each reel receives a short sequence of symbols.
- The final symbol on each reel comes from the selected configured outcome.
- The reels stop one after another.
- A second click cannot restart or duplicate the sequence.

## Symbols and Outcomes

The slot uses four classic symbols:

- Cherries.
- Golden bell.
- Diamond.
- Seven.

The symbols are stored in one compressed local sprite sheet.

`config.json` defines the available outcomes:

- Triple Sevens.
- Diamond Line.
- Cherry Line.
- Lucky Mix.

Each outcome points to one reward. JavaScript selects an outcome, builds the reel sequences and stops each reel on the corresponding final symbol.

## Reward Modal

The modal contains:

- The three final symbols.
- `Reward Revealed` label.
- `The Reels Have Spoken` heading.
- Outcome label.
- Reward title.
- Reward description.
- One CTA.

Example:

```text
[7] [7] [7]

REWARD REVEALED

THE REELS HAVE SPOKEN

TRIPLE SEVENS

25% CASINO BONUS

Triple sevens unlocked today's top bonus.

[Claim Your Reward]
```

## Dynamic Casino Data

- Variant headlines.
- Category label and instruction.
- Ready and spinning status text.
- Machine title, subtitle and image paths.
- Initial reel symbols.
- Readout labels and values.
- Spin labels.
- Symbol IDs, labels and sprite positions.
- Outcome names and reel combinations.
- Reward IDs, titles, descriptions and Winnings values.
- Result-modal copy.
- CTA.

---

# Result Modal Requirements

Both concepts use an in-page modal for the final result.

Each modal must:

- Use `role="dialog"`.
- Use `aria-modal="true"`.
- Have a programmatic accessible name.
- Receive focus when opened.
- Keep keyboard focus inside while open.
- Include a clear close control.
- Close with Escape.
- Restore focus to the original trigger when possible.
- Keep the CTA accessible by keyboard.
- Leave the page in `completed` state after closing.

---

# Edge Cases

## Repeated Input

Once an interaction has started:

- Additional clicks are ignored.
- Controls remain disabled.
- Animations cannot restart.
- A second result cannot be created.

## Invalid Variant

Missing, empty or unsupported values fall back to Variant A.

## Missing Configuration

If the configuration request fails:

- The experience remains disabled.
- Broken or partial campaign content is not shown as interactive.
- The shared error state and retry control appear.

If Casino symbols, outcomes or rewards are missing, the Casino setup fails instead of starting an incomplete spin.

## Resize

The Casino recalculates reel and symbol height after a viewport change so the final reel position remains aligned.

## Reduced Motion

When `prefers-reduced-motion` is enabled:

- Decorative movement is reduced.
- Reveal durations are shortened.
- The result remains understandable.
- No information depends only on animation.

---

# Performance and Accessibility

Both concepts must:

- Use semantic HTML.
- Use real buttons for primary interactions.
- Provide visible focus styles.
- Maintain readable contrast.
- Avoid horizontal scrolling from 320px upward.
- Use compressed local images with defined dimensions.
- Use deferred JavaScript.
- Prefer `transform` and `opacity` for animation.
- Avoid external fonts, scripts and runtime dependencies.
- Avoid unnecessary DOM updates and continuous animation.
- Remain usable with keyboard and touch input.

---

# Out of Scope

The project does not include:

- Real betting or Casino activity.
- Authentication.
- Payments or deposits.
- Live match data.
- Real reward fulfillment.
- Persistent participation history.
- Multiple Sports matches.
- Multiple Casino spins per page load.
- A production A/B testing platform.
- A backend service.
- A full analytics dashboard.

---

# Final Scope

The final project contains:

- One entry page linking to both concepts.
- `Crowd Call` Sports prediction experience.
- `Diamond Drop` Casino slot experience.
- Dynamic campaign content from `config.json`.
- One result modal per concept.
- Shared loading, A/B, error and modal behavior.
- Local measurement events.
- Responsive, lightweight CSS animation.
- One clear CTA after each completed interaction.
