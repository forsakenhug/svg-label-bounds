// Pass a locator for a rendered, inline SVG with an explicit viewBox.
export function findLabelsOutsideViewBox(svgLocator) {
  return svgLocator.evaluate(async svg => {
    if (svg.localName !== 'svg' || !svg.hasAttribute('viewBox')) {
      throw new TypeError('Expected an inline SVG with an explicit viewBox');
    }
    await svg.ownerDocument.fonts.ready;
    const {x, y, width, height} = svg.viewBox.baseVal;
    const matrix = svg.getScreenCTM();
    if (!matrix || width <= 0 || height <= 0 || !svg.getClientRects().length) {
      throw new Error('SVG must be rendered with a nonempty viewBox');
    }
    const toRoot = matrix.inverse();
    if (!Number.isFinite(toRoot.a)) throw new Error('SVG transform is singular');
    const result = [];
    for (const label of svg.querySelectorAll('text')) {
      if (label.closest('defs, symbol, clipPath, mask, pattern, marker') || !label.getClientRects().length ||
          getComputedStyle(label).visibility !== 'visible' || !label.textContent.trim()) continue;
      const screen = label.getScreenCTM();
      if (!screen) continue;
      const transform = toRoot.multiply(screen);
      const b = label.getBBox();
      if (!b.width || !b.height) continue;
      const points = [b.x,b.x+b.width].flatMap(u =>
        [b.y,b.y+b.height].map(v => new DOMPoint(u,v).matrixTransform(transform)));
      // Allow floating point noise when a transformed label lies on an edge.
      const eps = 1e-5;
      const sides = [];
      if (points.some(p => p.x < x-eps)) sides.push('left');
      if (points.some(p => p.x > x+width+eps)) sides.push('right');
      if (points.some(p => p.y < y-eps)) sides.push('top');
      if (points.some(p => p.y > y+height+eps)) sides.push('bottom');
      if (sides.length) result.push({id:label.id || null, label:label.textContent.trim(), sides});
    }
    return result;
  });
}
