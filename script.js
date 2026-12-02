const form = document.querySelector("#briefing");
const formNote = document.querySelector("#form-note");
const copyBtn = document.querySelector("#copy-briefing");
const whatsappDirect = document.querySelector("#whatsapp-direct");
const intro = document.querySelector(".motion-intro");
const navToggle = document.querySelector(".nav-toggle");
const mobileMenu = document.querySelector("#mobile-menu");

/* ==========================================================================
   Kinetic Typography Preparation
   ========================================================================== */

const kineticHeadings = Array.from(
  document.querySelectorAll(".hero h1, .section h2, .manifesto-band h2, .cinema-intro h2"),
);

const splitHeadingIntoGlyphs = (heading) => {
  const readableClone = heading.cloneNode(true);
  readableClone.querySelectorAll("br").forEach((lineBreak) => lineBreak.replaceWith(" "));
  const accessibleLabel = (heading.getAttribute("aria-label") || readableClone.textContent || "")
    .replace(/\s+/g, " ")
    .trim();

  if (accessibleLabel) heading.setAttribute("aria-label", accessibleLabel);
  heading.classList.add("kinetic-text");

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];

  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent || !/\S/.test(node.textContent)) continue;
    if (node.parentElement?.closest(".lime-dot, .white-dot")) continue;
    textNodes.push(node);
  }

  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    const parts = node.textContent.replace(/\s+/g, " ").split(/( )/);
    parts.forEach((part) => {
      if (!part) return;
      if (part === " ") {
        const space = document.createElement("span");
        space.className = "glyph glyph--space";
        space.setAttribute("aria-hidden", "true");
        space.textContent = "\u00a0";
        fragment.appendChild(space);
        return;
      }
      const wordWrap = document.createElement("span");
      wordWrap.className = "glyph-word";
      Array.from(part).forEach((character) => {
        const glyph = document.createElement("span");
        glyph.className = "glyph";
        glyph.setAttribute("aria-hidden", "true");
        glyph.textContent = character;
        wordWrap.appendChild(glyph);
      });
      fragment.appendChild(wordWrap);
    });
    node.replaceWith(fragment);
  });
};

kineticHeadings.forEach(splitHeadingIntoGlyphs);

/* ==========================================================================
   Scroll-directed Full-bleed Videos
   ========================================================================== */

const scrollVideoShots = Array.from(document.querySelectorAll("[data-scroll-video]"));

scrollVideoShots.forEach((shot) => {
  const video = shot.querySelector("video");
  if (!video) return;
  video.muted = true;
  video.playsInline = true;
  video.pause();
});

/* ==========================================================================
   Mobile Navigation
   ========================================================================== */

if (navToggle && mobileMenu) {
  const setMenuOpen = (open) => {
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute(
      "aria-label",
      open ? "Fechar menu de navegação" : "Abrir menu de navegação",
    );
    mobileMenu.hidden = !open;
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  const desktopQuery = window.matchMedia("(min-width: 801px)");
  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) setMenuOpen(false);
  });
}

/* ==========================================================================
   Portfolio Category Filters
   ========================================================================== */

const filterButtons = document.querySelectorAll(".filter-pill");
const reelCards = document.querySelectorAll(".reel-card");

if (filterButtons.length && reelCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.filter || "todos";
      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      reelCards.forEach((card) => {
        const match = target === "todos" || card.dataset.category === target;
        card.hidden = !match;
      });
    });
  });
}

/* ==========================================================================
   Services Expandable Typographic List
   ========================================================================== */

const serviceItems = document.querySelectorAll(".service-item");

if (serviceItems.length) {
  const activateService = (activeItem) => {
    serviceItems.forEach((item) => {
      const trigger = item.querySelector(".service-trigger");
      const panel = item.querySelector(".service-panel");
      const isTarget = item === activeItem;
      item.classList.toggle("is-open", isTarget);
      trigger?.setAttribute("aria-expanded", String(isTarget));
      if (panel) panel.hidden = !isTarget;
    });
  };

  serviceItems.forEach((item) => {
    const trigger = item.querySelector(".service-trigger");
    trigger?.addEventListener("click", () => activateService(item));
  });
}

