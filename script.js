/**
 * HAIDER MATH'S CLASSES — Luxury Social Hub Scripts
 * Constellation canvas, cursor spotlight, 3D tilt, sparkle burst, and validation.
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /**
   * Optional form endpoint (e.g., Formspree or Web3Forms) for live contact delivery.
   * Leave empty until a real form service is configured.
   */
  const FORM_ENDPOINT = "";

  let toastTimer = null;

  document.addEventListener("DOMContentLoaded", () => {
    initYear();
    initPreloader();
    initPhotoFallback();
    initRippleButtons();
    initShareAndCopy();
    initContactModal();

    if (!prefersReducedMotion) {
      initConstellation();
      initCursorSpotlight();
      initParallax();
      initTiltCards();
    }
  });

  function initYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initPreloader() {
    const preloader = document.getElementById("preloader");
    if (!preloader) return;

    const hide = () => preloader.classList.add("is-hidden");

    if (prefersReducedMotion) {
      hide();
      return;
    }

    if (document.readyState === "complete") {
      setTimeout(hide, 300);
    } else {
      window.addEventListener("load", () => setTimeout(hide, 300));
    }
    setTimeout(hide, 1400);
  }

  function initPhotoFallback() {
    document.querySelectorAll(".teacher-photo").forEach((img) => {
      const showFallback = () => {
        img.hidden = true;
        const fallback = img.parentElement && img.parentElement.querySelector(".photo-fallback");
        if (fallback) fallback.hidden = false;
      };
      img.addEventListener("error", showFallback);
      if (img.complete && img.naturalWidth === 0) showFallback();
    });
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  function spawnSparkleBurst(x, y) {
    if (prefersReducedMotion) return;
    const colors = ["#ffe07d", "#f5c542", "#60a5fa", "#c4b5fd"];

    for (let i = 0; i < 12; i += 1) {
      const dot = document.createElement("span");
      dot.className = "burst-dot";
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.35;
      const dist = 34 + Math.random() * 38;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      dot.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    }
  }

  function initRippleButtons() {
    if (prefersReducedMotion) return;

    document.querySelectorAll(".ripple-btn").forEach((button) => {
      button.addEventListener("click", (event) => {
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "ripple-circle";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
        button.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove());
      });
    });
  }

  function initShareAndCopy() {
    const shareBtn = document.getElementById("share-btn");
    const copyBtn = document.getElementById("copy-link-btn");

    const copyUrl = async (event) => {
      const rect = event.currentTarget.getBoundingClientRect();
      spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast("Hub link copied! Ready to share anywhere.");
          return;
        } catch (_) {
          // Fall through
        }
      }
      showToast("Copy the URL from your browser address bar to share.");
    };

    if (shareBtn) {
      shareBtn.addEventListener("click", async (event) => {
        const shareData = {
          title: "Haider Math's Classes",
          text: "One Day Exam Preparation · Only Mathematics — Learn Smart, Practice Daily, Achieve More.",
          url: window.location.href
        };

        if (navigator.share) {
          try {
            await navigator.share(shareData);
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }
        await copyUrl(event);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", copyUrl);
    }
  }

  /* ------------------------------------------------------------------------
     Cursor-Following Spotlight on Hub Card
     ------------------------------------------------------------------------ */
  function initCursorSpotlight() {
    const card = document.getElementById("spotlight-card");
    if (!card || window.matchMedia("(pointer: coarse)").matches) return;

    card.addEventListener(
      "mousemove",
      (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     3D Interactive Tilt on Hover
     ------------------------------------------------------------------------ */
  function initTiltCards() {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("mousemove", (event) => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 7).toFixed(2);
        const rotateY = (x * 7).toFixed(2);
        el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      });

      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     Floating Math Symbols Parallax
     ------------------------------------------------------------------------ */
  function initParallax() {
    const targets = document.querySelectorAll("[data-parallax]");
    if (!targets.length || window.matchMedia("(pointer: coarse)").matches) return;

    let rafId = null;
    let pointerX = 0;
    let pointerY = 0;

    const update = () => {
      targets.forEach((el) => {
        const factor = parseFloat(el.getAttribute("data-parallax")) || 0.03;
        el.style.transform = `translate3d(${(pointerX * factor * 100).toFixed(2)}px, ${(pointerY * factor * 100).toFixed(2)}px, 0)`;
      });
      rafId = null;
    };

    window.addEventListener(
      "mousemove",
      (event) => {
        pointerX = event.clientX / window.innerWidth - 0.5;
        pointerY = event.clientY / window.innerHeight - 0.5;
        if (!rafId) rafId = requestAnimationFrame(update);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Constellation & Sparkle Canvas
     ------------------------------------------------------------------------ */
  function initConstellation() {
    const canvas = document.getElementById("constellation-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let rafId = null;
    const pointer = { x: -9999, y: -9999 };

    const palette = [
      "rgba(255, 224, 125, ",
      "rgba(96, 165, 250, ",
      "rgba(196, 181, 253, "
    ];

    const setup = (forceReseed = true) => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const widthChanged = nextWidth !== width;

      width = canvas.width = nextWidth;
      height = canvas.height = nextHeight;

      if (!forceReseed && !widthChanged && nodes.length > 0) {
        return;
      }

      const maxNodes = width < 640 ? 28 : 54;
      const count = Math.min(maxNodes, Math.max(18, Math.floor((width * height) / 28000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.9 + 0.8,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        phase: Math.random() * Math.PI * 2,
        colorBase: palette[Math.floor(Math.random() * palette.length)]
      }));
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const p = nodes[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.028;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const alpha = (0.3 + Math.sin(p.phase) * 0.22).toFixed(2);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.colorBase}${alpha})`;
        ctx.fill();

        // Connect nearby nodes delicately
        for (let j = i + 1; j < nodes.length; j += 1) {
          const q = nodes[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15500) {
            const lineAlpha = (1 - distSq / 15500) * 0.14;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(245, 197, 66, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Highlight connection toward cursor
        const pdx = p.x - pointer.x;
        const pdy = p.y - pointer.y;
        const pDistSq = pdx * pdx + pdy * pdy;
        if (pDistSq < 26000) {
          const pAlpha = (1 - pDistSq / 26000) * 0.26;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(96, 165, 250, ${pAlpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    setup(true);
    tick();

    window.addEventListener("resize", () => setup(false), { passive: true });
    window.addEventListener(
      "mousemove",
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      },
      { passive: true }
    );
    document.addEventListener("mouseleave", () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        tick();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Enquiry Modal & Client-Side Validation
     ------------------------------------------------------------------------ */
  function initContactModal() {
    const modal = document.getElementById("contact-modal");
    const openBtns = [
      document.getElementById("open-contact-btn"),
      document.getElementById("open-contact-inline")
    ].filter(Boolean);
    const closeBtn = document.getElementById("close-contact-btn");
    const form = document.getElementById("contact-form");

    if (!modal || !form) return;

    let lastTrigger = null;

    const openModal = (trigger) => {
      lastTrigger = trigger || null;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      const firstInput = document.getElementById("name");
      if (firstInput) firstInput.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    };

    openBtns.forEach((btn) => btn.addEventListener("click", () => openModal(btn)));
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });

    const fields = {
      name: {
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        validate(val) {
          if (!val.trim()) return "Please enter your name.";
          if (val.trim().length < 2) return "Name must be at least 2 characters.";
          return "";
        }
      },
      phone: {
        input: document.getElementById("phone"),
        error: document.getElementById("phone-error"),
        validate(val) {
          const digits = val.replace(/\D/g, "");
          if (!val.trim()) return "Please enter your phone number.";
          if (digits.length < 10 || digits.length > 15) return "Enter a valid 10 to 15 digit phone number.";
          return "";
        }
      },
      email: {
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        validate(val) {
          const trimmed = val.trim();
          if (!trimmed) return "Please enter your email.";
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return "Enter a valid email address.";
          return "";
        }
      },
      message: {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        validate(val) {
          if (!val.trim()) return "Please write your message.";
          if (val.trim().length < 10) return "Message must be at least 10 characters.";
          return "";
        }
      }
    };

    const statusBox = document.getElementById("form-status");
    const submitBtn = document.getElementById("submit-btn");

    const validateField = (key) => {
      const f = fields[key];
      if (!f || !f.input || !f.error) return true;
      const msg = f.validate(f.input.value);
      const wrap = f.input.closest(".form-field");
      f.error.textContent = msg;
      if (wrap) wrap.classList.toggle("is-invalid", Boolean(msg));
      return !msg;
    };

    Object.keys(fields).forEach((key) => {
      const input = fields[key].input;
      if (!input) return;
      input.addEventListener("blur", () => validateField(key));
      input.addEventListener("input", () => {
        if (fields[key].error.textContent) validateField(key);
      });
    });

    const showStatus = (type, text) => {
      if (!statusBox) return;
      statusBox.className = `form-status form-status--${type}`;
      statusBox.textContent = text;
      statusBox.hidden = false;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const valid = Object.keys(fields).every((key) => validateField(key));
      if (!valid) {
        const firstBad = form.querySelector(".is-invalid input, .is-invalid textarea");
        if (firstBad) firstBad.focus();
        showStatus("error", "Please fix the highlighted fields.");
        return;
      }

      if (!FORM_ENDPOINT) {
        showStatus(
          "info",
          "Validation succeeded! Online form delivery is not connected on this static site yet—configure FORM_ENDPOINT in script.js or reach out directly on Instagram, YouTube, or Facebook."
        );
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name: fields.name.input.value.trim(),
            phone: fields.phone.input.value.trim(),
            email: fields.email.input.value.trim(),
            message: fields.message.input.value.trim()
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        form.reset();
        showStatus("success", "Thank you! Your message has been sent.");
      } catch (_) {
        showStatus("error", "Could not send right now. Please connect via Instagram, YouTube, or Facebook.");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
