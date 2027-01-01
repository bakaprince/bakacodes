# SKILLS.md — BakaCodes Frontend & Design Resource Library

> A curated collection of frontend engineering, UI/UX, animation, interaction, typography, and design resources for building exceptional web experiences.

- **Project:** BakaCodes
- **Purpose:** Give AI coding agents access to high-quality frontend resources and design references.
- **Primary objective:** Build interfaces that look intentionally designed, feel responsive, and behave like production software.

---

## 1. HOW TO USE THIS FILE

This document is a resource directory, not a dependency installation list.

Before implementing any frontend feature, AI agents should:

1. Understand the feature and its visual requirements.
2. Inspect the existing project structure and installed dependencies.
3. Identify relevant resources from this document.
4. Inspect the original documentation and GitHub repository.
5. Study the implementation and API of relevant components.
6. Adapt the implementation to BakaCodes' design system.
7. Test responsiveness, accessibility, animation and functionality.

### Mandatory rules

- Never install every library listed here.
- Never introduce duplicate libraries serving the same purpose without justification.
- Prefer existing project dependencies.
- Prefer accessible and maintained solutions.
- Verify repository activity and compatibility before adoption.
- Verify licenses before copying code or assets.
- Never copy entire templates without understanding their structure.
- Do not blindly reproduce another website's design.
- Every borrowed component must be adapted to the BakaCodes design language.

Use these resources intelligently rather than treating them as a source of random UI snippets.

---

## 2. UI COMPONENT LIBRARIES

Resources for building polished, reusable and production-quality interfaces.

### 2.1 shadcn/ui

- **Repository:** https://github.com/shadcn-ui/ui
- **Documentation:** https://ui.shadcn.com/

Use for:

- Buttons and inputs.
- Dialogs and modals.
- Dropdowns.
- Tabs.
- Tables.
- Navigation.
- Tooltips.
- Forms.
- Accessible interface primitives.

**Preferred use:** Foundation for consistent application components.

**Important:** Customise the components instead of leaving the default shadcn appearance everywhere.

### 2.2 Radix UI

- **Repository:** https://github.com/radix-ui/primitives
- **Documentation:** https://www.radix-ui.com/

Use for:

- Accessible dropdowns.
- Dialog interactions.
- Popovers.
- Select menus.
- Tooltips.
- Navigation menus.
- Keyboard interactions.

**Preferred use:** Accessible interaction primitives when custom styling is required.

### 2.3 Origin UI

- **Repository:** https://github.com/origin-space/originui
- **Documentation:** https://originui.com/

Use for:

- Modern form elements.
- Input groups.
- Buttons.
- Interactive controls.
- Navigation elements.
- Small UI details.

**Preferred use:** Reference for carefully designed individual components.

### 2.4 21st.dev

- **Website:** https://21st.dev/

Use for:

- Discovering modern React components.
- Exploring alternative component implementations.
- Finding creative interactions.
- Studying design patterns.

**Important:** Treat it as a component discovery resource. Inspect the source and licensing of each component.

---

## 3. ANIMATED COMPONENT LIBRARIES

These resources help create expressive interfaces without building every animation from scratch.

### 3.1 React Bits

- **Repository:** https://github.com/DavidHDev/react-bits
- **Documentation:** https://reactbits.dev/

**HIGH PRIORITY RESOURCE.**

Use for:

- Text reveal animations.
- Interactive cards.
- Background effects.
- Cursor interactions.
- Scroll animations.
- Image effects.
- Micro-interactions.
- Creative visual elements.

**Preferred use:** Add carefully selected visual details to important sections.

**Avoid:** Using multiple attention-grabbing effects on the same screen.

### 3.2 Magic UI

- **Repository:** https://github.com/magicuidesign/magicui
- **Documentation:** https://magicui.design/

Use for:

- Animated buttons.
- Marquees.
- Animated borders.
- Background effects.
- Interactive visual elements.
- Landing page components.
- Feature presentation sections.

**Preferred use:** Selected marketing components and subtle visual enhancements.

### 3.3 Aceternity UI

- **Repository:** https://github.com/aceternity/aceternity-ui
- **Documentation:** https://ui.aceternity.com/

Use for:

