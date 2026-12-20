# v1000 combat fixes and balance

Base: v999, b38184083b3bebcffcb7c013353695c9c13d58b8. User requested publish, including the prior 0.8s drain CT request. Trials remain in source and saved data but are hidden and cannot be selected.

- HP label separates normal HP and overheal rather than counting excess twice.
- Delayed counters are independent zero-CT physical attacks, use the regular attack resolution/log/impact, retain shield damage accumulation and half credit for incoming magic, consume physical attack buffs, and process victory/defeat immediately. Counter damage multiplier: Gra 1.5, Iya 1.3. Counter-specific damage formula retains the stored amount before applying those multipliers and attack buffs/debuffs.
- Magic Barrier duration fixed at three turns, base cost 80/65/50/35 MP by upgrade; existing equipment/character cost and duration modifiers remain.
- Noct: base HP 40, HP growth 2, magic power 1.2, no magic CT or heal multiplier, boss/unique freeze chance 1.5, drain effect 4x and CT −0.8, counted blocked damage from actual hit shield absorption (not discarded leftover shield). Overheal max equals base maximum HP. Scarlet Spiral consumes half current HP including overheal, CT remains 3. Other physical absorption stays 1/4. MP absorption stays 1/4.
- Shuffle retains hand reduction until a normal action/hand cycle.

## Verification
Run from repo root: `node tools/hl/v1000-combat.js`, `node tools/hl/v1000-result.js`. Both passed, no JS errors. Actual counter victory: enemy HP 1→0, damage log, gold 500→522, reward DOM present. Battle simulation 4 chars ×1, seed 9100000: Noct 30F, Gra 90F, Iya 100F, War 100F, zero errors. These are smoke tests, not a balance study. Real browser visual effects and Pages deployment propagation are not measured in the isolated headless harness.
