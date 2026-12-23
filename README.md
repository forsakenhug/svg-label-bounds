# SVG Label Bounds

A Playwright helper that reports rendered SVG text boxes extending past a
root `viewBox`. It uses browser font metrics and projects text-box
corners into the root coordinate system, accounting for group transforms,
nonzero viewBox origins and display size.

```js
import assert from 'node:assert/strict';
import { findLabelsOutsideViewBox } from './svg-label-bounds.mjs';

assert.deepEqual(await findLabelsOutsideViewBox(page.locator('svg#diagram')), []);
```

This is a geometric regression check, not a pixel comparison. It is
conservative for rotated text and does not detect overlap between labels,
box collisions, CSS clipping, paint effects, or text converted to paths.
Pass a single rendered inline SVG. Load only trusted diagram fixtures.

`npm install`, `npx playwright install chromium`, then `npm test`.
Use `SVG_TEST_BROWSER=msedge` with an installed Edge instead of bundled Chromium.

Motivating case: [Meziantou.Framework #8125](https://github.com/meziantou/Meziantou.Framework/issues/8125).
Tests use original local fixtures, not upstream diagram output.
