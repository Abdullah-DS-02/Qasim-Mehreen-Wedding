(() => {
  const body = document.body;
  const doorStage = document.getElementById("door-stage");
  const openDoorBtn = document.getElementById("open-door-btn");
  const bismillahStage = document.getElementById("bismillah-stage");
  const invitationMain = document.getElementById("invitation-main");

  let isOpened = false;
  let hasEnteredMain = false;
  let autoEnterTimer = null;

  body.classList.add("locked");

  /* ---------------------------------------------------------
     Stage 1 -> Stage 2: Open Doors from Middle Outwards
     --------------------------------------------------------- */
  function openDoors() {
    if (isOpened) return;
    isOpened = true;

    doorStage.classList.add("is-opening");
    startHaloAnimation();

    // Activate Bismillah sanctuary immediately as the doors begin opening
    setTimeout(() => {
      bismillahStage.classList.add("is-active");
      bismillahStage.setAttribute("aria-hidden", "false");
    }, 100);

    // Clear door stage once the 2.1s slide finishes
    setTimeout(() => {
      doorStage.classList.add("is-done");
      doorStage.setAttribute("aria-hidden", "true");
    }, 2150);

    // Enter main wedding invitation right after the door slide & Bismillah reveal complete
    autoEnterTimer = setTimeout(() => {
      enterMainInvitation();
    }, 3800);
  }

  /* ---------------------------------------------------------
     Stage 2 -> Stage 3: Enter Full Wedding Website
     --------------------------------------------------------- */
  function enterMainInvitation() {
    if (hasEnteredMain) return;
    hasEnteredMain = true;
    if (autoEnterTimer) {
      clearTimeout(autoEnterTimer);
      autoEnterTimer = null;
    }

    doorStage.classList.add("is-done");
    doorStage.setAttribute("aria-hidden", "true");

    bismillahStage.classList.add("is-exiting");
    bismillahStage.setAttribute("aria-hidden", "true");
    stopHaloAnimation();

    invitationMain.classList.add("is-visible");
    invitationMain.setAttribute("aria-hidden", "false");
    body.classList.remove("locked");

    startCoupleTyping();
  }

  /* ---------------------------------------------------------
     Typing Text Animation for Groom & Bride Names
     --------------------------------------------------------- */
  function typeText(el, text, speedMs, onDone) {
    if (!el) {
      onDone?.();
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = text;
      onDone?.();
      return;
    }

    el.textContent = "";
    el.classList.add("is-typing");
    let idx = 0;

    function step() {
      idx += 1;
      el.textContent = text.slice(0, idx);
      if (idx < text.length) {
        setTimeout(step, speedMs);
      } else {
        setTimeout(() => {
          el.classList.remove("is-typing");
          onDone?.();
        }, 220);
      }
    }

    setTimeout(step, 280);
  }

  function startCoupleTyping() {
    const groomEl = document.getElementById("groom-name");
    const ampEl = document.getElementById("couple-amp");
    const brideEl = document.getElementById("bride-name");
    const groomText = groomEl?.dataset.text || "Muhammad Qasim";
    const brideText = brideEl?.dataset.text || "Mehreen Sadaf";

    typeText(groomEl, groomText, 72, () => {
      ampEl?.classList.add("is-shown");
      setTimeout(() => {
        typeText(brideEl, brideText, 75);
      }, 260);
    });
  }

  openDoorBtn?.addEventListener("click", openDoors);
  document.querySelectorAll(".door-panel").forEach((panel) => {
    panel.addEventListener("click", openDoors);
  });
  bismillahStage?.addEventListener("click", enterMainInvitation);

  /* ---------------------------------------------------------
     Live Wedding Countdown (Dec 24, 2026 20:00 PKT)
     --------------------------------------------------------- */
  const targetDate = new Date("2026-12-24T20:00:00+05:00").getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
    if (minsEl) minsEl.textContent = String(mins).padStart(2, "0");
    if (secsEl) secsEl.textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------
     Scroll Reveal Animation
     --------------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal-on-scroll");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-in-view"));
  }

  /* ---------------------------------------------------------
     Interactive RSVP Form
     --------------------------------------------------------- */
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpStatus = document.getElementById("rsvp-status");

  rsvpForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(rsvpForm);
    const name = (formData.get("name") || "Dear Guest").toString().trim();
    const guests = (formData.get("guests") || "1").toString();
    const selectedEvents = formData.getAll("events").map(String);

    if (selectedEvents.length === 0) {
      rsvpStatus.textContent = "Please select at least one wedding event to attend.";
      return;
    }

    rsvpStatus.textContent = `JazakAllahu Khayran, ${name}! Your blessings and attendance for ${guests} guest(s) (${selectedEvents.join(", ")}) have been recorded.`;
    rsvpForm.reset();
  });

  /* ---------------------------------------------------------
     Golden Circular Comet-Flash Halo Animation (strictly around Bismillah)
     --------------------------------------------------------- */
  const haloCanvas = document.getElementById("halo-canvas");
  const haloCtx = haloCanvas?.getContext("2d");
  const bismillahFrame = document.querySelector(".bismillah-frame");
  const bismillahBox = document.querySelector(".bismillah-calligraphy-box");
  let haloRafId = null;
  let haloComets = [];

  function initHaloMetrics() {
    if (!haloCanvas || !bismillahFrame) return null;
    const frameRect = bismillahFrame.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    haloCanvas.width = Math.max(1, Math.floor(frameRect.width * dpr));
    haloCanvas.height = Math.max(1, Math.floor(frameRect.height * dpr));
    haloCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);

    let cx = frameRect.width * 0.5;
    let cy = frameRect.height * 0.45;
    let innerR = Math.min(frameRect.width, frameRect.height) * 0.34;

    if (bismillahBox) {
      const boxRect = bismillahBox.getBoundingClientRect();
      if (boxRect.width > 0 && boxRect.height > 0) {
        cx = boxRect.left - frameRect.left + boxRect.width * 0.5;
        cy = boxRect.top - frameRect.top + boxRect.height * 0.48;
        innerR = Math.max(boxRect.width, boxRect.height) * 0.52;
      }
    }

    return { width: frameRect.width, height: frameRect.height, cx, cy, innerR };
  }

  function createHaloComets() {
    // Long golden flash arcs: bright/large circular head at the front, tapering and dimming toward the back
    haloComets = [
      {
        angle: -Math.PI * 0.65,
        speed: 0.0085,
        trailArc: Math.PI * 0.85,
        radiusOffset: 16,
        headSize: 12,
        maxWidth: 6.5,
      },
      {
        angle: Math.PI * 0.35,
        speed: 0.0085,
        trailArc: Math.PI * 0.72,
        radiusOffset: 24,
        headSize: 10,
        maxWidth: 5,
      },
      {
        angle: Math.PI * 0.9,
        speed: 0.0065,
        trailArc: Math.PI * 0.58,
        radiusOffset: 34,
        headSize: 8.5,
        maxWidth: 4,
      },
      {
        angle: -Math.PI * 0.15,
        speed: 0.0075,
        trailArc: Math.PI * 0.66,
        radiusOffset: 28,
        headSize: 9.5,
        maxWidth: 4.5,
      },
    ];
  }

  function drawLeadingCircle(ctx, x, y, size, alpha) {
    // Soft outer golden halo
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 2.1);
    glow.addColorStop(0, `rgba(255, 255, 245, ${alpha})`);
    glow.addColorStop(0.32, `rgba(255, 234, 158, ${alpha * 0.9})`);
    glow.addColorStop(0.68, `rgba(242, 196, 88, ${alpha * 0.35})`);
    glow.addColorStop(1, "rgba(242, 196, 88, 0)");

    ctx.beginPath();
    ctx.arc(x, y, size * 2.1, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();

    // Crisp circular leading orb
    ctx.beginPath();
    ctx.arc(x, y, size * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 252, 235, ${alpha})`;
    ctx.fill();
  }

  function startHaloAnimation() {
    if (
      !haloCanvas ||
      !haloCtx ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    stopHaloAnimation();
    createHaloComets();

    function renderHalo() {
      const metrics = initHaloMetrics();
      if (!metrics) return;

      const { width, height, cx, cy, innerR } = metrics;
      haloCtx.clearRect(0, 0, width, height);

      for (const comet of haloComets) {
        comet.angle += comet.speed;
        const r = innerR + comet.radiusOffset;
        const segments = 46;

        // Draw long tapered tail from dim back (i=0) to bright large front (i=segments)
        for (let i = 0; i < segments; i++) {
          const t0 = i / segments;
          const t1 = (i + 1) / segments;
          const a0 = comet.angle - comet.trailArc * (1 - t0);
          const a1 = comet.angle - comet.trailArc * (1 - t1);

          const x0 = cx + Math.cos(a0) * r;
          const y0 = cy + Math.sin(a0) * r;
          const x1 = cx + Math.cos(a1) * r;
          const y1 = cy + Math.sin(a1) * r;

          // Smooth exponential fade & taper: dim thin back -> bright thick front
          const ease = Math.pow(t1, 1.85);
          const segAlpha = 0.04 + 0.88 * ease;
          const segWidth = 0.8 + comet.maxWidth * ease;

          haloCtx.beginPath();
          haloCtx.moveTo(x0, y0);
          haloCtx.lineTo(x1, y1);
          haloCtx.strokeStyle = `rgba(255, 236, 168, ${segAlpha})`;
          haloCtx.lineWidth = segWidth;
          haloCtx.lineCap = "round";
          haloCtx.stroke();
        }

        // Large bright circular head at the front
        const headX = cx + Math.cos(comet.angle) * r;
        const headY = cy + Math.sin(comet.angle) * r;
        drawLeadingCircle(haloCtx, headX, headY, comet.headSize, 0.96);
      }

      haloRafId = requestAnimationFrame(renderHalo);
    }

    haloRafId = requestAnimationFrame(renderHalo);
  }

  function stopHaloAnimation() {
    if (haloRafId !== null) {
      cancelAnimationFrame(haloRafId);
      haloRafId = null;
    }
    if (haloCtx && haloCanvas) {
      haloCtx.clearRect(0, 0, haloCanvas.width, haloCanvas.height);
    }
  }

  /* ---------------------------------------------------------
     Subtle Floating Gold Dust Particles (Main Invitation Page)
     --------------------------------------------------------- */
  const canvas = document.getElementById("particles-canvas");
  const ctx = canvas?.getContext("2d");

  if (canvas && ctx && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2 + 0.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.35 + 0.12),
      alpha: Math.random() * 0.5 + 0.2,
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(214, 173, 76, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }
})();
