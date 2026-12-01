import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

function IntroLoader() {
  const overlayRef = useRef(null);
  const numberRef = useRef(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const overlay = overlayRef.current;
    const number = numberRef.current;
    if (!overlay || !number) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const counter = { value: 0 };
    const timeline = gsap.timeline({
      onComplete: () => setFinished(true),
    });

    timeline.to(counter, {
      value: 100,
      duration: reducedMotion ? 0.15 : 1.45,
      ease: "power2.inOut",
      onUpdate: () => {
        number.textContent = String(Math.round(counter.value)).padStart(2, "0");
      },
    });

    timeline.to(overlay, {
      yPercent: -100,
      duration: reducedMotion ? 0.01 : 0.85,
      ease: "power4.inOut",
    });

    return () => timeline.kill();
  }, []);

  if (finished) return null;

  return (
    <div className="intro-loader" ref={overlayRef} role="status" aria-label="Loading portfolio">
      <div className="intro-loader-top">
        <span>SOLDADO®</span>
        <span>INDEPENDENT DIGITAL CREATIVE</span>
      </div>
      <div className="intro-loader-center">
        <span className="intro-loader-kicker">DESIGNING / DEVELOPING / DELIVERING</span>
        <strong><span ref={numberRef}>00</span><i>%</i></strong>
        <div className="intro-loader-track"><span /></div>
      </div>
      <div className="intro-loader-bottom">
        <span>KISIMONI AUBAIN</span>
        <span>KENYA · EAST AFRICA</span>
      </div>
    </div>
  );
}

export default IntroLoader;
