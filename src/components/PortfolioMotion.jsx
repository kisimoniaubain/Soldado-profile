import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

function PortfolioMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.querySelector(".portfolio");
    if (!root) return undefined;

    let lenis;
    let tick;
    let context;

    if (!reduceMotion) {
      lenis = new Lenis({ duration: 1.08, smoothWheel: true, wheelMultiplier: 0.9 });
      const updateScroll = () => ScrollTrigger.update();
      lenis.on("scroll", updateScroll);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      context = gsap.context(() => {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from(".hero-copy .telemetry-tag", { y: 22, autoAlpha: 0, duration: 0.55 })
          .from(".hero-copy h1", { y: 76, autoAlpha: 0, duration: 1.05 }, "-=0.2")
          .from(".hero-copy > p", { y: 25, autoAlpha: 0, duration: 0.7 }, "-=0.5")
          .from(".hero-actions > *", { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.12 }, "-=0.35")
          .from(".stack-line > *", { y: 12, autoAlpha: 0, duration: 0.4, stagger: 0.055 }, "-=0.25")
          .from(".hero-visual", { scale: 0.86, autoAlpha: 0, duration: 1.1 }, "-=0.95");

        gsap.to(".hero-copy", {
          yPercent: -13,
          autoAlpha: 0.35,
          ease: "none",
          scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: 0.7 },
        });
        gsap.to(".hero-visual", {
          yPercent: 20,
          rotate: 4,
          ease: "none",
          scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: 0.8 },
        });

        gsap.utils.toArray(".content-section, .contact-section").forEach((section) => {
          const targets = section.querySelectorAll(
            ".section-label, h2, .section-heading > p, .skill-card, .service-card, .project-card, .contact-meta, .contact-form",
          );
          if (!targets.length) return;
          gsap.fromTo(targets, { y: 38, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.82, stagger: 0.065, ease: "power3.out",
            scrollTrigger: { trigger: section, start: "top 82%", once: true },
          });
        });

        gsap.utils.toArray(".about-copy, .philosophy, .stack-benchmark, .design-benchmark").forEach((panel) => {
          gsap.fromTo(panel, { y: 48, rotateX: 4, autoAlpha: 0 }, {
            y: 0, rotateX: 0, autoAlpha: 1, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: panel, start: "top 88%", once: true },
          });
        });

        gsap.utils.toArray(".project-card, .skill-card, .service-card").forEach((card) => {
          const moveX = gsap.quickTo(card, "x", { duration: 0.35, ease: "power3.out" });
          const moveY = gsap.quickTo(card, "y", { duration: 0.35, ease: "power3.out" });
          const rotateX = gsap.quickTo(card, "rotationX", { duration: 0.35, ease: "power3.out" });
          const rotateY = gsap.quickTo(card, "rotationY", { duration: 0.35, ease: "power3.out" });
          const enter = () => { gsap.to(card, { transformPerspective: 900, scale: 1.015, duration: 0.3 }); };
          const move = (event) => {
            const bounds = card.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            moveX(x * 5); moveY(y * 4); rotateY(x * 3); rotateX(y * -3);
          };
          const leave = () => {
            gsap.to(card, { scale: 1, duration: 0.35 });
            moveX(0); moveY(0); rotateX(0); rotateY(0);
          };
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          card.__portfolioTiltCleanup = () => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          };
        });
      }, root);

      const progress = root.querySelector(".scroll-progress span");
      if (progress) {
        gsap.to(progress, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: document.documentElement, start: "top top", end: "bottom bottom", scrub: 0.15 },
        });
      }
    }

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });
    requestAnimationFrame(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      context?.revert();
      root.querySelectorAll(".project-card, .skill-card, .service-card").forEach((card) => {
        card.__portfolioTiltCleanup?.();
        delete card.__portfolioTiltCleanup;
      });
      if (lenis) {
        lenis.destroy();
        gsap.ticker.remove(tick);
      }
    };
  }, []);

  return null;
}

export default PortfolioMotion;
