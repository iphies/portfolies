/*
 * Interactive 404 illustration.
 * Every anchor point and bezier handle on the arch (and the four handles on
 * each circle) can be dragged. Nothing springs back -- a node stays exactly
 * where you drop it, permanently reshaping the artwork.
 */
(function () {
  var SVG_NS = 'http://www.w3.org/2000/svg';

  // Rest (starting) geometry. Point keys are {a:x, b:y}; ellipse keys are {a:rx, b:ry}.
  var state = {
    peakOuter: { a: 260, b: 80 },
    peakInner: { a: 260, b: 116 },
    footOuterLeft: { a: 105, b: 206 },
    footOuterRight: { a: 415, b: 206 },
    footInnerLeft: { a: 146, b: 206 },
    footInnerRight: { a: 374, b: 206 },
    outerLeftC1: { a: 105, b: 132 },
    outerLeftC2: { a: 168, b: 80 },
    outerRightC1: { a: 352, b: 80 },
    outerRightC2: { a: 415, b: 132 },
    innerLeftC1: { a: 146, b: 152 },
    innerLeftC2: { a: 208, b: 116 },
    innerRightC1: { a: 312, b: 116 },
    innerRightC2: { a: 374, b: 152 },
    leftEllipse: { a: 38, b: 38 },
    rightEllipse: { a: 38, b: 38 }
  };

  // Construction lines: each connects a bezier control handle to the anchor it shapes.
  var LINES = [
    ['footOuterLeft', 'outerLeftC1'],
    ['peakOuter', 'outerLeftC2'],
    ['peakOuter', 'outerRightC1'],
    ['footOuterRight', 'outerRightC2'],
    ['footInnerLeft', 'innerLeftC1'],
    ['peakInner', 'innerLeftC2'],
    ['peakInner', 'innerRightC1'],
    ['footInnerRight', 'innerRightC2']
  ];

  // Round anchor nodes: on-curve arch points + the four handles per circle.
  var CIRCLE_NODES = [
    { id: 'peakOuter', kind: 'point' },
    { id: 'peakInner', kind: 'point' },
    { id: 'footOuterLeft', kind: 'point' },
    { id: 'footOuterRight', kind: 'point' },
    { id: 'footInnerLeft', kind: 'point' },
    { id: 'footInnerRight', kind: 'point' },
    { id: 'leftEllipseTop', kind: 'ellipse', key: 'leftEllipse', axis: 'ry', sign: -1, cx: 210, cy: 166 },
    { id: 'leftEllipseBottom', kind: 'ellipse', key: 'leftEllipse', axis: 'ry', sign: 1, cx: 210, cy: 166 },
    { id: 'leftEllipseLeft', kind: 'ellipse', key: 'leftEllipse', axis: 'rx', sign: -1, cx: 210, cy: 166 },
    { id: 'leftEllipseRight', kind: 'ellipse', key: 'leftEllipse', axis: 'rx', sign: 1, cx: 210, cy: 166 },
    { id: 'rightEllipseTop', kind: 'ellipse', key: 'rightEllipse', axis: 'ry', sign: -1, cx: 310, cy: 166 },
    { id: 'rightEllipseBottom', kind: 'ellipse', key: 'rightEllipse', axis: 'ry', sign: 1, cx: 310, cy: 166 },
    { id: 'rightEllipseLeft', kind: 'ellipse', key: 'rightEllipse', axis: 'rx', sign: -1, cx: 310, cy: 166 },
    { id: 'rightEllipseRight', kind: 'ellipse', key: 'rightEllipse', axis: 'rx', sign: 1, cx: 310, cy: 166 }
  ];

  // Diamond control-handle nodes: off-curve bezier handles (always free 2D points).
  var DIAMOND_NODES = [
    { id: 'outerLeftC1' }, { id: 'outerLeftC2' },
    { id: 'outerRightC1' }, { id: 'outerRightC2' },
    { id: 'innerLeftC1' }, { id: 'innerLeftC2' },
    { id: 'innerRightC1' }, { id: 'innerRightC2' }
  ];

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function nodePos(node) {
    if (node.kind === 'point') {
      var p = state[node.id];
      return { x: p.a, y: p.b };
    }
    var e = state[node.key];
    if (node.axis === 'ry') return { x: node.cx, y: node.cy + node.sign * e.b };
    return { x: node.cx + node.sign * e.a, y: node.cy };
  }

  function buildPathD() {
    var p = function (k) { return state[k]; };
    return [
      'M', p('footOuterLeft').a, ',', p('footOuterLeft').b,
      ' C', p('outerLeftC1').a, ',', p('outerLeftC1').b, ' ', p('outerLeftC2').a, ',', p('outerLeftC2').b, ' ', p('peakOuter').a, ',', p('peakOuter').b,
      ' C', p('outerRightC1').a, ',', p('outerRightC1').b, ' ', p('outerRightC2').a, ',', p('outerRightC2').b, ' ', p('footOuterRight').a, ',', p('footOuterRight').b,
      ' L', p('footInnerRight').a, ',', p('footInnerRight').b,
      ' C', p('innerRightC2').a, ',', p('innerRightC2').b, ' ', p('innerRightC1').a, ',', p('innerRightC1').b, ' ', p('peakInner').a, ',', p('peakInner').b,
      ' C', p('innerLeftC2').a, ',', p('innerLeftC2').b, ' ', p('innerLeftC1').a, ',', p('innerLeftC1').b, ' ', p('footInnerLeft').a, ',', p('footInnerLeft').b,
      ' L', p('footOuterLeft').a, ',', p('footOuterLeft').b,
      ' Z'
    ].join('');
  }

  function init() {
    var svg = document.getElementById('nf-illustration-svg');
    if (!svg) return;

    var pathEl = document.getElementById('nf-arch-path');
    var leftEllipseEl = document.getElementById('nf-left-ellipse');
    var rightEllipseEl = document.getElementById('nf-right-ellipse');
    var linesLayer = document.getElementById('nf-lines-layer');
    var nodesLayer = document.getElementById('nf-nodes-layer');

    // Build construction lines.
    var lineEls = LINES.map(function (pair) {
      var el = document.createElementNS(SVG_NS, 'line');
      el.setAttribute('stroke-width', '1.25');
      linesLayer.appendChild(el);
      return { el: el, a: pair[0], b: pair[1] };
    });

    // Build round anchor nodes.
    var circleEls = CIRCLE_NODES.map(function (node) {
      var g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'nf-node');
      var hit = document.createElementNS(SVG_NS, 'circle');
      hit.setAttribute('r', '14');
      hit.setAttribute('fill', 'transparent');
      var dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('class', 'nf-dot');
      dot.setAttribute('r', '3.5');
      dot.setAttribute('stroke-width', '1.25');
      g.appendChild(hit);
      g.appendChild(dot);
      nodesLayer.appendChild(g);
      g.addEventListener('pointerdown', function (e) { beginDrag(node.id, e); });
      return { node: node, hit: hit, dot: dot };
    });

    // Build diamond control-handle nodes.
    var diamondEls = DIAMOND_NODES.map(function (node) {
      var g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'nf-node');
      var hit = document.createElementNS(SVG_NS, 'circle');
      hit.setAttribute('r', '14');
      hit.setAttribute('fill', 'transparent');
      var rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('class', 'nf-diamond');
      rect.setAttribute('width', '8');
      rect.setAttribute('height', '8');
      rect.setAttribute('stroke-width', '1.25');
      g.appendChild(hit);
      g.appendChild(rect);
      nodesLayer.appendChild(g);
      g.addEventListener('pointerdown', function (e) { beginDrag(node.id, e); });
      return { node: node, hit: hit, rect: rect };
    });

    // Drag targets: how each visual node id maps onto the state it edits.
    var DRAG_SPEC = {};
    ['peakOuter', 'peakInner', 'footOuterLeft', 'footOuterRight', 'footInnerLeft', 'footInnerRight',
      'outerLeftC1', 'outerLeftC2', 'outerRightC1', 'outerRightC2',
      'innerLeftC1', 'innerLeftC2', 'innerRightC1', 'innerRightC2'
    ].forEach(function (id) { DRAG_SPEC[id] = { key: id, mode: 'point' }; });
    CIRCLE_NODES.forEach(function (n) {
      if (n.kind === 'ellipse') {
        DRAG_SPEC[n.id] = { key: n.key, mode: n.axis, cx: n.cx, cy: n.cy };
      }
    });

    var currentDrag = null;
    var pointerClient = null;
    var raf = null;

    function toSvgPoint(clientX, clientY) {
      var pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      var ctm = svg.getScreenCTM();
      if (!ctm) return null;
      return pt.matrixTransform(ctm.inverse());
    }

    function beginDrag(id, e) {
      var spec = DRAG_SPEC[id];
      if (!spec) return;
      e.preventDefault();
      e.stopPropagation();
      currentDrag = { id: id, spec: spec };
      document.body.style.cursor = 'grabbing';
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function endDrag() {
      if (currentDrag) {
        currentDrag = null;
        document.body.style.cursor = '';
        raf = null; // node stays exactly where it was released -- no spring-back
      }
    }

    function tick() {
      if (!currentDrag || !pointerClient) { raf = null; return; }
      var p = toSvgPoint(pointerClient.x, pointerClient.y);
      if (p) {
        var spec = currentDrag.spec;
        if (spec.mode === 'point') {
          state[spec.key] = { a: clamp(p.x, -10, 530), b: clamp(p.y, -10, 270) };
        } else if (spec.mode === 'ry') {
          state[spec.key].b = clamp(Math.abs(p.y - spec.cy), 14, 78);
        } else if (spec.mode === 'rx') {
          state[spec.key].a = clamp(Math.abs(p.x - spec.cx), 14, 78);
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', function (e) { pointerClient = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    function render() {
      pathEl.setAttribute('d', buildPathD());
      leftEllipseEl.setAttribute('rx', state.leftEllipse.a);
      leftEllipseEl.setAttribute('ry', state.leftEllipse.b);
      rightEllipseEl.setAttribute('rx', state.rightEllipse.a);
      rightEllipseEl.setAttribute('ry', state.rightEllipse.b);

      lineEls.forEach(function (l) {
        var pa = state[l.a], pb = state[l.b];
        l.el.setAttribute('x1', pa.a); l.el.setAttribute('y1', pa.b);
        l.el.setAttribute('x2', pb.a); l.el.setAttribute('y2', pb.b);
      });

      circleEls.forEach(function (c) {
        var pos = nodePos(c.node);
        c.hit.setAttribute('cx', pos.x); c.hit.setAttribute('cy', pos.y);
        c.dot.setAttribute('cx', pos.x); c.dot.setAttribute('cy', pos.y);
      });

      diamondEls.forEach(function (d) {
        var pos = nodePos({ kind: 'point', id: d.node.id });
        d.hit.setAttribute('cx', pos.x); d.hit.setAttribute('cy', pos.y);
        d.rect.setAttribute('x', pos.x - 4); d.rect.setAttribute('y', pos.y - 4);
        d.rect.setAttribute('transform', 'rotate(45 ' + pos.x + ' ' + pos.y + ')');
      });
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