/* ==========================================================================
   Briefing Form & WhatsApp CTA
   ========================================================================== */

let lastBriefingText = "";

if (form && formNote) {
  const configuredWhatsapp = (form.dataset.whatsapp || "").replace(/\D/g, "");
  if (configuredWhatsapp && whatsappDirect) {
    const quickText = "Olá, gama.! Gostaria de solicitar um orçamento para produção de conteúdo.";
    whatsappDirect.href = `https://wa.me/${configuredWhatsapp}?text=${encodeURIComponent(quickText)}`;
    whatsappDirect.target = "_blank";
    whatsappDirect.rel = "noopener noreferrer";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const contact = String(data.get("contact") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();

    lastBriefingText = [
      "Olá, gama.! Segue o briefing:",
      `• Nome: ${name}`,
      `• Contato: ${contact}`,
      `• Serviço: ${service}`,
      `• Projeto: ${message}`,
    ].join("\n");

    const whatsappDigits = (form.dataset.whatsapp || "").replace(/\D/g, "");
    const emailAddress = (form.dataset.email || "").trim();

    if (whatsappDigits) {
      const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(lastBriefingText)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      formNote.textContent = "Briefing preparado no WhatsApp. Se a janela não abriu, copie o texto abaixo.";
    } else if (emailAddress) {
      const subject = `Briefing gama. — ${service} (${name})`;
      window.location.href = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastBriefingText)}`;
      formNote.textContent = "Briefing preparado no seu aplicativo de e-mail. Você também pode copiar o texto abaixo.";
    } else {
      formNote.textContent =
        "Briefing pronto para envio. Defina data-whatsapp ou data-email no formulário para disparo direto — ou copie o resumo abaixo.";
    }

    if (copyBtn) {
      copyBtn.hidden = false;
      copyBtn.textContent = "Copiar briefing pronto";
    }
  });

  copyBtn?.addEventListener("click", async () => {
    if (!lastBriefingText) return;
    try {
      await navigator.clipboard.writeText(lastBriefingText);
      copyBtn.textContent = "Briefing copiado ✓";
    } catch {
      copyBtn.textContent = "Não foi possível copiar automaticamente";
    }
  });
}

/* ==========================================================================
   GSAP Motion System (Responsive + Prefers Reduced Motion)
   ========================================================================== */

const markMediaRevealed = (selector = ".essence-card") => {
  document.querySelectorAll(selector).forEach((figure) => {
    figure.classList.add("is-revealed");
  });
};

if (!window.gsap || !window.ScrollTrigger) {
  intro?.remove();
  document.documentElement.classList.remove("is-intro");
  markMediaRevealed();
} else {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ duration: 0.78, ease: "power3.out", overwrite: "auto" });

  const mm = gsap.matchMedia();

  const releaseIntro = () => {
    document.documentElement.classList.remove("is-intro");
    intro?.remove();
    ScrollTrigger.refresh();
  };

  mm.add(
    {
      desktop: "(min-width: 801px)",
      mobile: "(max-width: 800px)",
      reduceMotion: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { desktop, mobile, reduceMotion } = context.conditions;
      const controller = new AbortController();
      const videoCleanupFns = [];

      if (reduceMotion) {
        scrollVideoShots.forEach((shot) => {
          const video = shot.querySelector("video");
          shot.classList.remove("is-scrubbing");
          shot.style.setProperty("--video-progress", "0");
          video?.pause();
        });
        gsap.set(
          [
            ".site-header",
            ".eyebrow",
            ".hero-line > span",
            ".hero-copy .lead",
            ".hero-copy .actions",
            ".hero-card",
            ".hero-foot",
            ".contact-portal__dot",
          ],
          { clearProps: "all" },
        );
        releaseIntro();
        markMediaRevealed();
        return;
      }

      /* 01 — Short Opening Curtain + Hero Entrance */
      if (intro?.isConnected) {
        document.documentElement.classList.add("is-intro");
        gsap.set(".site-header", { y: -24, autoAlpha: 0 });
        gsap.set(".eyebrow", { y: 14, autoAlpha: 0 });
        gsap.set(".hero-line > span", { yPercent: 112 });
        gsap.set(".hero h1 .glyph:not(.glyph--space)", {
          yPercent: (index) => (index % 3 === 0 ? 24 : -18),
          rotation: (index) => (index % 2 === 0 ? -7 : 6),
          scaleY: 0.72,
        });
        gsap.set([".hero-copy .lead", ".hero-copy .actions"], { y: 26, autoAlpha: 0 });
        gsap.set(".hero-card", { clipPath: "inset(0 0 100% 0)", y: 18 });
        gsap.set(".hero-foot", { autoAlpha: 0 });

        const opening = gsap.timeline({
          defaults: { ease: "power4.inOut" },
          onComplete: releaseIntro,
        });

        opening
          .from(".motion-intro__mark", {
            scale: 0.88,
            y: 14,
            autoAlpha: 0,
            duration: 0.65,
            ease: "power3.out",
          })
          .from(
            ".motion-intro__timecode",
            { x: 18, autoAlpha: 0, duration: 0.3, ease: "power2.out" },
            "<0.18",
          )
          .to(
            ".motion-intro__mark, .motion-intro__timecode",
            { autoAlpha: 0, duration: 0.2, ease: "power1.in" },
            "+=0.1",
          )
          .to(".motion-intro__panel", {
            scaleX: 0,
            duration: 0.72,
            stagger: 0.05,
          })
          .to(".site-header", { y: 0, autoAlpha: 1, duration: 0.5, ease: "power3.out" }, "-=0.38")
          .to(".eyebrow", { y: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out" }, "<0.06")
          .to(
            ".hero-line > span",
            { yPercent: 0, duration: 0.88, stagger: 0.09, ease: "power4.out" },
            "-=0.15",
          )
          .to(
            ".hero h1 .glyph:not(.glyph--space)",
            {
              yPercent: 0,
              rotation: 0,
              scaleY: 1,
              duration: 0.92,
              stagger: { amount: 0.5, from: "random" },
              ease: "back.out(1.7)",
            },
            "-=0.82",
          )
          .to(
            [".hero-copy .lead", ".hero-copy .actions"],
            { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.6, ease: "power3.out" },
            "-=0.42",
          )
          .to(
            ".hero-card",
            {
              clipPath: "inset(0 0 0% 0)",
              y: 0,
              stagger: 0.1,
              duration: 0.85,
              ease: "power4.inOut",
            },
            "-=0.45",
          )
          .to(".hero-foot", { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, "-=0.3");
      }

      /* Scroll progress bar & scroll cue */
      gsap.to(".scroll-cue", {
        y: 6,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => gsap.set("#progress", { scaleX: self.progress }),
      });

      /* Hero layered 2D equipment parallax */
      gsap.fromTo(
        ".hero-card--main img",
        { scale: 1.08 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-stage",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7,
          },
        },
      );

      gsap.to(".hero-card--float-a", {
        y: desktop ? -28 : -14,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-stage",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      gsap.to(".hero-card--float-b", {
        y: desktop ? 24 : 10,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-stage",
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      /* Full-bleed video chapters: the scroll position directs each film frame. */
      scrollVideoShots.forEach((shot) => {
        const video = shot.querySelector("video");
        const copy = shot.querySelector(".cinema-shot__copy");

        if (video) {
          video.muted = true;
          video.playsInline = true;
          video.setAttribute("webkit-playsinline", "");
          video.preload = "auto";

          if (mobile) {
            const playButton = shot.querySelector(".cinema-shot__play");
            const status = shot.querySelector(".cinema-shot__status");
            let isActive = false;
            let progressRaf = 0;

            video.loop = true;

            const setStatus = (label) => {
              if (status?.lastChild) status.lastChild.nodeValue = ` ${label}`;
            };

            const updateProgress = () => {
              progressRaf = 0;
              if (!isActive || video.paused) return;
              if (Number.isFinite(video.duration) && video.duration > 0) {
                shot.style.setProperty(
                  "--video-progress",
                  Math.max(0, Math.min(1, video.currentTime / video.duration)).toFixed(4),
                );
              }
              progressRaf = window.requestAnimationFrame(updateProgress);
            };

            const showPlayFallback = () => {
              shot.classList.add("needs-play");
              shot.classList.remove("is-playing");
              setStatus("toque para reproduzir");
            };

            const playMobileVideo = () => {
              video.muted = true;
              video.playsInline = true;
              const playPromise = video.play();

              if (!playPromise || typeof playPromise.then !== "function") {
                shot.classList.add("is-playing");
                shot.classList.remove("needs-play");
                setStatus("em movimento");
                if (!progressRaf) progressRaf = window.requestAnimationFrame(updateProgress);
                return;
              }

              playPromise
                .then(() => {
                  shot.classList.add("is-playing");
                  shot.classList.remove("needs-play");
                  setStatus("em movimento");
                  if (!progressRaf) progressRaf = window.requestAnimationFrame(updateProgress);
                })
                .catch(showPlayFallback);
            };

            const pauseMobileVideo = () => {
              video.pause();
              shot.classList.remove("is-playing");
              if (progressRaf) {
                window.cancelAnimationFrame(progressRaf);
                progressRaf = 0;
              }
            };

            playButton?.addEventListener(
              "click",
              (event) => {
                event.stopPropagation();
                playMobileVideo();
              },
              { signal: controller.signal },
            );

            video.addEventListener(
              "canplay",
              () => {
                if (isActive && video.paused) playMobileVideo();
              },
              { signal: controller.signal },
            );

            ScrollTrigger.create({
              trigger: shot,
              start: "top 92%",
              end: "bottom 8%",
              onEnter: () => {
                isActive = true;
                playMobileVideo();
              },
              onEnterBack: () => {
                isActive = true;
                playMobileVideo();
              },
              onLeave: () => {
                isActive = false;
                pauseMobileVideo();
              },
              onLeaveBack: () => {
                isActive = false;
                pauseMobileVideo();
              },
            });

            if (video.readyState < 2) video.load();

            videoCleanupFns.push(() => {
              isActive = false;
              pauseMobileVideo();
              video.loop = false;
              shot.classList.remove("needs-play");
              setStatus("role para dirigir");
            });
          } else {
            const seekProxy = { progress: 0 };
            const requestedStart = Number.parseFloat(shot.dataset.seekStart ?? "0");
            const requestedEnd = Number.parseFloat(shot.dataset.seekEnd ?? "5");
            let seekRaf = 0;

            const seekToScroll = () => {
              seekRaf = 0;
              if (!Number.isFinite(video.duration) || video.duration <= 0) return;

              const start = Math.max(0, Math.min(requestedStart, video.duration));
              const end = Math.max(start, Math.min(requestedEnd, video.duration));
              const progress = Math.max(0, Math.min(1, seekProxy.progress));
              const targetTime = start + (end - start) * progress;

              if (Math.abs(video.currentTime - targetTime) > 0.015) {
                video.currentTime = targetTime;
              }
              shot.style.setProperty("--video-progress", progress.toFixed(4));
            };

            const queueSeek = () => {
              if (seekRaf) return;
              seekRaf = window.requestAnimationFrame(seekToScroll);
            };

            const prepareVideo = () => {
              video.pause();
              queueSeek();
            };

            video.addEventListener("loadedmetadata", prepareVideo);
            if (video.readyState >= 1) prepareVideo();

            gsap.to(seekProxy, {
              progress: 1,
              ease: "none",
              onUpdate: queueSeek,
              scrollTrigger: {
                trigger: shot,
                start: "top 88%",
                end: "bottom 12%",
                scrub: 0.32,
                onToggle: (self) => shot.classList.toggle("is-scrubbing", self.isActive),
                onRefresh: queueSeek,
              },
            });

            videoCleanupFns.push(() => {
              video.removeEventListener("loadedmetadata", prepareVideo);
              video.pause();
              shot.classList.remove("is-scrubbing");
              if (seekRaf) window.cancelAnimationFrame(seekRaf);
            });
          }

          gsap.fromTo(
            video,
            { scale: 1.1 },
            {
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: shot,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.9,
              },
            },
          );
        }

        gsap.fromTo(
          shot,
          { clipPath: desktop ? "inset(4% 2.5% round 24px)" : "inset(3% 0% round 18px)" },
          {
            clipPath: "inset(0% 0% round 0px)",
            ease: "none",
            scrollTrigger: {
              trigger: shot,
              start: "top 92%",
              end: "top 38%",
              scrub: 0.7,
            },
          },
        );

        if (copy) {
          gsap.from(copy, {
            y: desktop ? 88 : 52,
            autoAlpha: 0,
            duration: 0.85,
            ease: "power4.out",
            scrollTrigger: { trigger: shot, start: "top 68%", once: true },
          });
        }
      });

      /* 02 — Apresentação lateral manifesto lines */
      gsap.utils.toArray(".statement-line").forEach((line, index) => {
        gsap.from(line, {
          x: (index % 2 === 0 ? -1 : 1) * (desktop ? 64 : 28),
          autoAlpha: 0,
          duration: 0.95,
          ease: "power4.out",
          scrollTrigger: { trigger: ".statement", start: "top 78%", once: true },
        });
      });

      /* Kinetic section titles: letters arrive as independent frames. */
      kineticHeadings
        .filter((heading) => !heading.matches(".hero h1"))
        .forEach((heading) => {
          const glyphs = heading.querySelectorAll(".glyph:not(.glyph--space)");
          gsap.from(glyphs, {
            yPercent: (index) => (index % 2 === 0 ? 105 : -85),
            rotation: (index) => (index % 3 - 1) * 9,
            scaleX: (index) => (index % 2 === 0 ? 0.74 : 1.18),
            autoAlpha: 0,
            duration: 0.88,
            stagger: { amount: 0.58, from: "random" },
            ease: "back.out(1.6)",
            scrollTrigger: { trigger: heading, start: "top 86%", once: true },
          });
        });

      /* The word “movimento” never becomes completely still. */
      gsap.to(".essence em .glyph:not(.glyph--space)", {
        yPercent: (index) => (index % 2 === 0 ? -12 : 10),
        rotation: (index) => (index % 2 === 0 ? -2.5 : 2.5),
        duration: 0.85,
        stagger: { each: 0.055, from: "center" },
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      /* Shared section heads & standalone reveals */
      gsap.utils
        .toArray(".section-head, .statement-lead, .contact-info .reveal")
        .forEach((element) => {
          gsap.from(element, {
            y: desktop ? 52 : 30,
            autoAlpha: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 85%", once: true },
          });
        });

      /* 03 — Essência media clip/scale reveals */
      gsap.utils.toArray(".essence-grid").forEach((group) => {
        const figures = group.matches("figure") ? [group] : Array.from(group.querySelectorAll("figure"));
        const images = figures.map((fig) => fig.querySelector(".media-frame img")).filter(Boolean);

        gsap.from(figures, {
          clipPath: "inset(14% 0 0 0)",
          y: desktop ? 36 : 22,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 82%", once: true },
        });

        if (images.length) {
          gsap.from(images, {
            scale: 1.16,
            stagger: 0.1,
            duration: 1.1,
            ease: "power3.out",
            clearProps: "transform",
            onComplete: () => figures.forEach((fig) => fig.classList.add("is-revealed")),
            scrollTrigger: { trigger: group, start: "top 82%", once: true },
          });
        }
      });

      /* 07 — Manifesto Visual Band Parallax */
      gsap.fromTo(
        ".manifesto-band__bg",
        { scale: 1.18, yPercent: -5 },
        {
          scale: 1.02,
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: ".manifesto-band",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        },
      );

      gsap.fromTo(
        ".manifesto-band__copy",
        { y: desktop ? 80 : 44, autoAlpha: 0.4 },
        {
          y: desktop ? -18 : 0,
          autoAlpha: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".manifesto-band",
            start: "top 82%",
            end: "bottom 60%",
            scrub: 0.65,
          },
        },
      );

      /* 06 — Segments & 09 — FAQ staggered groups */
      gsap.utils
        .toArray(".segments-grid, .faq-list")
        .forEach((group) => {
          gsap.from(group.children, {
            y: desktop ? 36 : 22,
            autoAlpha: 0,
            stagger: 0.07,
            duration: 0.68,
            ease: "power3.out",
            scrollTrigger: { trigger: group, start: "top 84%", once: true },
          });
        });

      /* 08 — Contato Expanding Cobalt Dot Portal */
      gsap.fromTo(
        ".contact-portal__dot",
        { scale: 0.03 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: "#contato",
            start: "top 88%",
            end: "top 22%",
            scrub: 0.7,
          },
        },
      );

      /* Desktop Magnetic Buttons with clean AbortController teardown */
      if (desktop && matchMedia("(pointer: fine)").matches) {
        const heroTitle = document.querySelector(".hero h1");
        const heroGlyphs = Array.from(
          heroTitle?.querySelectorAll(".glyph:not(.glyph--space)") || [],
        );

        heroTitle?.addEventListener(
          "pointermove",
          (event) => {
            const box = heroTitle.getBoundingClientRect();
            const pointerX = (event.clientX - box.left) / box.width - 0.5;
            const pointerY = (event.clientY - box.top) / box.height - 0.5;
            gsap.to(heroGlyphs, {
              x: (index) => pointerX * ((index % 7) - 3) * 2.2,
              y: (index) => pointerY * ((index % 5) - 2) * 3.2,
              rotation: (index) => pointerX * ((index % 3) - 1) * 5,
              scaleY: (index) => 1 + Math.abs(pointerY) * ((index % 4) * 0.04),
              duration: 0.38,
              ease: "power3.out",
              overwrite: "auto",
            });
          },
          { signal: controller.signal },
        );

        heroTitle?.addEventListener(
          "pointerleave",
          () => {
            gsap.to(heroGlyphs, {
              x: 0,
              y: 0,
              rotation: 0,
              scaleY: 1,
              duration: 0.7,
              ease: "elastic.out(1, 0.45)",
              overwrite: "auto",
            });
          },
          { signal: controller.signal },
        );

        document.querySelectorAll(".button, .nav-cta, .button-dark").forEach((element) => {
          const moveX = gsap.quickTo(element, "x", { duration: 0.35, ease: "power3.out" });
          const moveY = gsap.quickTo(element, "y", { duration: 0.35, ease: "power3.out" });
          element.addEventListener(
            "pointermove",
            (event) => {
              const box = element.getBoundingClientRect();
              moveX((event.clientX - box.left - box.width / 2) * 0.12);
              moveY((event.clientY - box.top - box.height / 2) * 0.15);
            },
            { signal: controller.signal },
          );
          element.addEventListener(
            "pointerleave",
            () => {
              moveX(0);
              moveY(0);
            },
            { signal: controller.signal },
          );
        });
      }

      return () => {
        controller.abort();
        videoCleanupFns.forEach((cleanup) => cleanup());
      };
    },
  );
}