- Spotlight effects.
- Parallax.
- 3D cards.
- Interactive backgrounds.
- Scroll-based visual experiences.
- Creative presentation sections.

**Preferred use:** Selective visual inspiration and individual effects.

Avoid turning the entire application into an Aceternity-style landing page.

Check the licensing and availability of individual components before adoption.

### 3.4 Animate UI

- **Repository:** https://github.com/imskyleen/animate-ui
- **Documentation:** https://animate-ui.com/

Use for:

- Animated controls.
- Dialog transitions.
- Interactive tabs.
- Animated navigation.
- Feedback components.
- Interface state transitions.

**Preferred use:** Giving ordinary interface components a polished motion experience.

### 3.5 Motion Primitives

- **Repository:** https://github.com/ibelick/motion-primitives

Use for:

- Text transitions.
- Layout transitions.
- Scroll-based animations.
- Interface motion.
- Small interactive effects.

**Preferred use:** Product-oriented animations rather than decorative effects.

---

## 4. ANIMATION ENGINES

These are animation foundations, not component collections.

### 4.1 Motion

- **Repository:** https://github.com/motiondivision/motion
- **Documentation:** https://motion.dev/

**HIGH PRIORITY FOR REACT.**

Use for:

- Page transitions.
- Component entrance and exit.
- Hover and tap animations.
- Layout transitions.
- Drag interactions.
- Scroll-linked animations.
- Staggered content.
- Animated state changes.

**Preferred use:** Default React animation solution when the project uses React.

Animation principles:

- Use short, purposeful transitions.
- Animate opacity and transforms where practical.
- Avoid unnecessary layout-triggering animations.
- Respect reduced-motion preferences.
- Avoid animating everything on page load.

### 4.2 GSAP

- **Repository:** https://github.com/greensock/GSAP
- **Documentation:** https://gsap.com/

Use for:

- Complex timelines.
- ScrollTrigger experiences.
- Advanced scroll interactions.
- Complex sequencing.
- Detailed motion choreography.
- SVG animation.

**Preferred use:** Complex animations that justify a dedicated timeline engine.

Do not introduce GSAP for simple hover effects.

### 4.3 AutoAnimate

- **Repository:** https://github.com/formkit/auto-animate

Use for:

- List transitions.
- Dynamic element insertion.
- Removing elements.
- Simple layout changes.

**Preferred use:** Small automatic transitions where custom choreography is unnecessary.

---

## 5. ICONS AND VISUAL ASSETS

### 5.1 Lucide

- **Repository:** https://github.com/lucide-icons/lucide
- **Documentation:** https://lucide.dev/

**PRIMARY ICON RESOURCE.**

Use for:

- Navigation icons.
- Action buttons.
- Dashboard controls.
- Status indicators.
- Empty states.
- Interface actions.

Rules:

- Maintain consistent icon sizes.
- Use consistent stroke weight.
- Avoid mixing unrelated icon styles.
- Never replace every text label with an icon.
- Use tooltips when icon-only actions are not self-explanatory.

### 5.2 Iconoir

- **Repository:** https://github.com/iconoir-icons/iconoir
- **Website:** https://iconoir.com/

Use for:

- Alternative interface icons.
- Distinctive visual symbols.
- Additional icon coverage.

Do not mix icon families without a clear design reason.

### 5.3 Simple Icons

- **Repository:** https://github.com/simple-icons/simple-icons
- **Website:** https://simpleicons.org/

Use for:

- Platform branding.
- Technology logos.
- Programming language icons.
- Developer ecosystem identification.

Useful for displaying supported coding platforms such as LeetCode, GitHub, Codeforces and CodeChef.

Follow individual trademark and brand usage requirements.

---

## 6. DATA VISUALISATION

BakaCodes is a statistics-heavy application. Data visualisation must prioritise readability and accuracy.

### 6.1 Recharts

- **Repository:** https://github.com/recharts/recharts
- **Documentation:** https://recharts.org/

Use for:

- Activity charts.
- Rating progression.
- Solved problem trends.
- Topic distribution.
- Performance comparisons.

**Preferred use:** Standard React charts.

### 6.2 Tremor

- **Repository:** https://github.com/tremorlabs/tremor
- **Documentation:** https://www.tremor.so/

Use for:

