# ProofWall Embeddable Widget Standards

## 1. CSS Isolation
- Embeddable ProofWall widgets MUST NEVER clash with or inherit unintended styles from host websites.
- Always render external embeds inside an isolated, self-resizing `<iframe>` (`embed.html`) or a Shadow DOM root with scoped CSS variables and explicit font-family, box-sizing, and color tokens.
- `embed.html` posts its rendered document height via `window.parent.postMessage({ type: 'proofwall:resize', height }, '*')` so host pages can auto-resize the iframe without scrollbars.

## 2. Plan Attribution Badge ("Verified by ProofWall")
- **Free Plan**: The `"Verified by ProofWall"` attribution badge MUST be visible in the bottom-right corner of the widget.
- **Pro ($19/mo) & Founder Lifetime ($49 one-time)**: When Pro or Founder access is active (unlocked via Polar checkout `?checkout_id=...` and persisted in `localStorage`), the user is permitted to hide the `"Verified by ProofWall"` badge via the Studio toggle.
