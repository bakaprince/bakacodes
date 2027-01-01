# AGENTS.md — BakaCodes

> One Place. Every Platform.
>
> BakaCodes is a unified coding intelligence platform that connects competitive programming and DSA platforms into one coherent experience.

---

## 1. PROJECT IDENTITY

- **Project:** BakaCodes
- **Category:** Unified DSA & Competitive Programming Dashboard
- **Ownership:** Proprietary — All Rights Reserved
- **Development philosophy:** Quality over speed. Functionality over decoration.

BakaCodes aims to eliminate fragmentation in the coding practice ecosystem.

Users should be able to connect their coding profiles, monitor their progress, discover recommended problems, explore similar problems across platforms, and access original questions directly from one centralised interface.

This is NOT:

- Another generic developer portfolio.
- Another basic LeetCode statistics dashboard.
- A generic admin dashboard with charts.
- A landing page with attractive gradients but no meaningful functionality.
- A clone of an existing coding platform.

The product must have its own identity, interaction patterns and design language.

---

## 2. CORE PRODUCT FEATURES

The following features define the product.

### 2.1 Unified Profile Dashboard

Allow users to connect their profiles across supported platforms.

Potential integrations:

- LeetCode
- Codeforces
- CodeChef
- GeeksforGeeks
- AtCoder
- HackerRank

Requirements:

- Display platform-specific statistics.
- Display total solved problems where reliable data exists.
- Display ratings and rankings where available.
- Show platform-wise activity.
- Clearly distinguish unavailable, stale and verified data.
- Never fabricate statistics.
- Handle disconnected or unavailable profiles gracefully.

### 2.2 Cross-Platform Problem Discovery

Build a unified problem discovery experience.

Users should be able to:

- Browse problems from multiple platforms.
- Filter by difficulty.
- Filter by topics and data structures.
- Search by problem title.
- Search by platform.
- Open the original problem directly.
- Identify duplicate or equivalent problems.

Each problem should preserve its original platform attribution and URL.

### 2.3 Similar Problem Discovery

This is one of the defining features of BakaCodes.

Users should be able to discover conceptually similar questions across different platforms.

Similarity should consider:

- Underlying algorithm.
- Data structure.
- Problem-solving technique.
- Constraints.
- Problem statement semantics.
- Expected complexity.

Do not treat matching titles or tags as sufficient proof of similarity.

Show why two problems are considered similar.

### 2.4 Intelligent Recommendations

Recommend problems using meaningful signals:

- Previously solved problems.
- Unsolved topics.
- Difficulty progression.
- Weak topic areas.
- Recent activity.
- User-selected goals.

Avoid random recommendations presented as AI-powered intelligence.

Recommendations should be explainable.

Example:
"Recommended because you have solved basic binary search problems but have not practised binary search on answers."

---

## 3. DESIGN PHILOSOPHY

BakaCodes must look and feel like a premium developer product.

### Visual Direction

Preferred direction:

- Dark-first interface.
- AMOLED-friendly backgrounds.
- Restrained lime/green accent colour.
- Neutral typography.
- Clear visual hierarchy.
- Minimal but purposeful animations.
- High-quality spacing and alignment.

Suggested palette:

- Background: `#0B0D10`
- Surface: `#13171C`
- Elevated Surface: `#1B2128`
- Primary Accent: `#C4F36B`
- Primary Text: `#F4F5F6`
- Secondary Text: `#929AA5`
- Border: `#252B32`

These are starting tokens, not a requirement to use every colour everywhere.

### Design Rules

1. Every component must serve a purpose.
2. Avoid excessive rounded cards.
3. Avoid unnecessary gradients.
4. Avoid excessive glassmorphism.
5. Avoid random floating elements.
6. Avoid excessive shadows.
7. Avoid oversized headings in dashboard interfaces.
8. Avoid meaningless icons.
9. Avoid repetitive card grids.
10. Avoid decorative elements that compete with information.
11. Avoid generic SaaS templates.
12. Avoid unnecessary animation.
13. Never sacrifice usability for aesthetics.

Use whitespace intentionally.

Do not turn every piece of information into a card.

Prefer meaningful layouts, structured sections, tables, compact statistics and contextual visualisations.

---

## 4. ANTI-AI-SLOP RULES

These rules are mandatory.

DO NOT:

- Generate generic landing pages with predictable hero-section layouts.
- Add arbitrary gradients to make a page appear premium.
- Use emojis as replacements for proper UI icons.
- Add fake testimonials.
- Add fake user counts.
- Add fake platform statistics.
- Invent integration capabilities.
- Create non-functional buttons.
- Use placeholder interactions in production components.
- Add random charts populated with dummy data without clearly labelling them.
- Duplicate the same component structure across every page.
- Create unnecessary abstractions.
- Introduce dependencies without justification.
- Rewrite working code unnecessarily.
- Generate excessive documentation that does not explain actual behaviour.

