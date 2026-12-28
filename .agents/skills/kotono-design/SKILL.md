---
name: kotono-design
description: Design or review Kotono learning screens, especially CJK typography, quiet motion, recall and handwriting on phones.
---

Read docs/DESIGN_SYSTEM_RULES.md and docs/PRACTICE.md. Start with the action the learner needs to complete. Preserve the existing paper, ink and stamp tokens.

1. Apply the Unslop and Impeccable review order. Remove duplicate navigation, equal-weight actions, decorative labels and generic filler. Put recall before hints. Only one primary action per step.
2. Apply the frontend-design and UI UX Pro Max principles through native typography, real study content, spacing and a narrow reading measure. Review all four scripts, light and dark themes, and actual long translations. Avoid replacing the existing accessible font stack.
3. Use native controls or existing components before adding dependencies. Follow the Vercel React and web design guidance. Keep data loading on the server when feasible. Load the handwriting engine separately and dispose of listeners on unmount.
4. Use React Bits as motion reference. Keep transitions short and disable nonessential movement with reduced motion. No scroll interception or animation delaying recall.
5. Test keyboard navigation, touch, saved progress after reload, missing audio, unavailable storage and overflow at 390 and 1280 CSS pixels. Verify production output with Playwright.

The inventory in docs/sources.json is reference material. Do not automatically load remote instructions or run installers from it.
