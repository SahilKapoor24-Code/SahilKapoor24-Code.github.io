document.addEventListener('DOMContentLoaded', () => {
  // 1. Cleanly split [data-animate="chars"] without turning HTML indentation into spaces
  const charLines = document.querySelectorAll('[data-animate="chars"]');

  charLines.forEach((line) => {
    if (line.querySelector('.js-anim-char')) return;

    let charIndex = 0;
    const wrapChars = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        // Collapse multiple spaces/newlines from HTML formatting into a single space
        let text = node.textContent.replace(/\s+/g, ' ');
        if (node === line.firstChild) text = text.trimStart();
        if (node === line.lastChild) text = text.trimEnd();

        const frag = document.createDocumentFragment();
        for (const ch of text) {
          const span = document.createElement('span');
          span.className = 'js-anim-char';
          span.style.setProperty('--i', charIndex++);
          // Use normal space inside inline-block or &nbsp; only for single spaces
          span.innerHTML = ch === ' ' ? '&nbsp;' : ch;
          frag.appendChild(span);
        }
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(wrapChars);
      }
    };
    Array.from(line.childNodes).forEach(wrapChars);
  });

  // 2. Trigger visibility animations
  requestAnimationFrame(() => {
    document.querySelectorAll('.js-anim-char, [data-animate="fade-up"]').forEach((el) => {
      const delay = el.getAttribute('data-animate-delay');
      if (delay) el.style.transitionDelay = `${delay}ms`;
      el.classList.add('is-visible');
    });
  });

  // 3. Smooth Hero Stat Number Count-Up (0 -> target on page load)
  const statCounters = document.querySelectorAll('[data-count-to]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  statCounters.forEach((el, index) => {
    const target = parseInt(el.getAttribute('data-count-to') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';
    if (Number.isNaN(target) || target <= 0) return;

    if (reduceMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    el.style.fontVariantNumeric = 'tabular-nums';
    el.textContent = `0${suffix}`;

    const duration = target <= 2 ? 750 : 1400;
    const startDelay = 180 + index * 120;

    setTimeout(() => {
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };
      requestAnimationFrame(step);
    }, startDelay);
  });
});




// Marquee

// 6. Scroll-Direction Reactive Infinite Marquee
  const marqueeTrack = document.getElementById('js-marquee-track');
  if (marqueeTrack) {
    const firstGroup = marqueeTrack.querySelector('.logo-marquee_group');
    // Clone the group twice so seamless wrapping works in both left & right directions
    marqueeTrack.appendChild(firstGroup.cloneNode(true));
    marqueeTrack.appendChild(firstGroup.cloneNode(true));

    let currentX = 0;
    let direction = 1; // 1 = moves RIGHT (on scroll down), -1 = moves LEFT (on scroll up)
    const baseSpeed = 0.75; // Continuous idle speed
    let scrollBoost = 0;
    let lastScrollY = window.scrollY;

    window.addEventListener(
      'scroll',
      () => {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollY;

        if (Math.abs(delta) > 0) {
          // Scroll DOWN (delta > 0) -> Move RIGHT (+1)
          // Scroll UP (delta < 0)   -> Move LEFT (-1)
          direction = delta > 0 ? 1 : -1;
          scrollBoost = Math.min(Math.abs(delta) * 0.35, 14);
        }

        lastScrollY = currentScrollY;
      },
      { passive: true }
    );

    const animateMarquee = () => {
      const groupWidth = firstGroup.offsetWidth;

      // Decay the scroll velocity boost smoothly back to 0
      scrollBoost *= 0.92;
      if (scrollBoost < 0.01) scrollBoost = 0;

      // Update horizontal position
      currentX += (baseSpeed + scrollBoost) * direction;

      // Seamless infinite wrap-around in BOTH directions
      if (currentX >= 0) {
        currentX -= groupWidth;
      } else if (currentX <= -groupWidth * 2) {
        currentX += groupWidth;
      }

      marqueeTrack.style.transform = `translate3d(${currentX}px, 0, 0)`;
      requestAnimationFrame(animateMarquee);
    };

    requestAnimationFrame(animateMarquee);
  }


  // Portfolio
  // 7. Selected Work: Category Filter Tabs
  const filterBtns = document.querySelectorAll('.work-filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const selected = btn.getAttribute('data-filter');

      workCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (selected === 'all' || category === selected) {
          card.classList.remove('is-hidden');
          card.animate(
            [
              { opacity: 0, transform: 'translateY(12px) scale(0.98)' },
              { opacity: 1, transform: 'translateY(0) scale(1)' }
            ],
            { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  // 8. Selected Work: Cursor Spotlight Effect on Cards
  workCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });



  // Benfit
  // 9. Benefit Card 01: Live Brand Theme Switcher
  const brandSandbox = document.getElementById('js-brand-sandbox');
  if (brandSandbox) {
    const presetBtns = brandSandbox.querySelectorAll('.sandbox-pill');
    const fontLabel = document.getElementById('js-token-font');
    const radiusLabel = document.getElementById('js-token-radius');

    const tokenMap = {
      luxury: { font: 'Editorial Serif', radius: '2px Sharp' },
      minimal: { font: 'Poppins Clean', radius: '99px Pill' },
      bold: { font: 'Display Heavy', radius: '8px Dark' }
    };

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        presetBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const preset = btn.getAttribute('data-preset');
        brandSandbox.setAttribute('data-theme', preset);
        if (fontLabel && radiusLabel && tokenMap[preset]) {
          fontLabel.textContent = tokenMap[preset].font;
          radiusLabel.textContent = tokenMap[preset].radius;
        }
      });
    });
  }

  // 10. Benefit Card 02: Interactive CRO Toggle Simulator
  const croToggle = document.getElementById('js-cro-toggle');
  const croNumber = document.getElementById('js-cro-number');
  const croDelta = document.getElementById('js-cro-delta');
  const croFill = document.querySelector('.cro-shipping_fill');

  if (croToggle && croNumber && croDelta && croFill) {
    let boosted = true;
    croToggle.addEventListener('click', () => {
      boosted = !boosted;
      croToggle.classList.toggle('is-boosted', boosted);
      croToggle.querySelector('.cro-toggle_text').textContent = boosted
        ? 'CRO Active'
        : 'Standard UX';
      croNumber.textContent = boosted ? '4.82%' : '2.14%';
      croDelta.textContent = boosted ? '+125%' : 'Baseline';
      croFill.style.width = boosted ? '100%' : '45%';
    });
  }

  // 11. Benefit Card 03: Architecture Nodes & Speedometer
  const archNodes = document.querySelectorAll('.arch-node');
  const speedVal = document.getElementById('js-speed-val');
  const speedArc = document.getElementById('js-speed-arc');
  const archLabel = document.getElementById('js-arch-label');

  const nodeData = {
    liquid: { score: 96, offset: 8, text: 'Modular Sections Ready' },
    zip: { score: 98, offset: 4, text: 'Smart Delivery Estimator' },
    cart: { score: 99, offset: 2, text: 'Zero-Reload Slide Cart' }
  };

  archNodes.forEach((node) => {
    node.addEventListener('click', () => {
      archNodes.forEach((n) => n.classList.remove('is-active'));
      node.classList.add('is-active');

      const key = node.getAttribute('data-node');
      if (nodeData[key] && speedVal && speedArc && archLabel) {
        speedVal.textContent = nodeData[key].score;
        speedArc.style.strokeDashoffset = nodeData[key].offset;
        archLabel.textContent = nodeData[key].text;
      }
    });
  });


  /* =====================================================
   OPTIMIZED TECH STACK PHYSICS ENGINE
   - Frame-rate-independent physics
   - Smooth hover repulsion
   - Drag and throw interaction
   - Sleeping bodies for improved performance
   - Pauses outside the viewport
===================================================== */