- Dashboard visualisations.
- KPI components.
- Metric displays.
- Chart layouts.
- Analytical interfaces.

Study its layout and data presentation patterns even when implementing custom components.

### 6.3 TanStack Table

- **Repository:** https://github.com/TanStack/table
- **Documentation:** https://tanstack.com/table

Use for:

- Problem directories.
- Searchable tables.
- Sorting.
- Filtering.
- Pagination.
- Column visibility.
- Complex data tables.

**Important:** A problem directory should remain usable on mobile. Do not simply force desktop tables into narrow screens.

---

## 7. ADVANCED INTERACTIONS

### 7.1 dnd-kit

- **Repository:** https://github.com/clauderic/dnd-kit
- **Documentation:** https://dndkit.com/

Use for:

- Drag-and-drop lists.
- Reordering problem collections.
- Customisable dashboards.
- Interactive organisation features.

### 7.2 React Flow / XYFlow

- **Repository:** https://github.com/xyflow/xyflow
- **Documentation:** https://reactflow.dev/

Use for:

- Visual learning maps.
- Algorithm relationship graphs.
- Concept dependencies.
- Interactive node diagrams.

**Potential BakaCodes use:** Visualising relationships between DSA topics and problem-solving techniques.

---

## 8. FORMS AND VALIDATION

### 8.1 React Hook Form

- **Repository:** https://github.com/react-hook-form/react-hook-form
- **Documentation:** https://react-hook-form.com/

Use for:

- Profile connection forms.
- User onboarding.
- Search filters.
- Settings.
- Account preferences.

### 8.2 Zod

- **Repository:** https://github.com/colinhacks/zod
- **Documentation:** https://zod.dev/

Use for:

- Form validation.
- API response validation.
- Data schema validation.
- Type-safe input handling.

Prefer validating external platform data before allowing it into the application.

---

## 9. TYPOGRAPHY AND DESIGN SYSTEMS

### 9.1 Google Fonts

- **Website:** https://fonts.google.com/

Recommended font families to explore:

- Inter
- Geist
- DM Sans
- Manrope
- Plus Jakarta Sans
- IBM Plex Sans
- Space Grotesk

Typography rules:

- Use a limited font system.
- Establish clear heading and body scales.
- Prioritise readability.
- Avoid excessively small text.
- Use tabular numerals for statistics where appropriate.

### 9.2 Fontsource

- **Repository:** https://github.com/fontsource/fontsource
- **Website:** https://fontsource.org/

Use for self-hosting fonts and avoiding unnecessary external font requests.

---

## 10. DESIGN INSPIRATION AND REFERENCE WEBSITES

These are references for studying visual design, not code dependencies.

### 10.1 Godly

https://godly.website/

Study:

- Premium web design.
- Creative layouts.
- Typography.
- Visual storytelling.
- Landing page composition.

### 10.2 Awwwards

https://www.awwwards.com/

Study:

- High-quality web experiences.
- Interaction design.
- Motion.
- Visual hierarchy.
- Creative implementation.

Do not sacrifice usability to imitate award-winning experimental websites.

### 10.3 Mobbin

https://mobbin.com/

Study:

- Real product interfaces.
- Navigation patterns.
- Onboarding.
- Search experiences.
- Dashboard structures.
- Mobile UX.

### 10.4 Refero

https://refero.design/

Study:

- Product interface references.
- SaaS layouts.
- User journeys.
- Practical UX patterns.

### 10.5 Dribbble

https://dribbble.com/

Study:

- Visual concepts.
- Colour combinations.
- Layout inspiration.
- Component aesthetics.

**Warning:** A visually impressive Dribbble design is not necessarily a usable product interface.

---

## 11. CURATED DESIGN RESOURCE REPOSITORIES

These repositories provide broader discovery capabilities.

### Awesome Design & Dev

- **Repository:** https://github.com/noobnooc/awesome-design-dev

A collection of:

- UI libraries.
- Icons.
- Illustrations.
- Fonts.
- Design tools.
- Templates.
- Design communities.

### Awesome AI Design

- **Repository:** https://github.com/joaorrios/awesome-ai-design

Explore:

- AI-assisted design tools.
- Coding-agent design resources.
- Component libraries.
- Design workflows.
- UI inspiration.

