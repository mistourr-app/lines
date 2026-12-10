import { BALL_MARKS } from '../engine/constants.js';

const EASE = 'cubic-bezier(0.2, 0, 0, 1)';

function node(tag, className) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('data-ds-animate', '');
  return el;
}

function ballNode(color) {
  const ball = node('span', `lines-ball lines-ball--${color}`);
  const mark = node('span', 'lines-ball__mark');
  mark.textContent = BALL_MARKS[color] ?? '';
  ball.append(mark);
  return ball;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Game-feel layer: ghost roll, trail, particles, line ring and floating word.
 * All elements are decorative and aria-hidden. Reduced motion turns every
 * movement off; the game still reports the same state in the status line.
 */
export function createEffects({ board }) {
  const fx = board.fx;
  let token = 0;

  function reduced() {
    return (
      document.documentElement.dataset.motion === 'reduced' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function center(index) {
    const boardRect = board.mount.getBoundingClientRect();
    const cellRect = board.cell(index).getBoundingClientRect();
    return {
      x: cellRect.left - boardRect.left + cellRect.width / 2,
      y: cellRect.top - boardRect.top + cellRect.height / 2,
      w: cellRect.width,
      h: cellRect.height,
    };
  }

  function centroid(indices) {
    const points = indices.map(center);
    if (points.length === 0) {
      return { x: board.mount.clientWidth / 2, y: board.mount.clientHeight / 2 };
    }
    return {
      x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
      y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
    };
  }

  function removeLater(el, ms) {
    window.setTimeout(() => el.remove(), ms);
  }

  function spawnTrail(x, y, color) {
    const trail = node('span', `lines-trail lines-ball--${color}`);
    trail.style.left = `${x}px`;
    trail.style.top = `${y}px`;
    fx.append(trail);
    trail
      .animate(
        [
          { opacity: 0.2, transform: 'translate(-50%, -50%) scale(1)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(0.35)' },
        ],
        { duration: 280, easing: EASE, fill: 'forwards' },
      )
      .finished.catch(() => {}).finally(() => trail.remove());
  }

  function particlesAt(index, color, count = 3, power = 1) {
    const { x, y } = center(index);
    for (let i = 0; i < count; i += 1) {
      const particle = node('span', `lines-particle lines-ball--${color}`);
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      const angle = Math.random() * Math.PI * 2;
      const distance = (7 + Math.random() * 14) * power;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      fx.append(particle);
      particle
        .animate(
          [
            { opacity: 0.5, transform: 'translate(-50%, -50%) scale(1)' },
            {
              opacity: 0,
              transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.25)`,
            },
          ],
          { duration: 280 + Math.random() * 140, easing: EASE, fill: 'forwards' },
        )
        .finished.catch(() => {}).finally(() => particle.remove());
    }
  }

  function ringAt(x, y, long = false) {
    const ring = node('span', 'lines-ring');
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.classList.toggle('lines-ring--long', long);
    fx.append(ring);
    ring
      .animate(
        [
          { opacity: 0.55, transform: 'translate(-50%, -50%) scale(0.2)' },
          { opacity: 0, transform: 'translate(-50%, -50%) scale(1.35)' },
        ],
        { duration: 420, easing: EASE, fill: 'forwards' },
      )
      .finished.catch(() => {}).finally(() => ring.remove());
  }

  function floatText(text, points, indices, tier) {
    if (reduced()) return;
    const at = centroid(indices);
    const width = board.mount.clientWidth;
    const height = board.mount.clientHeight;
    const word = node('span', 'lines-float');
    if (tier === 'cross') word.classList.add('is-cross');
    else word.classList.add(`is-tier-${tier || 5}`);
    const offset = at.y < height / 2 ? 44 : -44;
    word.style.left = `${clamp(at.x, 58, width - 58)}px`;
    word.style.top = `${clamp(at.y + offset, 42, height - 46)}px`;
    const main = node('span', 'lines-float__word');
    main.textContent = text;
    const sub = node('span', 'lines-float__points');
    sub.textContent = points;
    word.append(main, sub);
    fx.append(word);
    removeLater(word, 900);
  }

  function moveAlong(path, color) {
    if (reduced() || !Array.isArray(path) || path.length < 2) {
      return Promise.resolve(false);
    }
    const runToken = token;
    const points = path.map(center);
    const cell = points[0];
    const ghost = node('div', 'lines-ghost');
    ghost.style.width = `${cell.w}px`;
    ghost.style.height = `${cell.h}px`;
    ghost.style.fontSize = getComputedStyle(board.cell(path[0])).fontSize;
    ghost.append(ballNode(color));
    fx.append(ghost);

    return new Promise((resolve) => {
      const duration = Math.min(300, 120 + path.length * 11);
      const start = performance.now();
      let lastTrail = 0;
      let done = false;

      const finish = (value = true) => {
        if (done) return;
        done = true;
        ghost.remove();
        resolve(value);
      };

      const frame = (now) => {
        if (runToken !== token) {
          finish(false);
          return;
        }
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        const position = t * (points.length - 1);
        const index = Math.max(0, Math.min(points.length - 2, Math.floor(position)));
        const fraction = Math.max(0, position - index);
        const x = points[index].x + (points[index + 1].x - points[index].x) * fraction;
        const y = points[index].y + (points[index + 1].y - points[index].y) * fraction;
        ghost.style.transform = `translate(${x - cell.w / 2}px, ${y - cell.h / 2}px)`;
        if (now - lastTrail > 28 && t < 0.96) {
          lastTrail = now;
          spawnTrail(x, y, color);
        }
        if (t < 1) requestAnimationFrame(frame);
        else finish();
      };
      requestAnimationFrame(frame);
    });
  }

  function spawnBurst(indices, colorByIndex) {
    if (reduced()) return;
    for (const index of indices) {
      particlesAt(index, colorByIndex.get(index) ?? 0, 2, 0.8);
    }
  }

  function clearEffect(indices, colorByIndex, main, points, tier) {
    if (reduced()) return;
    const power = indices.length >= 8 ? 1.6 : 1;
    for (const index of indices) {
      particlesAt(index, colorByIndex.get(index) ?? 0, indices.length >= 8 ? 3 : 2, power);
    }
    const at = centroid(indices);
    ringAt(at.x, at.y, indices.length >= 8);
    floatText(main, points, indices, tier);
  }

  function cancel() {
    token += 1;
    fx.replaceChildren();
  }

  return { reduced, moveAlong, spawnBurst, clearEffect, cancel };
}