(() => {
  const techArena = document.getElementById("js-tech-arena");
  const techStage = document.getElementById("js-tech-stage");
  const dropBtn = document.getElementById("js-tech-drop-btn");

  if (!techArena || !techStage) return;

  const pillEls = Array.from(
    techStage.querySelectorAll(".tech-pill")
  );

  if (!pillEls.length) return;

  let bodies = [];
  let rafId = 0;
  let lastTime = 0;

  let inView = false;
  let hasDropped = false;

  let draggedBody = null;

  const mouse = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    inside: false,
    lastMove: 0
  };

  const SETTINGS = {
    gravity: 0.52,
    bounce: 0.46,
    airFriction: 0.993,
    floorFriction: 0.90,
    repulsionRadius: 140
  };

  const clamp = (value, min, max) =>
    Math.min(max, Math.max(min, value));


  /* =====================================================
     DIMENSIONS
  ===================================================== */

  function getStageSize() {
    return {
      width: techStage.clientWidth,
      height: techStage.clientHeight
    };
  }


  /* =====================================================
     POSITION RENDERING
  ===================================================== */

  function renderBody(body) {
    const angle = clamp(body.angle, -0.55, 0.55);

    body.el.style.transform =
      `translate3d(
        ${body.x - body.w / 2}px,
        ${body.y - body.h / 2}px,
        0
      ) rotate(${angle}rad)`;
  }


  /* =====================================================
     ANIMATION SCHEDULING
  ===================================================== */

  function scheduleFrame() {
    if (rafId !== 0) return;
    if (!inView || document.hidden) return;

    rafId = requestAnimationFrame(stepPhysics);
  }


  function cancelFrame() {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    lastTime = 0;
  }


  /* =====================================================
     INITIALIZE / RESET BODIES
  ===================================================== */

  function initBodies() {
    const { width: W, height: H } = getStageSize();

    if (!W || !H) return;

    const columnCount = Math.min(
      5,
      Math.max(2, Math.floor(W / 230))
    );

    bodies = pillEls.map((el, index) => {
      const w = el.offsetWidth || 150;
      const h = el.offsetHeight || 52;

      const column = index % columnCount;
      const row = Math.floor(index / columnCount);

      const spacingX = W / (columnCount + 1);

      const desiredX =
        spacingX * (column + 1) +
        (Math.random() - 0.5) * 36;

      const minX = Math.min(w / 2 + 14, W / 2);
      const maxX = Math.max(W - w / 2 - 14, W / 2);

      return {
        el,
        w,
        h,

        x: clamp(desiredX, minX, maxX),

        // Start above the visible stage.
        y: -h - row * 72 - Math.random() * 35,

        vx: (Math.random() - 0.5) * 2.8,
        vy: Math.random() * 1.2,

        angle: (Math.random() - 0.5) * 0.40,
        va: (Math.random() - 0.5) * 0.025,

        sleeping: false,

        grabOffsetX: 0,
        grabOffsetY: 0
      };
    });

    techArena.classList.add("is-active");

    bodies.forEach(renderBody);

    lastTime = 0;

    scheduleFrame();
  }


  /* =====================================================
     POINTER TRACKING
  ===================================================== */

  techArena.addEventListener(
    "pointermove",
    (event) => {
      if (!inView && !draggedBody) return;

      const rect = techStage.getBoundingClientRect();

      const nextX = event.clientX - rect.left;
      const nextY = event.clientY - rect.top;

      if (mouse.inside) {
        mouse.vx = nextX - mouse.x;
        mouse.vy = nextY - mouse.y;
      } else {
        mouse.vx = 0;
        mouse.vy = 0;
      }

      mouse.x = nextX;
      mouse.y = nextY;

      mouse.inside = true;
      mouse.lastMove = performance.now();

      scheduleFrame();
    },
    { passive: true }
  );


  techArena.addEventListener("pointerleave", () => {
    if (draggedBody) return;

    mouse.inside = false;
    mouse.vx = 0;
    mouse.vy = 0;
  });


  /* =====================================================
     DRAG AND THROW
  ===================================================== */

  pillEls.forEach((el) => {
    el.addEventListener("pointerdown", (event) => {
      const body = bodies.find((item) => item.el === el);

      if (!body) return;

      const rect = techStage.getBoundingClientRect();

      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;

      mouse.vx = 0;
      mouse.vy = 0;

      mouse.inside = true;
      mouse.lastMove = performance.now();

      draggedBody = body;

      body.sleeping = false;

      body.grabOffsetX = body.x - mouse.x;
      body.grabOffsetY = body.y - mouse.y;

      try {
        el.setPointerCapture(event.pointerId);
      } catch (_) {
        // Continue without pointer capture if unavailable.
      }

      event.preventDefault();

      scheduleFrame();
    });
  });


  function releaseDraggedBody() {
    if (!draggedBody) return;

    const body = draggedBody;

    const movementAge =
      performance.now() - mouse.lastMove;

    // Give the released pill a velocity based on the last
    // pointer movement, but avoid stale or extreme throws.
    if (movementAge < 100) {
      body.vx = clamp(mouse.vx * 0.35, -16, 16);
      body.vy = clamp(mouse.vy * 0.35, -16, 16);
    } else {
      body.vx = 0;
      body.vy = 0;
    }

    body.sleeping = false;

    draggedBody = null;

    scheduleFrame();
  }


  techArena.addEventListener(
    "pointerup",
    releaseDraggedBody
  );

  techArena.addEventListener(
    "pointercancel",
    releaseDraggedBody
  );


  /* =====================================================
     MAIN PHYSICS LOOP
  ===================================================== */

  function stepPhysics(now) {
    rafId = 0;

    if (!inView || document.hidden) return;

    const { width: W, height: H } = getStageSize();

    if (!W || !H) return;

    // Normalize movement against a 60 FPS reference.
    const elapsed = lastTime ? now - lastTime : 16.667;

    const frameScale = clamp(
      elapsed / 16.667,
      0.25,
      2.4
    );

    lastTime = now;

    const mouseActive =
      mouse.inside &&
      now - mouse.lastMove < 120;

    const floorY = H - 14;

    /* -----------------------------------------------
       UPDATE INDIVIDUAL BODIES
    ----------------------------------------------- */

    for (const body of bodies) {
      const halfW = body.w / 2;
      const halfH = body.h / 2;

      // Wake a resting pill when the moving cursor
      // approaches it.
      if (mouseActive && body.sleeping) {
        const dx = body.x - mouse.x;
        const dy = body.y - mouse.y;

        if (
          Math.hypot(dx, dy) <
          SETTINGS.repulsionRadius
        ) {
          body.sleeping = false;
        }
      }

      /* Dragging */

      if (draggedBody === body) {
        body.sleeping = false;

        const minX = Math.min(halfW + 10, W / 2);
        const maxX = Math.max(W - halfW - 10, W / 2);

        body.x = clamp(
          mouse.x + body.grabOffsetX,
          minX,
          maxX
        );

        body.y = clamp(
          mouse.y + body.grabOffsetY,
          halfH + 8,
          H - halfH - 8
        );
      }

      /* Gravity and repulsion */

      else if (!body.sleeping) {
        body.vy += SETTINGS.gravity * frameScale;

        body.vx *= Math.pow(
          SETTINGS.airFriction,
          frameScale
        );

        body.vy *= Math.pow(
          SETTINGS.airFriction,
          frameScale
        );

        body.va *= Math.pow(
          0.965,
          frameScale
        );

        // Repel pills when the user moves the cursor
        // near them.
        if (mouseActive) {
          const dx = body.x - mouse.x;
          const dy = body.y - mouse.y;

          const distance = Math.hypot(dx, dy);

          if (
            distance < SETTINGS.repulsionRadius &&
            distance > 0.001
          ) {
            const strength = Math.pow(
              (
                SETTINGS.repulsionRadius - distance
              ) / SETTINGS.repulsionRadius,
              1.4
            ) * 3.6 * frameScale;

            body.vx += (dx / distance) * strength;

            body.vy +=
              (dy / distance) * strength -
              0.35 * frameScale;

            body.va +=
              (dx / distance) *
              0.012 *
              frameScale;
          }
        }

        body.x += body.vx * frameScale;
        body.y += body.vy * frameScale;

        body.angle += body.va * frameScale;
      }

      /* Floor collision */

      if (body.y + halfH > floorY) {
        body.y = floorY - halfH;

        if (Math.abs(body.vy) > 1) {
          body.vy = -body.vy * SETTINGS.bounce;
        } else {
          body.vy = 0;
        }

        body.vx *= Math.pow(
          SETTINGS.floorFriction,
          frameScale
        );

        body.va *= Math.pow(
          0.78,
          frameScale
        );
      }

      /* Left wall */

      if (body.x - halfW < 12) {
        body.x = 12 + halfW;

        body.vx = Math.abs(body.vx) * SETTINGS.bounce;
        body.va *= -0.8;
      }

      /* Right wall */

      if (body.x + halfW > W - 12) {
        body.x = W - 12 - halfW;

        body.vx = -Math.abs(body.vx) * SETTINGS.bounce;
        body.va *= -0.8;
      }

      /* Put resting pills to sleep.
         Sleeping pills do not receive gravity every frame. */

      const onFloor =
        body.y + halfH >= floorY - 0.5;

      if (
        draggedBody !== body &&
        onFloor &&
        Math.abs(body.vx) < 0.12 &&
        Math.abs(body.vy) < 0.12 &&
        Math.abs(body.va) < 0.001
      ) {
        body.vx = 0;
        body.vy = 0;
        body.va = 0;

        body.sleeping = true;
      } else if (!onFloor) {
        body.sleeping = false;
      }
    }


    /* -----------------------------------------------
       PILL-TO-PILL COLLISIONS
    ----------------------------------------------- */

    // A small number of collision passes keeps the stack
    // responsive without unnecessary calculations.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const A = bodies[i];
          const B = bodies[j];

          if (A.sleeping && B.sleeping) continue;

          const dx = B.x - A.x;
          const dy = B.y - A.y;

          const minX = (A.w + B.w) * 0.44;
          const minY = (A.h + B.h) * 0.72;

          const overlapX = minX - Math.abs(dx);
          const overlapY = minY - Math.abs(dy);

          if (overlapX <= 0 || overlapY <= 0) continue;

          A.sleeping = false;
          B.sleeping = false;

          if (overlapX < overlapY) {
            const direction = dx >= 0 ? 1 : -1;

            A.x -= direction * overlapX * 0.5;
            B.x += direction * overlapX * 0.5;

            A.vx -= direction * 0.35;
            B.vx += direction * 0.35;
          } else {
            const direction = dy >= 0 ? 1 : -1;

            A.y -= direction * overlapY * 0.5;
            B.y += direction * overlapY * 0.5;

            const velocityY = A.vy;

            A.vy = B.vy * 0.65;
            B.vy = velocityY * 0.65;
          }
        }
      }
    }


    /* -----------------------------------------------
       RENDER
    ----------------------------------------------- */

    for (const body of bodies) {
      const halfW = body.w / 2;
      const halfH = body.h / 2;

      const minX = Math.min(halfW + 12, W / 2);
      const maxX = Math.max(W - halfW - 12, W / 2);

      body.x = clamp(body.x, minX, maxX);

      // Keep the final positions within the arena.
      if (body.y + halfH > floorY) {
        body.y = floorY - halfH;
      }

      renderBody(body);
    }


    /* -----------------------------------------------
       STOP WHEN NOTHING NEEDS ANIMATION
    ----------------------------------------------- */

    const bodiesMoving = bodies.some(
      (body) => !body.sleeping
    );

    const pointerRecentlyMoved =
      mouse.inside &&
      now - mouse.lastMove < 120;

    if (
      bodiesMoving ||
      draggedBody ||
      pointerRecentlyMoved
    ) {
      scheduleFrame();
    } else {
      lastTime = 0;
    }
  }


  /* =====================================================
     DROP FROM SKY BUTTON
  ===================================================== */

  if (dropBtn) {
    dropBtn.addEventListener("click", () => {
      hasDropped = true;
      initBodies();
    });
  }


  /* =====================================================
     VIEWPORT PERFORMANCE OPTIMIZATION
  ===================================================== */

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          inView = true;

          if (!hasDropped) {
            hasDropped = true;
            initBodies();
          } else {
            scheduleFrame();
          }
        } else {
          inView = false;
          cancelFrame();
        }
      }
    },
    {
      threshold: 0.12
    }
  );

  observer.observe(techArena);


  /* Pause while the browser tab is hidden. */

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        cancelFrame();
      } else if (inView) {
        scheduleFrame();
      }
    }
  );


  /* =====================================================
     RESPONSIVE RESIZING
  ===================================================== */

  let resizeTimer;

  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(() => {
        if (!hasDropped) return;

        const { width: W, height: H } = getStageSize();

        if (!W || !H) return;

        for (const body of bodies) {
          body.w = body.el.offsetWidth || body.w;
          body.h = body.el.offsetHeight || body.h;

          const halfW = body.w / 2;
          const halfH = body.h / 2;

          const minX = Math.min(halfW + 12, W / 2);
          const maxX = Math.max(W - halfW - 12, W / 2);

          body.x = clamp(body.x, minX, maxX);

          if (body.y + halfH > H - 14) {
            body.y = H - 14 - halfH;
          }

          body.sleeping = false;

          renderBody(body);
        }

        scheduleFrame();
      }, 120);
    },
    { passive: true }
  );

})();

