import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

function PortfolioMotion() {
  const rootRef = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });

    const updateScroll = () => ScrollTrigger.update();
    lenis.on("scroll", updateScroll);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      intro
        .from(".hero-copy .telemetry-tag", {
          y: 22,
          autoAlpha: 0,
          duration: 0.55,
        })
        .from(
          ".hero-copy h1",
          { y: 76, autoAlpha: 0, duration: 1.05 },
          "-=0.2",
        )
        .from(
          ".hero-copy > p",
          { y: 25, autoAlpha: 0, duration: 0.7 },
          "-=0.5",
        )
        .from(
          ".hero-actions > *",
          { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.12 },
          "-=0.35",
        )
        .from(
          ".stack-line > *",
          { y: 12, autoAlpha: 0, duration: 0.4, stagger: 0.055 },
          "-=0.25",
        )
        .from(
          ".hero-visual",
          { scale: 0.86, autoAlpha: 0, duration: 1.1 },
          "-=0.95",
        );

      gsap.utils.toArray(".content-section, .contact-section").forEach((section) => {
        const targets = section.querySelectorAll(
          ".section-label, h2, .section-heading > p, .skill-card, .service-card, .project-card, .contact-meta, .contact-form",
        );

        if (!targets.length) return;

        gsap.fromTo(
          targets,
          { y: 34, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.8,
            stagger: 0.065,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 82%",
              once: true,
            },
          },
        );
      });
    }, rootRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });
    requestAnimationFrame(refresh);

    return () => {
      window.removeEventListener("load", refresh);
      context.revert();
      lenis.off("scroll", updateScroll);
      lenis.destroy();
      gsap.ticker.remove(tick);
    };
  }, []);

  return <div ref={rootRef} className="portfolio-motion-root" aria-hidden="true" />;
}

export default PortfolioMotion;
