import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function ScrollJourney() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const copyRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvasHost = canvasRef.current;
    const copy = copyRef.current;
    if (!section || !canvasHost || !copy) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    let frameId = 0;
    let context;
    let resizeObserver;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#07131c");
      scene.fog = new THREE.FogExp2("#07131c", 0.035);
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
      camera.position.set(0, 1.4, 12);

      renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(canvasHost.clientWidth, canvasHost.clientHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      canvasHost.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0x9ceeff, 0x07111e, 2.1));
      const keyLight = new THREE.PointLight(0x00eaff, 34, 30);
      keyLight.position.set(2, 4, 4);
      scene.add(keyLight);
      const pinkLight = new THREE.PointLight(0xff4f9a, 26, 26);
      pinkLight.position.set(-4, -2, -4);
      scene.add(pinkLight);

      const world = new THREE.Group();
      scene.add(world);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(100, 100),
        new THREE.MeshBasicMaterial({ color: 0x081b28, transparent: true, opacity: 0.72 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -5.2;
      world.add(floor);

      const columns = new THREE.Group();
      const columnMaterial = new THREE.MeshStandardMaterial({ color: 0x174b60, metalness: 0.45, roughness: 0.28, emissive: 0x062b42 });
      for (let i = 0; i < 26; i += 1) {
        const height = 2.2 + Math.random() * 6;
        const column = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.38, height, 7), columnMaterial);
        const side = i % 2 ? 1 : -1;
        column.position.set(side * (2.8 + Math.random() * 5), -1.2 + height * 0.28, -i * 1.15 - 3);
        column.rotation.z = (Math.random() - 0.5) * 0.18;
        columns.add(column);
      }
      world.add(columns);

      const bubblesCount = 520;
      const bubblePositions = new Float32Array(bubblesCount * 3);
      for (let i = 0; i < bubblesCount; i += 1) {
        bubblePositions[i * 3] = (Math.random() - 0.5) * 18;
        bubblePositions[i * 3 + 1] = (Math.random() - 0.5) * 13;
        bubblePositions[i * 3 + 2] = -Math.random() * 44;
      }
      const bubbleGeometry = new THREE.BufferGeometry();
      bubbleGeometry.setAttribute("position", new THREE.BufferAttribute(bubblePositions, 3));
      const bubbles = new THREE.Points(bubbleGeometry, new THREE.PointsMaterial({ color: 0x9cf8ff, size: 0.055, transparent: true, opacity: 0.75, sizeAttenuation: true }));
      world.add(bubbles);

      const portal = new THREE.Group();
      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x00eaff, transparent: true, opacity: 0.72 });
      for (let i = 0; i < 5; i += 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6 + i * 0.48, 0.018, 8, 120), ringMaterial);
        ring.position.z = -i * 1.35;
        ring.rotation.x = (i % 2 ? 0.3 : -0.3);
        portal.add(ring);
      }
      portal.position.set(0, 0.2, -12);
      world.add(portal);

      const capsule = new THREE.Group();
      const shellMaterial = new THREE.MeshPhysicalMaterial({ color: 0x0a2634, metalness: 0.7, roughness: 0.18, clearcoat: 1, emissive: 0x073f50, emissiveIntensity: 0.65 });
      const leftShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.2, 8, 24), shellMaterial);
      const rightShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.2, 8, 24), new THREE.MeshPhysicalMaterial({ color: 0x153d51, metalness: 0.55, roughness: 0.2, clearcoat: 1, emissive: 0x092b44, emissiveIntensity: 0.7 }));
      leftShell.scale.set(0.48, 1, 1);
      rightShell.scale.set(0.48, 1, 1);
      leftShell.position.x = -0.43;
      rightShell.position.x = 0.43;
      capsule.add(leftShell, rightShell);
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 2), new THREE.MeshBasicMaterial({ color: 0x9cffff, wireframe: true }));
      capsule.add(core);
      const coreGlow = new THREE.PointLight(0x00eaff, 22, 9);
      capsule.add(coreGlow);
      capsule.position.set(0, 0, -21);
      capsule.rotation.z = Math.PI / 2;
      world.add(capsule);

      const grid = new THREE.GridHelper(80, 50, 0x087d91, 0x123343);
      grid.position.set(0, -5.1, -30);
      world.add(grid);

      const resize = () => {
        const width = Math.max(canvasHost.clientWidth, 1);
        const height = Math.max(canvasHost.clientHeight, 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        renderer.render(scene, camera);
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvasHost);

      const journey = { progress: 0 };
      const stageNodes = [...copy.querySelectorAll("[data-journey-stage]")];
      const setStage = (progress) => {
        const index = progress < 0.32 ? 0 : progress < 0.68 ? 1 : 2;
        stageNodes.forEach((node, nodeIndex) => {
          node.classList.toggle("is-active", nodeIndex === index);
        });
      };

      if (!reducedMotion) {
        context = gsap.context(() => {
          gsap.to(journey, {
            progress: 1,
            ease: "none",
            onUpdate: () => {
              const p = journey.progress;
              camera.position.z = 12 - p * 31;
              camera.position.y = 1.4 - Math.sin(p * Math.PI) * 2.2;
              camera.position.x = Math.sin(p * Math.PI * 1.4) * 1.05;
              camera.rotation.z = Math.sin(p * Math.PI * 1.2) * 0.035;
              portal.rotation.z = p * 0.7;
              portal.scale.setScalar(0.7 + p * 0.55);
              capsule.position.z = -21 + p * 10.5;
              capsule.rotation.y = p * 1.4;
              capsule.rotation.z = Math.PI / 2 + p * 0.4;
              leftShell.position.x = -0.43 - p * 0.8;
              leftShell.rotation.z = -p * 0.45;
              rightShell.position.x = 0.43 + p * 0.8;
              rightShell.rotation.z = p * 0.45;
              core.scale.setScalar(0.6 + p * 0.8);
              scene.fog.density = 0.035 - p * 0.018;
              scene.background.set(p > 0.68 ? "#090d19" : "#07131c");
              setStage(p);
              renderer.render(scene, camera);
            },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=260%",
              scrub: 1.15,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
        }, section);
      } else {
        camera.position.set(0, 0, 5);
        capsule.position.z = -2;
        setStage(0.5);
      }

      const animate = () => {
        if (!reducedMotion) {
          bubbles.rotation.y += 0.00045;
          columns.rotation.y = Math.sin(performance.now() * 0.00015) * 0.025;
          core.rotation.x += 0.003;
          core.rotation.y += 0.004;
        }
        renderer.render(scene, camera);
        if (!reducedMotion) frameId = requestAnimationFrame(animate);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver?.disconnect();
        context?.revert();
        scene.traverse((object) => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
            else object.material.dispose();
          }
        });
        renderer.dispose();
        if (renderer.domElement.parentNode === canvasHost) canvasHost.removeChild(renderer.domElement);
      };
    } catch (error) {
      console.warn("Scroll journey could not be initialized.", error);
      renderer?.dispose();
      return undefined;
    }
  }, []);

  return (
    <section className="scroll-journey" ref={sectionRef} aria-label="An immersive journey through my creative process">
      <div className="journey-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="journey-vignette" aria-hidden="true" />
      <div className="journey-copy" ref={copyRef}>
        <div className="journey-topline"><span>SCROLL TO EXPLORE</span><span>01 — 03 / THE CREATIVE UNIVERSE</span></div>
        <article data-journey-stage className="journey-stage is-active">
          <small>01 / THE DESCENT</small>
          <h2>Beyond the <em>surface.</em></h2>
          <p>Every idea starts with a spark. Follow the signal into the world where design and technology meet.</p>
        </article>
        <article data-journey-stage className="journey-stage">
          <small>02 / THE DEEP</small>
          <h2>Explore the <em>unknown.</em></h2>
          <p>Move through a living digital environment shaped by code, motion, and imagination.</p>
        </article>
        <article data-journey-stage className="journey-stage">
          <small>03 / THE REVEAL</small>
          <h2>Ideas take <em>form.</em></h2>
          <p>Open the core: thoughtful engineering and visual craft, brought together as one experience.</p>
        </article>
        <div className="journey-scroll-cue"><span /> KEEP SCROLLING TO DESCEND</div>
      </div>
    </section>
  );
}

export default ScrollJourney;