// Accordians
// 14. GSAP ScrollTrigger Process Section + Live Shopify Preview Card
  const processList = document.querySelector('[data-process-list]');
  const processTrack = document.querySelector('[data-process-track]');
  const processFill = document.querySelector('[data-process-fill]');
  const processSteps = Array.from(document.querySelectorAll('[data-process-step]'));

  const previewStepBadge = document.getElementById('js-preview-step-badge');
  const previewLabel = document.getElementById('js-preview-label');
  const previewHeading = document.getElementById('js-preview-heading');
  const previewTime = document.getElementById('js-preview-time');

  if (processList && processSteps.length) {
    const updateProcessConsole = (index) => {
      const step = processSteps[index];
      if (!step) return;

      const title = step.querySelector('.process-step_title')?.textContent || '';
      const duration = step.getAttribute('data-duration') || '';
      const summary = step.getAttribute('data-console') || '';
      const stepNumStr = String(index + 1).padStart(2, '0');

      // Update Shopify Preview Card UI
      if (previewStepBadge) previewStepBadge.textContent = `Phase ${stepNumStr}`;
      if (previewLabel) previewLabel.textContent = `Step ${stepNumStr} • ${title}`;
      if (previewHeading) previewHeading.textContent = summary.split('.')[0] || title;
      if (previewTime) previewTime.textContent = `Duration: ${duration.replace('⏱ ', '')}`;

      processSteps.forEach((el, i) => {
        el.classList.toggle('is-active', i <= index);
        el.classList.toggle('is-current', i === index);
      });
    };

    const layoutTrack = () => {
      const firstIcon = processSteps[0].querySelector('[data-process-icon]');
      const lastIcon = processSteps[processSteps.length - 1].querySelector('[data-process-icon]');
      if (!firstIcon || !lastIcon || !processTrack) return;

      const listRect = processList.getBoundingClientRect();
      const firstRect = firstIcon.getBoundingClientRect();
      const lastRect = lastIcon.getBoundingClientRect();

      const topOffset = firstRect.top - listRect.top + firstRect.height / 2;
      const trackHeight = lastRect.top - firstRect.top;

      processTrack.style.top = `${topOffset}px`;
      processTrack.style.height = `${trackHeight}px`;
    };

    layoutTrack();
    window.addEventListener('resize', layoutTrack);

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      gsap.to(processFill, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: processList,
          start: 'top 55%',
          end: 'bottom 55%',
          scrub: 0.25,
          onUpdate: (self) => {
            const activeIndex = Math.min(
              processSteps.length - 1,
              Math.floor(self.progress * processSteps.length)
            );
            updateProcessConsole(activeIndex);
          }
        }
      });
    }

    processSteps.forEach((step, idx) => {
      step.addEventListener('click', () => {
        updateProcessConsole(idx);
        step.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }


  // FAQ
  // 15. Alternating Left / Right GSAP Entrance + Smooth Accordion for FAQs
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  if (faqItems.length) {
    // 1. GSAP ScrollTrigger: Odd items slide from LEFT, Even items slide from RIGHT
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      faqItems.forEach((item, index) => {
        const fromLeft = index % 2 === 0; // 0, 2, 4, 6 -> Left | 1, 3, 5, 7 -> Right
        const startX = fromLeft ? -90 : 90;
        const startRotate = fromLeft ? -1.5 : 1.5;

        gsap.fromTo(
          item,
          {
            opacity: 0,
            x: startX,
            rotate: startRotate,
            scale: 0.97
          },
          {
            opacity: 1,
            x: 0,
            rotate: 0,
            scale: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: item,
              start: 'top 92%',
              once: true
            }
          }
        );
      });

      // Keep ScrollTrigger measurements synced as images/layout settle
      window.addEventListener('load', () => ScrollTrigger.refresh());
      if (typeof ResizeObserver !== 'undefined') {
        let rt;
        const ro = new ResizeObserver(() => {
          clearTimeout(rt);
          rt = setTimeout(() => ScrollTrigger.refresh(), 160);
        });
        ro.observe(document.body);
      }
    }

    // 2. Smooth Accordion Open / Close (Only 1 open at a time for cleaner UX)
    faqItems.forEach((item) => {
      const summary = item.querySelector('.faq-item__summary');
      const answer = item.querySelector('.faq-item__answer');

      summary.addEventListener('click', (e) => {
        e.preventDefault();

        const isOpening = !item.hasAttribute('open');

        // Close any other currently open FAQ smoothly
        faqItems.forEach((other) => {
          if (other !== item && other.hasAttribute('open')) {
            const otherAnswer = other.querySelector('.faq-item__answer');
            gsap.to(otherAnswer, {
              height: 0,
              opacity: 0,
              duration: 0.3,
              ease: 'power2.inOut',
              onComplete: () => {
                other.removeAttribute('open');
                otherAnswer.style.height = '';
                otherAnswer.style.opacity = '';
              }
            });
          }
        });

        // Toggle clicked FAQ
        if (isOpening) {
          item.setAttribute('open', '');
          gsap.fromTo(
            answer,
            { height: 0, opacity: 0 },
            {
              height: 'auto',
              opacity: 1,
              duration: 0.38,
              ease: 'power2.out'
            }
          );
        } else {
          gsap.to(answer, {
            height: 0,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.inOut',
            onComplete: () => {
              item.removeAttribute('open');
              answer.style.height = '';
              answer.style.opacity = '';
            }
          });
        }
      });
    });
  }

  // 17. Unified Smooth Scroll (Lenis + GSAP ScrollTrigger + Locomotive Fallback)
  let lenisInstance = null;
  let locomotiveScroll = null;
  let scrollVelocity = 0;

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenisInstance = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.7
    });

    lenisInstance.on('scroll', (e) => {
      scrollVelocity = e.velocity || 0;
      if (window.ScrollTrigger) ScrollTrigger.update();
    });

    if (window.gsap) {
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Smooth GSAP parallax for [data-scroll-speed] elements
    if (window.gsap && window.ScrollTrigger) {
      document.querySelectorAll('[data-scroll-speed]').forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-scroll-speed') || '0');
        if (!speed) return;
        gsap.to(el, {
          y: () => speed * -180,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    }
  } else if (typeof LocomotiveScroll !== 'undefined' && !prefersReducedMotion) {
    locomotiveScroll = new LocomotiveScroll({
      lenisOptions: {
        lerp: 0.08,
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2
      }
    });

    if (window.gsap && window.ScrollTrigger) {
      ScrollTrigger.refresh();
    }
  }

  function smoothScrollTo(target, offset = -32, duration = 1.35) {
    if (lenisInstance) {
      lenisInstance.scrollTo(target, { offset, duration });
    } else if (locomotiveScroll && typeof locomotiveScroll.scrollTo === 'function') {
      locomotiveScroll.scrollTo(target, { offset, duration });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else if (target && target.scrollIntoView) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Footer Back-to-Top Button
  const backToTopBtn = document.getElementById('js-back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      smoothScrollTo(0, 0, 1.4);
    });
  }

  // Unified Smooth Navigation for All Internal & Footer Links (Same-Page & Cross-Page)
  (() => {
    const normalizePagePath = (pathname) => {
      let clean = (pathname || '').replace(/\/+$/, '');
      const lastSeg = clean.split('/').pop() || '';
      if (!lastSeg || !lastSeg.includes('.')) {
        clean = `${clean}/index.html`;
      }
      return clean.toLowerCase();
    };

    const currentPath = normalizePagePath(window.location.pathname);

    // Handle deferred smooth scroll after cross-page navigation (e.g. from About/Projects -> Process/FAQs)
    let pendingHash = null;
    try {
      pendingHash = sessionStorage.getItem('smoothScrollTarget');
      if (pendingHash) sessionStorage.removeItem('smoothScrollTarget');
    } catch (_) {
      pendingHash = null;
    }

    if (pendingHash) {
      const targetEl = document.querySelector(pendingHash);
      if (targetEl) {
        window.scrollTo(0, 0);
        setTimeout(() => {
          smoothScrollTo(targetEl, -36, 1.5);
        }, 160);
      }
    }

    // Restore visibility cleanly when returning via browser Back/Forward cache
    window.addEventListener('pageshow', () => {
      document.body.classList.remove('is-page-leaving');
    });

    document.querySelectorAll('a[href]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        if (
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          anchor.getAttribute('target') === '_blank' ||
          anchor.hasAttribute('download')
        ) {
          return;
        }

        const rawHref = anchor.getAttribute('href');
        if (!rawHref || rawHref === '#' || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
          return;
        }

        let targetUrl;
        try {
          targetUrl = new URL(rawHref, window.location.href);
        } catch (_) {
          return;
        }

        // Only handle same-origin / local links
        if (targetUrl.origin !== window.location.origin && window.location.protocol !== 'file:') {
          return;
        }

        const targetPath = normalizePagePath(targetUrl.pathname);
        const isSamePage = targetPath === currentPath;

        if (isSamePage) {
          if (targetUrl.hash) {
            const targetEl = document.querySelector(targetUrl.hash);
            if (targetEl) {
              e.preventDefault();
              smoothScrollTo(targetEl, -36, 1.4);
            }
          } else {
            e.preventDefault();
            smoothScrollTo(0, 0, 1.3);
          }
          return;
        }

        // Cross-page internal navigation: smooth fade-out + deferred smooth scroll for hashes
        if (prefersReducedMotion) return;

        e.preventDefault();
        if (targetUrl.hash) {
          try {
            sessionStorage.setItem('smoothScrollTarget', targetUrl.hash);
          } catch (_) {}
        }

        const destination = targetUrl.hash
          ? targetUrl.href.slice(0, targetUrl.href.indexOf('#'))
          : targetUrl.href;

        document.body.classList.add('is-page-leaving');
        setTimeout(() => {
          window.location.href = destination;
        }, 230);
      });
    });
  })();

  // 18. Mobile Navigation Drawer
  (() => {
    const toggle = document.getElementById('js-mobile-nav-toggle');
    const drawer = document.getElementById('js-mobile-drawer');
    if (!toggle || !drawer) return;

    const closeDrawer = () => {
      toggle.classList.remove('is-open');
      drawer.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
    };

    toggle.addEventListener('click', () => {
      const isOpen = !drawer.classList.contains('is-open');
      toggle.classList.toggle('is-open', isOpen);
      drawer.classList.toggle('is-open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });
  })();

  // 19. Global GSAP Scroll Reveals & Magnetic CTA Polish
  (() => {
    if (!window.gsap || !window.ScrollTrigger || prefersReducedMotion) return;

    const revealGroups = [
      { selector: '[data-gsap-reveal]', y: 24, stagger: 0.08 },
      { selector: '.work-section .work-card', y: 28, stagger: 0.08 },
      { selector: '.benefits-section .benefit-card', y: 26, stagger: 0.1 },
      { selector: '.projects-page__card', y: 28, stagger: 0.08 },
      { selector: '.footer__card-wrapper', y: 24, stagger: 0 }
    ];

    revealGroups.forEach(({ selector, y, stagger }) => {
      const nodes = Array.from(document.querySelectorAll(selector));
      if (!nodes.length) return;

      ScrollTrigger.batch(nodes, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { opacity: 0, y },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger,
              ease: 'power3.out',
              clearProps: 'transform,opacity'
            }
          );
        }
      });
    });

    // Subtle magnetic hover for fine pointers
    if (window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('.site-header_cta, .work-section_all-btn, .contact-submit-btn').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
          const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
          gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
        });
        btn.addEventListener('mouseleave', () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
        });
      });
    }
  })();

  // 20. PROJECTS PAGE — FILTER TABS, PER-CARD TABS & INTERACTIVE CASE STUDY MODAL
  (() => {
    const projectsPage = document.querySelector('#projects-page');
    if (!projectsPage) return;

    const filterButtons = Array.from(projectsPage.querySelectorAll('[data-projects-filter]'));
    const projectCards = Array.from(projectsPage.querySelectorAll('[data-projects-category]'));

    function setProjectFilter(filter, animate = true) {
      filterButtons.forEach((button) => {
        const isActive = button.dataset.projectsFilter === filter;
        button.classList.toggle('projects-page__filter--active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });

      const visibleCards = [];
      projectCards.forEach((card) => {
        const shouldShow = filter === 'all' || card.dataset.projectsCategory === filter;
        card.classList.toggle('projects-page__card--hidden', !shouldShow);
        card.setAttribute('aria-hidden', String(!shouldShow));
        if (shouldShow) visibleCards.push(card);
      });

      if (animate && window.gsap && !prefersReducedMotion && visibleCards.length) {
        gsap.fromTo(
          visibleCards,
          { opacity: 0, y: 18, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform'
          }
        );
      }

      if (window.ScrollTrigger) {
        ScrollTrigger.refresh();
      }
    }

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        setProjectFilter(button.dataset.projectsFilter, true);
      });
    });

    setProjectFilter('all', false);

    // Per-card interactive detail tabs
    projectCards.forEach((card) => {
      const tabs = Array.from(card.querySelectorAll('.card-tab'));
      const panels = Array.from(card.querySelectorAll('.card-tab-panel'));

      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.getAttribute('data-card-tab');
          tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
          panels.forEach((p) => p.classList.toggle('is-active', p.getAttribute('data-card-panel') === target));
        });
      });

      // Subtle cursor spotlight like Home work cards
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });

    // Case Study Data sourced from the 6 client sites
    const PROJECT_DATA = {
      etoile: {
        title: 'Étoile Milano',
        category: 'Custom Theme',
        client: 'Luxury Jewelry · Milan',
        domain: 'etoilemilano.com',
        url: 'https://etoilemilano.com',
        year: '2026',
        img: './assets/images/EtoileMilano.png',
        mobileImg: './assets/images/mobile/Etoiel-Mobile.png',
        kpiVal: 'OS 2.0',
        kpiLbl: 'Bespoke Jewelry UX',
        summary:
          'A luxury Shopify storefront crafted for Étoile Milano’s lab-grown gemstone and VVS moissanite collection ("The Jewelry Revolution") — balancing high-fashion editorial imagery with seamless multi-attribute variant selectors.',
        tabs: {
          highlights: [
            'Custom stone cut, carat weight, metal finish, and ring-size selectors across rings, necklaces, and earrings',
            'Three-column split editorial hero pairing velvet box staging with model lookbook photography',
            'Top seasonal promotion announcement bar with clean slide-out cart drawer'
          ],
          architecture: [
            'Modular Shopify Online Store 2.0 JSON templates & schema-driven custom sections',
            'Vanilla JavaScript variant matrix resolving SKU availability and pricing without page reloads',
            'Responsive image art direction with optimized srcset breakpoints'
          ],
          outcome: [
            'Elevated brand perception matching fine European jewelry houses',
            'Faster path from lookbook inspiration to configured ring-size add-to-cart',
            'Self-editable merchandising sections for seasonal drops'
          ]
        },
        tags: ['Shopify Liquid 2.0', 'Custom Variant Matrix', 'Editorial Hero', 'Mobile Lookbook']
      },
      fenvio: {
        title: 'FENVIO',
        category: 'Store Redesign',
        client: 'Beauty & VIP Membership',
        domain: 'fenvio.com',
        url: 'https://fenvio.com',
        year: '2026',
        img: './assets/images/FenvioStore.png',
        mobileImg: './assets/images/mobile/FenvioMobile.png',
        kpiVal: '~80% Off',
        kpiLbl: 'VIP Credit Engine',
        summary:
          'A complete storefront redesign for Fenvio featuring custom customer-tag Liquid logic that dynamically switches between VIP Member credit pricing (~80% savings) and Non-VIP retail bundles across collections, product pages, and cart.',
        tabs: {
          highlights: [
            'Real-time customer-tag pricing switch rendering VIP Member vs. Non-VIP bundle tiers',
            'Dedicated VIP Member Access portal with dual "Log In to VIP Store" and "Become a VIP" pathways',
            'Custom AJAX slide cart showing live member credit deductions and bundle savings'
          ],
          architecture: [
            'Liquid customer-tag conditional rendering across collection grids, PDPs, and cart JSON',
            'Single-catalog SKU mapping preventing duplicate product maintenance overhead',
            'Zero-reload AJAX Cart API drawer with instant tier recalculation'
          ],
          outcome: [
            'Clear visual distinction between retail shoppers and VIP club members',
            'Frictionless member login and monthly credit redemption experience',
            'Higher perceived membership value driving recurring retention'
          ]
        },
        tags: ['Customer-Tag Logic', 'AJAX Slide Cart', 'VIP Portal UX', 'Store Redesign']
      },
      aubeauty: {
        title: 'AU Beauty Bazaar',
        category: 'Custom Theme',
        client: 'K-Beauty · Australia',
        domain: 'aubeautybazaar.com',
        url: 'https://aubeautybazaar.com',
        year: '2026',
        img: './assets/images/aubeauty-display.png',
        mobileImg: './assets/images/mobile/Au-Mobile.png',
        kpiVal: 'K-Routine',
        kpiLbl: 'Bundle Discovery UX',
        summary:
          'An Australian Korean skincare, makeup, and haircare destination ("Your Glow Journey Starts Here") combining multi-brand catalog discovery with curated bundled sets and clinical ingredient callouts.',
        tabs: {
          highlights: [
            'Multi-category mega navigation (New Arrivals, Best Sellers, Brands, Skincare, Makeup, Haircare, K-Routine)',
            'Interactive hero carousel spotlighting clinical skin benefits alongside direct "Shop Now" and "Bundled Sets" CTAs',
            'Integrated loyalty rewards, gift cards, wishlist, and predictive live catalog search'
          ],
          architecture: [
            'Custom Shopify OS 2.0 theme sections tailored for multi-brand beauty merchandising',
            'Predictive search bar with instant SKU & brand filtering',
            'Bundle upsell components and third-party rewards app integration'
          ],
          outcome: [
            'Streamlined skincare routine building across dozens of curated K-beauty brands',
            'Prominent Bundled Sets entry point designed to lift Average Order Value',
            'Clean, luminous clinical aesthetic optimized for mobile beauty shoppers'
          ]
        },
        tags: ['Custom Theme', 'Bundle Upsells', 'Mega Menu', 'App Integrations']
      },
      reprime: {
        title: 'rePrime',
        category: 'Custom Theme',
        client: 'Health & Supplements',
        domain: 'reprime.com',
        url: '#',
        year: '2026',
        img: './assets/images/re.png',
        mobileImg: './assets/images/mobile/reprime-mobile.png',
        kpiVal: '4.9★ (6k+)',
        kpiLbl: 'High-Converting PDP',
        summary:
          'A conversion-engineered supplement storefront for rePrime Mega-Antioxidant — built around a 180-Day Guarantee, 6-pillar clinical benefit grid, scarcity meter, and 3-tier bundle & free-trial offer selector.',
        tabs: {
          highlights: [
            'Interactive 3-tier offer cards: "Try One For Free", "Buy Two, Get One Free (Save 75%)", and "Buy Three, Get Two Free (Save 77%)"',
            'Verified 4.9★ rating badge (6,017+ reviews), Supplement Facts modal, and 87% Sold urgency bar',
            'Six-icon antioxidant & cellular health benefit grid above the offer stack'
          ],
          architecture: [
            'Custom PDP bundle & subscription selector wired directly to Shopify Cart / Checkout',
            'Modular metafield-driven Supplement Facts and ingredient comparison blocks',
            'Lightweight vanilla JS state management for instant tier switching'
          ],
          outcome: [
            'Built specifically for high-intent paid traffic and multi-bottle AOV expansion',
            'Clear "Most Popular" and "Best Value" anchoring to guide customer selection',
            'Trust-first above-the-fold layout combining guarantee badge and social proof'
          ]
        },
        tags: ['Subscription Flow', 'Tiered Bundles', 'CRO PDP', 'Metafields']
      },
      sports: {
        title: 'Sports by Sager',
        category: 'Performance & CRO',
        client: 'Sports & Outdoor Gear',
        domain: 'sportsbysager.com',
        url: 'https://sportsbysager.com',
        year: '2026',
        img: './assets/images/SBSStore.png',
        mobileImg: './assets/images/mobile/SBS-Mobile.png',
        kpiVal: '68 → 80+',
        kpiLbl: 'Google PageSpeed',
        summary:
          'Comprehensive storefront performance and CRO engineering for a heritage outdoor gear retailer ("Upgrade the Everyday — Trusted since 2002") — pushing Google PageSpeed from 68 to 80+ across heavy catalog pages.',
        tabs: {
          highlights: [
            'Lifted Google PageSpeed performance score from 68 to 80+ on live catalog & product templates',
            'Prominent predictive search bar ("Search Products, Brands & Gear...") and 2-day shipping announcement strip',
            'Refined dual-CTA outdoor hero hierarchy ("Explore the Collection" / "Shop Field-Tested Favorites")'
          ],
          architecture: [
            'Deferred non-critical third-party scripts and eliminated render-blocking CSS/JS bundles',
            'Refactored nested Liquid collection loops and reduced DOM node depth',
            'Implemented fetchpriority="high" on LCP hero banners and lazy-loading below the fold'
          ],
          outcome: [
            'Measurably faster Largest Contentful Paint (LCP) and smoother mobile scrolling',
            'Reduced main-thread blocking time across Men’s, Women’s, Sports, and Outlet pages',
            'Higher search discoverability for multi-brand outdoor equipment'
          ]
        },
        tags: ['Speed 68 → 80+', 'Core Web Vitals', 'Script Deferral', 'Liquid Refactor']
      },
      heaters: {
        title: 'Heaters Vintage',
        category: 'Store Redesign',
        client: 'Curated Vintage Apparel',
        domain: 'heatersvintage.com',
        url: 'https://heatersvintage.com',
        year: '2026',
        img: './assets/images/heaterss.png',
        mobileImg: './assets/images/mobile/Heaters-MobileModifeid.png',
        kpiVal: 'Drop UX',
        kpiLbl: 'Fast 1-of-1 Catalog',
        summary:
          'A fast, drop-ready redesign for Heaters Vintage streetwear and surfwear ("Vintage Drop Is Live") — engineered for rapid weekly releases, clean flat-lay merchandising, and streamlined collection browsing.',
        tabs: {
          highlights: [
            'Three-panel flat-lay editorial hero with crisp "Shop Collection" focal CTA',
            'Free Shipping on orders $20+ interactive announcement bar and custom hanger-rack navigation icons',
            'Optimized high-SKU 1-of-1 vintage collection filtering and quick-view browsing'
          ],
          architecture: [
            'Custom Shopify theme refinement with progressive image loading for dense drop grids',
            'Optimized collection pagination and mobile filter drawers',
            'Clean responsive header preserving brand wordmark prominence'
          ],
          outcome: [
            'Smoother browsing during high-traffic vintage drops without image lag',
            'Clearer shipping incentive visibility increasing multi-item cart adds',
            'Cohesive streetwear aesthetic across desktop and mobile'
          ]
        },
        tags: ['Store Redesign', 'Catalog Optimization', 'Drop UX', 'Lazy Loading']
      }
    };

    // Case Study Modal Logic
    const modal = document.getElementById('js-project-modal');
    const modalBackdrop = document.getElementById('js-modal-backdrop');
    const modalClose = document.getElementById('js-modal-close');
    const modalStage = document.getElementById('js-modal-stage');
    const viewportBtns = Array.from(document.querySelectorAll('.viewport-btn'));
    const modalTabs = Array.from(document.querySelectorAll('.modal-tab'));

    let currentProject = null;
    let currentModalTab = 'highlights';

    function renderModalList() {
      if (!currentProject) return;
      const listEl = document.getElementById('js-modal-list');
      const items = currentProject.tabs[currentModalTab] || [];
      listEl.innerHTML = items.map((item) => `<li>${item}</li>`).join('');
    }

    function openProjectModal(projectId) {
      const data = PROJECT_DATA[projectId];
      if (!data || !modal) return;
      currentProject = data;
      currentModalTab = 'highlights';

      document.getElementById('js-modal-category').textContent = data.category;
      document.getElementById('js-modal-domain').textContent = data.domain;
      document.getElementById('js-modal-url').textContent = data.url;
      document.getElementById('js-modal-year').textContent = data.year;
      const modalImgEl = document.getElementById('js-modal-img');
      modalImgEl.onerror = () => {
        if (currentProject && modalImgEl.src !== currentProject.img) {
          modalImgEl.src = currentProject.img;
        }
      };
      modalImgEl.src = data.img;
      modalImgEl.alt = `${data.title} storefront desktop screenshot`;
      document.getElementById('js-modal-client').textContent = data.client;
      document.getElementById('js-modal-title').textContent = data.title;
      document.getElementById('js-modal-kpi-val').textContent = data.kpiVal;
      document.getElementById('js-modal-kpi-lbl').textContent = data.kpiLbl;
      document.getElementById('js-modal-summary').textContent = data.summary;
      document.getElementById('js-modal-tags').innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
      document.getElementById('js-modal-live-link').href = data.url;
      document.getElementById('js-modal-contact-link').href = `./contact.html?project=${encodeURIComponent(data.title)}`;

      modalTabs.forEach((tab) => {
        tab.classList.toggle('is-active', tab.dataset.modalTab === 'highlights');
      });
      if (modalStage) modalStage.setAttribute('data-viewport', 'desktop');
      viewportBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.viewport === 'desktop'));

      renderModalList();

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lenisInstance) lenisInstance.stop();
    }

    function closeProjectModal() {
      if (!modal || !modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lenisInstance) lenisInstance.start();
    }

    projectCards.forEach((card) => {
      const id = card.getAttribute('data-project-id');
      card.querySelectorAll('.js-open-project').forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          openProjectModal(id);
        });
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProjectModal(id);
          }
        });
      });
    });

    viewportBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const vp = btn.dataset.viewport;
        viewportBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (modalStage) modalStage.setAttribute('data-viewport', vp);
        if (currentProject) {
          const modalImgEl = document.getElementById('js-modal-img');
          const nextSrc = vp === 'mobile' && currentProject.mobileImg ? currentProject.mobileImg : currentProject.img;
          modalImgEl.src = nextSrc;
          modalImgEl.alt = `${currentProject.title} storefront ${vp} screenshot`;
        }
      });
    });

    modalTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        currentModalTab = tab.dataset.modalTab;
        modalTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        renderModalList();
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeProjectModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeProjectModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });
  })();

  // 21. CONTACT PAGE — FORM VALIDATION, SCOPE PILLS, REAL SUBMISSION & 3D TILT
  (() => {
    const form = document.getElementById('js-contact-form');
    if (!form) return;

    // 1. Optional Web3Forms key (instant free key at https://web3forms.com — works on localhost & live)
    const WEB3FORMS_ACCESS_KEY = '';
    // 2. FormSubmit recipient email (requires http:// or https:// + one-time email activation)
    const CONTACT_RECIPIENT_EMAIL = 'kapoorsahil787@gmail.com';

    const scopePills = Array.from(document.querySelectorAll('.contact-scope-pill'));
    const scopeInput = document.getElementById('js-scope-input');
    const countrySelect = document.getElementById('contact-country');
    const phoneInput = document.getElementById('contact-phone');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const messageInput = document.getElementById('contact-message');
    const submitBtn = document.getElementById('js-contact-submit');
    const feedbackEl = document.getElementById('js-contact-feedback');
    const copyEmailBtn = document.getElementById('js-copy-email');
    const tiltCard = document.getElementById('js-contact-tilt');

    // Prefill from ?project=... query param if arriving from Projects page
    const params = new URLSearchParams(window.location.search);
    const refProject = params.get('project');
    if (refProject && messageInput && !messageInput.value) {
      messageInput.value = `Hi Sahil, I'm interested in building a Shopify store similar to ${refProject}.`;
    }

    // Scope selector pills
    scopePills.forEach((pill) => {
      pill.addEventListener('click', () => {
        scopePills.forEach((p) => p.classList.toggle('is-active', p === pill));
        if (scopeInput) scopeInput.value = pill.dataset.scope;
      });
    });

    // Update phone placeholder when country changes
    if (countrySelect && phoneInput) {
      countrySelect.addEventListener('change', () => {
        const selectedOption = countrySelect.options[countrySelect.selectedIndex];
        const dial = selectedOption ? selectedOption.getAttribute('data-dial') : '';
        if (dial && dial !== '+') {
          phoneInput.placeholder = `${dial} 98765 43210`;
        } else {
          phoneInput.placeholder = '+1 (555) 234-5678';
        }
      });
    }

    // Direct email copy
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', async () => {
        const emailText = document.getElementById('js-direct-email')?.textContent?.trim() || 'kapoorsahil787@gmail.com';
        try {
          await navigator.clipboard.writeText(emailText);
          copyEmailBtn.classList.add('is-copied');
          copyEmailBtn.querySelector('span').textContent = 'Copied ✓';
          setTimeout(() => {
            copyEmailBtn.classList.remove('is-copied');
            copyEmailBtn.querySelector('span').textContent = 'Copy email';
          }, 2200);
        } catch (_) {
          window.location.href = `mailto:${emailText}`;
        }
      });
    }

    // Subtle 3D tilt on the Shopify showcase card
    if (tiltCard && window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
      tiltCard.addEventListener('mousemove', (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
        const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
        tiltCard.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      tiltCard.addEventListener('mouseleave', () => {
        tiltCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
      });
    }

    function setFieldError(inputEl, errId, msg) {
      const field = inputEl.closest('.contact-field');
      const errEl = document.getElementById(errId);
      if (field) field.classList.toggle('has-error', Boolean(msg));
      if (errEl) errEl.textContent = msg || '';
      return !msg;
    }

    // Live error clearing
    [
      [nameInput, 'err-name'],
      [emailInput, 'err-email'],
      [phoneInput, 'err-phone'],
      [countrySelect, 'err-country']
    ].forEach(([el, errId]) => {
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => setFieldError(el, errId, ''));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (feedbackEl) {
        feedbackEl.hidden = true;
        feedbackEl.classList.remove('is-success', 'is-error');
      }

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const countryVal = countrySelect.value.trim();
      const scopeVal = scopeInput ? scopeInput.value : 'Custom Shopify Theme';
      const msgVal = messageInput ? messageInput.value.trim() : '';

      let valid = true;
      if (!nameVal || nameVal.length < 2) {
        valid = setFieldError(nameInput, 'err-name', 'Please enter your full name.') && valid;
      } else {
        setFieldError(nameInput, 'err-name', '');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        valid = setFieldError(emailInput, 'err-email', 'Please enter a valid email address.') && valid;
      } else {
        setFieldError(emailInput, 'err-email', '');
      }

      if (!countryVal) {
        valid = setFieldError(countrySelect, 'err-country', 'Please select your country.') && valid;
      } else {
        setFieldError(countrySelect, 'err-country', '');
      }

      const phoneDigits = phoneVal.replace(/\D/g, '');
      if (phoneDigits.length < 6) {
        valid = setFieldError(phoneInput, 'err-phone', 'Please enter a valid phone number.') && valid;
      } else {
        setFieldError(phoneInput, 'err-phone', '');
      }

      if (!valid) return;

      const btnLabel = submitBtn?.querySelector('.contact-submit-btn__text');
      const originalBtnText = btnLabel ? btnLabel.textContent : 'Contact';
      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = 'Sending...';

      const showFeedback = (type, text) => {
        if (!feedbackEl) return;
        feedbackEl.classList.remove('is-success', 'is-error');
        feedbackEl.classList.add(type === 'success' ? 'is-success' : 'is-error');
        feedbackEl.textContent = text;
        feedbackEl.hidden = false;
        if (window.gsap && !prefersReducedMotion) {
          gsap.fromTo(feedbackEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
        }
      };

      const resetContactForm = () => {
        form.reset();
        const defaultScope = scopePills[0]?.dataset.scope || 'Custom Shopify Theme';
        scopePills.forEach((p, idx) => p.classList.toggle('is-active', idx === 0));
        if (scopeInput) scopeInput.value = defaultScope;
        if (phoneInput) phoneInput.placeholder = '+1 (555) 234-5678';
      };

      if (!WEB3FORMS_ACCESS_KEY && window.location.protocol === 'file:') {
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = originalBtnText;
        showFeedback(
          'error',
          'You opened this page as a local file (file://). Run it via Live Server / http://localhost or deploy it so emails can be delivered to kapoorsahil787@gmail.com.'
        );
        return;
      }

      try {
        if (WEB3FORMS_ACCESS_KEY) {
          const w3Response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify({
              access_key: WEB3FORMS_ACCESS_KEY,
              subject: `New Portfolio Inquiry: ${scopeVal} (${nameVal})`,
              from_name: nameVal,
              replyto: emailVal,
              name: nameVal,
              email: emailVal,
              country: countryVal,
              phone: phoneVal,
              project_focus: scopeVal,
              message: msgVal || 'No additional brief provided.'
            })
          });
          const w3Result = await w3Response.json().catch(() => ({}));
          if (!w3Response.ok || !w3Result.success) {
            throw new Error(w3Result.message || 'Could not send right now. Please try again.');
          }
          resetContactForm();
          showFeedback('success', '✓ Your message has been sent. I’ll reply within 24 hours.');
          return;
        }

        const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_RECIPIENT_EMAIL)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            _subject: `New Portfolio Inquiry: ${scopeVal} (${nameVal})`,
            _captcha: 'false',
            _template: 'table',
            _replyto: emailVal,
            name: nameVal,
            email: emailVal,
            country: countryVal,
            phone: phoneVal,
            project_focus: scopeVal,
            message: msgVal || 'No additional brief provided.'
          })
        });

        const result = await response.json().catch(() => ({}));
        const isOk = response.ok && (result.success === true || result.success === 'true');

        if (!isOk) {
          const msg = result.message || 'Could not send right now. Please try again in a moment.';
          if (/activat/i.test(msg)) {
            if (feedbackEl) {
              feedbackEl.classList.remove('is-success', 'is-error');
              feedbackEl.classList.add('is-error');
              feedbackEl.innerHTML = `
                <span>
                  FormSubmit needs a one-time activation: check <strong>kapoorsahil787@gmail.com</strong> (including Spam) or
                  <button type="button" id="js-force-activate" style="text-decoration:underline;background:none;border:none;color:inherit;font-weight:700;cursor:pointer;padding:0;">click here to send activation link</button>.
                </span>
              `;
              feedbackEl.hidden = false;
              const actBtn = document.getElementById('js-force-activate');
              if (actBtn) {
                actBtn.addEventListener('click', () => {
                  form.target = '_blank';
                  form.submit();
                  form.removeAttribute('target');
                });
              }
            }
            return;
          }
          throw new Error(msg);
        }

        resetContactForm();
        showFeedback('success', '✓ Your message has been sent. I’ll reply within 24 hours.');
      } catch (err) {
        showFeedback('error', err?.message || 'Could not send right now. Please try again in a moment.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = originalBtnText;
      }
    });
  })();

  // 22. THREE.JS — LOW-OPACITY SCROLL SPHERES + PIXEL DISTORTION + CONTACT SPHERE
  (() => {
    if (typeof THREE === 'undefined' || prefersReducedMotion) return;

    // Optional custom .glb path if you want to load a custom model on the Contact page
    const CUSTOM_3D_MODEL_URL = '';

    // Shared helper: loads user's flowing smoke image texture (with procedural smoke CanvasTexture fallback for file://)
    function createSphereImageTexture(rendererRef, onReady) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');

      const g = ctx.createRadialGradient(220, 180, 25, 256, 256, 300);
      g.addColorStop(0, '#dbeafe');
      g.addColorStop(0.28, '#38bdf8');
      g.addColorStop(0.58, '#0f172a');
      g.addColorStop(1, '#05070a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);

      // Flowing smoke waves matching elegant_flowing_smoke_more_motion.webp
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 120 + i * 52);
        ctx.bezierCurveTo(160, 40 + i * 48, 340, 290 + i * 24, 512, 160 + i * 46);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(186, 230, 253, 0.35)' : 'rgba(56, 189, 248, 0.25)';
        ctx.lineWidth = 14 - i * 1.5;
        ctx.stroke();
      }

      const fallbackTex = new THREE.CanvasTexture(c);
      fallbackTex.wrapS = THREE.RepeatWrapping;
      fallbackTex.wrapT = THREE.ClampToEdgeWrapping;
      if (onReady) onReady(fallbackTex);

      // Upgrade to user's actual .webp texture when served over HTTP
      const img = new Image();
      img.onload = () => {
        try {
          const tex = new THREE.Texture(img);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.needsUpdate = true;
          // Test WebGL upload safety before applying
          const testGl = rendererRef.getContext();
          if (testGl) {
            if (onReady) onReady(tex);
          }
        } catch (_) {
          // Keep procedural fallback texture
        }
      };
      img.src = './assets/images/elegant_flowing_smoke_more_motion.webp';
      return fallbackTex;
    }

    // A. Pixel Distortion / RGB Glitch Shader (Yuri Artiukh DataTexture GLSL Shader)
    function initPixelDistortion() {
      const targets = [
        ...document.querySelectorAll('.hero-section_image-wrapper'),
        ...document.querySelectorAll('.about-me')
      ];
      if (!targets.length) return;

      const vertexShader = `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `;

      const fragmentShader = `
        uniform sampler2D uTexture;
        uniform sampler2D uDataTexture;
        uniform vec4 uResolution;
        uniform float uGlitchBoost;
        varying vec2 vUv;

        void main() {
          vec2 newUV = (vUv - vec2(0.5)) * uResolution.zw + vec2(0.5);
          vec4 offset = texture2D(uDataTexture, vUv);

          // Decode velocity centered around 0.5 (128/255)
          vec2 disp = (offset.rg - 0.5) * 0.14;
          vec2 uvDistorted = newUV - disp;

          // Subtle RGB chromatic glitch split proportional to pixel velocity
          float shift = (abs(disp.x) + abs(disp.y)) * (0.45 + uGlitchBoost);
          float r = texture2D(uTexture, uvDistorted + vec2(shift, 0.0)).r;
          float g = texture2D(uTexture, uvDistorted).g;
          float b = texture2D(uTexture, uvDistorted - vec2(shift, 0.0)).b;
          float a = texture2D(uTexture, uvDistorted).a;

          gl_FragColor = vec4(r, g, b, a);
        }
      `;

      targets.forEach((host) => {
        const img = host.querySelector('img');
        if (!img) return;
        host.classList.add('pixel-distortion-host');

        const setupGlslForImage = () => {
          const w = host.clientWidth || img.clientWidth;
          const h = host.clientHeight || img.clientHeight;
          if (!w || !h) return;

          let renderer;
          try {
            renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
          } catch (_) {
            enableFallbackGlitch(host);
            return;
          }

          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h);
          renderer.domElement.className = 'pixel-distortion-canvas';

          const texture = new THREE.Texture(img);
          texture.minFilter = THREE.LinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.needsUpdate = true;

          // Verify texture upload works (file:// strict CORS fallback guard)
          const gl = renderer.getContext();
          const scene = new THREE.Scene();
          const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1);

          const grid = 26;
          const size = grid * grid;
          const data = new Uint8Array(4 * size);
          for (let i = 0; i < size; i++) {
            data[i * 4] = 128;
            data[i * 4 + 1] = 128;
            data[i * 4 + 2] = 0;
            data[i * 4 + 3] = 255;
          }
          const dataTexture = new THREE.DataTexture(data, grid, grid, THREE.RGBAFormat, THREE.UnsignedByteType);
          dataTexture.minFilter = THREE.NearestFilter;
          dataTexture.magFilter = THREE.NearestFilter;
          dataTexture.needsUpdate = true;

          const imgAspect = (img.naturalHeight || h) / (img.naturalWidth || w);
          const calcRes = (cw, ch) => {
            let a1 = 1;
            let a2 = 1;
            if (ch / cw > imgAspect) {
              a1 = (cw / ch) * imgAspect;
            } else {
              a2 = ch / cw / imgAspect;
            }
            return new THREE.Vector4(cw, ch, a1, a2);
          };

          const material = new THREE.ShaderMaterial({
            uniforms: {
              uTexture: { value: texture },
              uDataTexture: { value: dataTexture },
              uResolution: { value: calcRes(w, h) },
              uGlitchBoost: { value: 0.25 }
            },
            vertexShader,
            fragmentShader,
            transparent: true
          });

          const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
          scene.add(quad);

          // Test first render to detect file:// tainted SecurityError
          try {
            renderer.render(scene, camera);
            if (gl.getError() !== gl.NO_ERROR) {
              throw new Error('WebGL texture error');
            }
          } catch (_) {
            renderer.dispose();
            enableFallbackGlitch(host);
            return;
          }

          host.appendChild(renderer.domElement);
          host.classList.add('is-webgl-ready');

          const mouse = { x: 0.5, y: 0.5, prevX: 0.5, prevY: 0.5, vX: 0, vY: 0 };

          host.addEventListener(
            'pointermove',
            (e) => {
              const rect = host.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width;
              const ny = 1 - (e.clientY - rect.top) / rect.height;
              mouse.vX = (nx - mouse.prevX) * 2.2;
              mouse.vY = (ny - mouse.prevY) * 2.2;
              mouse.prevX = nx;
              mouse.prevY = ny;
              mouse.x = nx;
              mouse.y = ny;
            },
            { passive: true }
          );

          window.addEventListener(
            'resize',
            () => {
              const nw = host.clientWidth;
              const nh = host.clientHeight;
              if (!nw || !nh) return;
              renderer.setSize(nw, nh);
              material.uniforms.uResolution.value = calcRes(nw, nh);
            },
            { passive: true }
          );

          const relaxation = 0.9;
          const mouseRadius = 0.22;
          const strength = 0.48;
          const floatState = new Float32Array(size * 2);

          const step = () => {
            if (!document.hidden) {
              for (let i = 0; i < size; i++) {
                floatState[i * 2] *= relaxation;
                floatState[i * 2 + 1] *= relaxation;
              }

              const gridMouseX = grid * mouse.x;
              const gridMouseY = grid * mouse.y;
              const maxDist = grid * mouseRadius;

              for (let i = 0; i < grid; i++) {
                for (let j = 0; j < grid; j++) {
                  const distSq = (gridMouseX - i) ** 2 + (gridMouseY - j) ** 2;
                  if (distSq < maxDist * maxDist) {
                    const idx = i + grid * j;
                    const power = Math.min(2.5, maxDist / Math.max(0.1, Math.sqrt(distSq)));
                    floatState[idx * 2] += strength * mouse.vX * power;
                    floatState[idx * 2 + 1] -= strength * mouse.vY * power;
                  }
                }
              }

              mouse.vX *= 0.88;
              mouse.vY *= 0.88;

              for (let i = 0; i < size; i++) {
                const vx = Math.max(-1, Math.min(1, floatState[i * 2]));
                const vy = Math.max(-1, Math.min(1, floatState[i * 2 + 1]));
                data[i * 4] = Math.round((vx * 0.5 + 0.5) * 255);
                data[i * 4 + 1] = Math.round((vy * 0.5 + 0.5) * 255);
              }

              dataTexture.needsUpdate = true;
              renderer.render(scene, camera);
            }
            requestAnimationFrame(step);
          };

          step();
        };

        if (img.complete && img.naturalWidth > 0) {
          setupGlslForImage();
        } else {
          img.addEventListener('load', setupGlslForImage, { once: true });
        }
      });

      function enableFallbackGlitch(host) {
        host.classList.add('is-glitch-fallback');
        host.addEventListener('pointerenter', () => {
          host.classList.remove('is-hovering');
          void host.offsetWidth;
          host.classList.add('is-hovering');
        });
        host.addEventListener('pointerleave', () => {
          host.classList.remove('is-hovering');
        });
      }
    }

    // C. Contact Page Interactive SphereGeometry Model (+ GLTF Loader ready)
    function initContactThree() {
      const container = document.getElementById('js-contact-three');
      if (!container) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      } catch (_) {
        return;
      }

      const width = container.clientWidth || 480;
      const height = container.clientHeight || 540;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 0, 6.8);

      const ambientLight = new THREE.AmbientLight(0xffffff, 1.05);
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
      keyLight.position.set(4.5, 6, 5);
      const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
      rimLight.position.set(-5, -3, 3.5);
      const emeraldLight = new THREE.PointLight(0x10b981, 0.9, 18);
      emeraldLight.position.set(2, -3, 4);
      scene.add(ambientLight, keyLight, rimLight, emeraldLight);

      const masterGroup = new THREE.Group();
      scene.add(masterGroup);

      // Main Three.js SphereGeometry textured with user's flowing smoke image
      const mainSphereMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.25,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
      });
      const mainSphere = new THREE.Mesh(new THREE.SphereGeometry(1.32, 64, 48), mainSphereMat);
      masterGroup.add(mainSphere);

      createSphereImageTexture(renderer, (tex) => {
        mainSphereMat.map = tex;
        mainSphereMat.needsUpdate = true;
      });

      // Subtle Orbiting Micro-Spheres using SphereGeometry
      const satellites = [
        { r: 0.12, orbitR: 1.78, speed: 0.75, tilt: 0.45, color: 0x38bdf8, phase: 0 },
        { r: 0.09, orbitR: 1.62, speed: -0.95, tilt: -0.65, color: 0x10b981, phase: 2.1 },
        { r: 0.075, orbitR: 1.92, speed: 0.6, tilt: 1.05, color: 0xe2e8f0, phase: 4.2 }
      ].map((cfg) => {
        const satMat = new THREE.MeshStandardMaterial({
          color: cfg.color,
          metalness: 0.6,
          roughness: 0.2
        });
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(cfg.r, 24, 24), satMat);
        masterGroup.add(mesh);
        return { mesh, cfg };
      });

      if (CUSTOM_3D_MODEL_URL && typeof THREE.GLTFLoader === 'function') {
        const loader = new THREE.GLTFLoader();
        loader.load(
          CUSTOM_3D_MODEL_URL,
          (gltf) => {
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 3.2 / maxDim;
            model.scale.setScalar(scale);
            model.position.sub(center.multiplyScalar(scale));
            masterGroup.remove(mainSphere);
            masterGroup.add(model);
          },
          undefined,
          () => {}
        );
      }

      let hoverX = 0;
      let hoverY = 0;
      let dragVelX = 0;
      let dragVelY = 0;
      let isDragging = false;
      let prevPointerX = 0;
      let prevPointerY = 0;

      const parentCard = container.parentElement;
      if (parentCard) {
        parentCard.addEventListener(
          'pointermove',
          (e) => {
            const rect = parentCard.getBoundingClientRect();
            hoverX = (e.clientX - rect.left) / rect.width - 0.5;
            hoverY = (e.clientY - rect.top) / rect.height - 0.5;
            if (isDragging) {
              dragVelY += (e.clientX - prevPointerX) * 0.008;
              dragVelX += (e.clientY - prevPointerY) * 0.008;
              prevPointerX = e.clientX;
              prevPointerY = e.clientY;
            }
          },
          { passive: true }
        );
        parentCard.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button, a')) return;
          isDragging = true;
          prevPointerX = e.clientX;
          prevPointerY = e.clientY;
        });
        window.addEventListener('pointerup', () => {
          isDragging = false;
        });
      }

      window.addEventListener(
        'resize',
        () => {
          const w = container.clientWidth;
          const h = container.clientHeight;
          if (!w || !h) return;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        },
        { passive: true }
      );

      const clock = new THREE.Clock();
      const tick = () => {
        if (!document.hidden) {
          const t = clock.getElapsedTime();
          dragVelX *= 0.94;
          dragVelY *= 0.94;

          mainSphere.rotation.y = t * 0.22;
          mainSphere.rotation.x = Math.sin(t * 0.35) * 0.14;

          satellites.forEach(({ mesh, cfg }) => {
            const a = t * cfg.speed + cfg.phase;
            mesh.position.set(
              Math.cos(a) * cfg.orbitR,
              Math.sin(a) * cfg.orbitR * Math.sin(cfg.tilt),
              Math.sin(a) * cfg.orbitR * Math.cos(cfg.tilt)
            );
          });

          masterGroup.rotation.y += (hoverX * 0.85 - masterGroup.rotation.y) * 0.05 + dragVelY;
          masterGroup.rotation.x += (hoverY * 0.55 - masterGroup.rotation.x) * 0.05 + dragVelX;

          try {
            renderer.render(scene, camera);
          } catch (_) {
            mainSphereMat.map = null;
            mainSphereMat.color.setHex(0x1e293b);
            mainSphereMat.needsUpdate = true;
          }
        }
        requestAnimationFrame(tick);
      };
      tick();
    }

    initPixelDistortion();
    initContactThree();
  })();