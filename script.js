const form = document.querySelector("#briefing");
const formNote = document.querySelector("#form-note");
const copyBtn = document.querySelector("#copy-briefing");
const whatsappDirect = document.querySelector("#whatsapp-direct");
const intro = document.querySelector(".motion-intro");
const navToggle = document.querySelector(".nav-toggle");
const mobileMenu = document.querySelector("#mobile-menu");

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
   Services Expandable Typographic List + Synced Media Preview
   ========================================================================== */

const serviceItems = document.querySelectorAll(".service-item");
const previewImg = document.querySelector("#service-preview-img");
const previewCaption = document.querySelector("#service-preview-caption");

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

    const imageSrc = activeItem.dataset.image;
    const caption = activeItem.dataset.caption || "";
    if (previewImg && imageSrc && previewImg.getAttribute("src") !== imageSrc) {
      previewImg.style.opacity = "0.35";
      previewImg.setAttribute("src", imageSrc);
      previewImg.setAttribute("alt", caption);
      window.requestAnimationFrame(() => {
        previewImg.style.opacity = "1";
      });
    }
    if (previewCaption && caption) {
      previewCaption.textContent = caption;
    }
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

const markMediaRevealed = (selector = ".essence-card, .process-media figure, .about-visual") => {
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
      const { desktop, reduceMotion } = context.conditions;
      const controller = new AbortController();

      if (reduceMotion) {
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
            ".timeline__fill",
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

      /* Shared section heads & standalone reveals */
      gsap.utils
        .toArray(".section-head, .statement-lead, .about-copy .reveal, .contact-info .reveal")
        .forEach((element) => {
          gsap.from(element, {
            y: desktop ? 52 : 30,
            autoAlpha: 0,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 85%", once: true },
          });
        });

      /* 03 — Essência + 08 — Process media + 09 — About visual clip/scale reveals */
      gsap.utils.toArray(".essence-grid, .process-media, .about-visual").forEach((group) => {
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

      /* 06 — Manifesto Visual Band Parallax */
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

      /* 07 — Segments, 08 — Process Steps, 10 — Differentials, 12 — FAQ staggered groups */
      gsap.utils
        .toArray(".segments-grid, .timeline__steps, .diff-grid, .faq-list")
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

      /* 08 — Timeline progress rail fill */
      gsap.fromTo(
        ".timeline__fill",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".timeline",
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        },
      );

      /* 11 — Contato Expanding #C6FF00 Green Dot Portal */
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
      };
    },
  );
}