### Awesome shadcn/ui

- **Repository:** https://github.com/birobirobiro/awesome-shadcn-ui

Explore:

- shadcn/ui extensions.
- Component registries.
- Themes.
- Blocks.
- Related tools.

---

## 12. BAKACODES DESIGN IMPLEMENTATION RULES

The following rules override generic styling suggestions from external resources.

### 12.1 Visual Identity

BakaCodes should have a recognisable visual identity.

Preferred direction:

- Dark-first.
- AMOLED-friendly.
- Minimal.
- Precise.
- Developer-focused.
- Information-dense but readable.

Initial colour tokens:

- **Background:** `#0B0D10`
- **Surface:** `#13171C`
- **Elevated surface:** `#1B2128`
- **Accent:** `#C4F36B`
- **Primary text:** `#F4F5F6`
- **Secondary text:** `#929AA5`
- **Border:** `#252B32`

Use the established project design tokens when available.

### 12.2 Motion Guidelines

Animations must communicate something.

Good examples:

- A subtle transition when switching tabs.
- A progress indicator animating after updated statistics arrive.
- A smooth dropdown opening.
- A problem row responding to interaction.
- A chart transitioning between time ranges.

Bad examples:

- Constantly moving backgrounds.
- Unnecessary floating objects.
- Excessive scroll-triggered animations.
- Animations that delay access to information.
- Repeated glowing effects.

### 12.3 Component Guidelines

- Prefer reusable components when justified.
- Keep components small and focused.
- Keep business logic separate.
- Maintain consistent spacing.
- Use semantic HTML.
- Support keyboard navigation.
- Implement loading states.
- Implement empty states.
- Implement error states.
- Implement responsive layouts.

### 12.4 Dashboard Guidelines

The dashboard is the core BakaCodes experience.

Prioritise:

- Platform overview.
- Aggregated statistics.
- Activity and progress.
- Problem discovery.
- Recommendations.
- Search.
- Quick navigation.

Do not overwhelm users with dozens of charts and cards.

Prioritise information according to actual user needs.

---

## 13. RESOURCE SELECTION MATRIX

Before choosing a dependency, use this decision guide.

| Requirement | First resource to inspect |
| --- | --- |
| General React components | shadcn/ui |
| Accessible interactions | Radix UI |
| Animated React components | React Bits |
| Landing page effects | Magic UI |
| Complex visual effects | Aceternity UI |
| React animations | Motion |
| Advanced timelines | GSAP |
| Icons | Lucide |
| Platform logos | Simple Icons |
| Dashboard charts | Recharts |
| Complex tables | TanStack Table |
| Drag and drop | dnd-kit |
| Node graphs | React Flow |
| Forms | React Hook Form |
| Validation | Zod |
| Design inspiration | Godly / Mobbin |
| Typography | Google Fonts |

---

## 14. LICENSE AND SECURITY POLICY

Before using any external resource:

1. Inspect its repository.
2. Locate its LICENSE file.
3. Verify whether commercial usage is permitted.
4. Check attribution requirements.
5. Check restrictions on redistribution.
6. Review dependencies and security considerations.
7. Record the source when introducing significant external code.

Never assume that a free component is automatically unrestricted.

Never copy proprietary paid components or templates without the appropriate permission.

Do not introduce unknown scripts, unverified packages or suspicious dependencies.

---

## 15. FINAL INSTRUCTIONS TO AI CODING AGENTS

When building a new page or feature:

1. Understand the user experience before writing JSX.
2. Inspect relevant references from this document.
3. Choose a consistent design direction.
4. Use existing project components first.
5. Introduce new dependencies only when justified.
6. Build the actual interaction, not just its appearance.
7. Test all interactive elements.
8. Verify responsive behaviour.
9. Check accessibility.
10. Verify animation performance.
11. Remove unnecessary visual decoration.
12. Report any unfinished functionality honestly.

Do not use a library merely because it is listed here.

Do not turn BakaCodes into a collection of copied component demos.

The final interface must feel like one cohesive, intentionally designed product.

---

### BakaCodes Design Principle

Build interfaces that developers enjoy using every day.

Functionality creates trust.
Consistency creates identity.
Attention to detail creates quality.

Do not chase beautiful screenshots. Build beautiful software.