Every UI element must have a clear purpose.

If a feature cannot be implemented properly, explain the limitation instead of creating a fake implementation.

---

## 5. ENGINEERING PRINCIPLES

### Code Quality

- Write readable, maintainable code.
- Use meaningful naming conventions.
- Follow the existing project architecture.
- Keep components focused.
- Separate business logic from presentation.
- Avoid unnecessary prop drilling.
- Avoid giant components.
- Handle errors explicitly.
- Handle loading and empty states.
- Handle edge cases.
- Validate user input.
- Use reusable components only when reuse is justified.

### Data Integrity

Never invent:

- Solved counts.
- Contest ratings.
- Rankings.
- User activity.
- Problem metadata.
- Platform availability.

Clearly communicate whether information is:

- Live.
- Cached.
- Historical.
- Unavailable.
- Estimated.

### API Integrations

Each external platform must have an isolated integration layer.

Do not tightly couple platform-specific logic with frontend components.

Account for:

- Rate limits.
- Request failures.
- API restrictions.
- Authentication requirements.
- Caching.
- Data freshness.
- Platform-specific response formats.

Respect the terms and permitted access methods of each external platform.

Never expose API keys, tokens, passwords or secrets in frontend code or GitHub.

---

## 6. RESPONSIVE DESIGN

The application must work properly on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Do not simply shrink the desktop interface for mobile.

Adapt navigation, tables, filters, layouts and interactions to the available screen space.

Mobile usability is a requirement, not a future enhancement.

---

## 7. ACCESSIBILITY

- Use semantic HTML.
- Maintain sufficient colour contrast.
- Support keyboard navigation.
- Provide visible focus states.
- Label form controls.
- Avoid colour-only status indicators.
- Respect reduced-motion preferences.
- Provide accessible descriptions for meaningful icons.

---

## 8. PERFORMANCE

- Avoid unnecessary rerenders.
- Lazy-load expensive content where appropriate.
- Optimise images and assets.
- Avoid unnecessary dependencies.
- Cache external platform data responsibly.
- Avoid repeated API requests.
- Keep bundle size reasonable.
- Prioritise real-world performance over benchmark gimmicks.

---

## 9. AI AGENT WORKFLOW

Before any frontend implementation, read `SKILLS.md` and inspect relevant resources. Select only the tools and references that genuinely improve the requested feature. Do not blindly install dependencies or copy entire designs.

Before implementing a feature:

1. Inspect the existing repository.
2. Understand the current architecture.
3. Identify relevant files and dependencies.
4. Understand existing design conventions.
5. Determine the smallest appropriate implementation.
6. Identify potential regressions.

While implementing:

1. Preserve existing working functionality.
2. Avoid unrelated refactoring.
3. Follow existing conventions.
4. Implement real functionality.
5. Handle errors and edge cases.
6. Keep the implementation consistent with the product vision.

After implementing:

1. Run the relevant build.
2. Run available tests.
3. Fix errors introduced by your changes.
4. Check responsive behaviour where relevant.
5. Report exactly what changed.
6. Mention anything not implemented.

Never claim a feature works without verifying it.

---

## 10. DEVELOPMENT DECISION RULES

When requirements are ambiguous:

- Do not invent major product decisions.
- Inspect existing implementation first.
- Make reasonable low-risk assumptions.
- Ask for clarification when the decision materially affects architecture, data integrity or product behaviour.

When choosing between two approaches, prioritise:

1. Correctness.
2. User experience.
3. Maintainability.
4. Performance.
5. Simplicity.
6. Visual polish.

Do not overengineer features for hypothetical future requirements.

---

## 11. COPYRIGHT AND OWNERSHIP

BakaCodes is a proprietary project.

All Rights Reserved.

Do not add third-party code or assets without checking their licensing requirements.

Do not introduce an open-source licence without explicit authorisation.

Do not remove copyright notices.

Do not publish credentials or confidential infrastructure information.

Public repository visibility does not grant permission to reuse or redistribute the project.

---

## 12. FINAL PRODUCT STANDARD

Before considering any feature complete, ask:

- Does it solve a real user problem?
- Does it work with real data?
- Does it handle failure gracefully?
- Is the interface understandable without explanation?
- Does it fit the BakaCodes design language?
- Does it work on mobile?
- Is it maintainable?
- Have the relevant tests and builds passed?

If the answer to these questions is no, the feature is not finished.

---

BakaCodes is built to unify the coding journey, not add another layer of complexity to it.

Build deliberately. Keep it simple. Make it exceptional.
