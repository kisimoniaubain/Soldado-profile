import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function ImmersiveWorks({ items, category, onPreview }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const cardsRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasRef.current;
    const cards = cardsRef.current;
    if (!section || !host || !cards || !items.length) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    let raf = 0;
    let resizeObserver;
    let gsapContext;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#03131d");
      scene.fog = new THREE.FogExp2("#062b3a", 0.035);
      const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 180);
      camera.position.set(0, 1.2, 2.4);

      renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0x8ceeff, 0x07121e, 2.1));
      const sunBeam = new THREE.SpotLight(0x7deeff, 95, 70, Math.PI / 5, 0.72, 1.4);
      sunBeam.position.set(-5, 12, 2);
      sunBeam.target.position.set(0, -3, -20);
      scene.add(sunBeam, sunBeam.target);
      const cyanLight = new THREE.PointLight(0x00eaff, 38, 32);
      cyanLight.position.set(2, 1, -8);
      scene.add(cyanLight);
      const violetLight = new THREE.PointLight(0x8b69ff, 34, 40);
      violetLight.position.set(-5, -1, -32);
      scene.add(violetLight);

      const world = new THREE.Group();
      scene.add(world);

      const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x092c3a, roughness: 0.38, metalness: 0.28,
        emissive: 0x031b29, emissiveIntensity: 0.6,
      });
      for (let i = 0; i < Math.max(4, items.length + 1); i += 1) {
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 24, 1, 1), floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -4.8 - (i % 3) * 0.25, -i * 11.5 - 3);
        world.add(floor);

        const grid = new THREE.GridHelper(42, 32, 0x087f91, 0x124455);
        grid.position.set(0, -4.72 - (i % 3) * 0.25, -i * 11.5 - 3);
        grid.material.transparent = true;
        grid.material.opacity = 0.28;
        world.add(grid);

        // Tall rock-like structures frame each project floor.
        for (let side = -1; side <= 1; side += 2) {
          const height = 2.8 + ((i * 7 + side * 3) % 5) * 0.65;
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.52, height, 7),
            new THREE.MeshStandardMaterial({
              color: i % 2 ? 0x24485a : 0x163e50,
              roughness: 0.78, metalness: 0.18, emissive: 0x062b3a,
            }),
          );
          pillar.position.set(side * (4.1 + (i % 2) * 0.8), -3.1 + height / 2, -i * 11.5 - 3);
          pillar.rotation.z = side * (0.08 + (i % 3) * 0.035);
          world.add(pillar);

          const coral = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.72 + (i % 3) * 0.2, 1),
            new THREE.MeshStandardMaterial({ color: 0x176d78, roughness: 0.62, emissive: 0x06333b }),
          );
          coral.position.set(side * (5.2 + (i % 2)), -3.8, -i * 11.5 - 5.2);
          coral.scale.set(1.2, 0.7, 1);
          world.add(coral);
        }
      }

      // A drifting field of bubbles, suspended dust and plankton-like particles.
      const particleCount = 1100;
      const particlePositions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 20;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 13;
        particlePositions[i * 3 + 2] = 5 - Math.random() * (items.length * 11.5 + 28);
      }
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({ color: 0xa4f5ff, size: 0.065, transparent: true, opacity: 0.76, sizeAttenuation: true }),
      );
      world.add(particles);

      const capsuleSets = items.map((item, index) => {
        const capsule = new THREE.Group();
        const shellA = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.78, 1.85, 10, 28),
          new THREE.MeshPhysicalMaterial({
            color: index % 2 ? 0x152c53 : 0x0b4251,
            metalness: 0.62, roughness: 0.17, clearcoat: 1,
            emissive: index % 2 ? 0x17104a : 0x063c49, emissiveIntensity: 0.7,
          }),
        );
        const shellB = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.78, 1.85, 10, 28),
          new THREE.MeshPhysicalMaterial({
            color: 0x244a68, metalness: 0.56, roughness: 0.19,
            clearcoat: 1, emissive: 0x092d49, emissiveIntensity: 0.65,
          }),
        );
        shellA.scale.set(0.53, 1, 1);
        shellB.scale.set(0.53, 1, 1);
        shellA.position.x = -0.42;
        shellB.position.x = 0.42;
        capsule.add(shellA, shellB);

        const innerRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.25, 0.025, 8, 80),
          new THREE.MeshBasicMaterial({ color: 0x63f4ff, transparent: true, opacity: 0.85 }),
        );
        innerRing.rotation.y = Math.PI / 2;
        capsule.add(innerRing);
        const core = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.78, 2),
          new THREE.MeshBasicMaterial({ color: 0x9dfaff, wireframe: true }),
        );
        capsule.add(core);
        const glow = new THREE.PointLight(0x00eaff, 28, 10);
        capsule.add(glow);
        capsule.position.set(0, 0.1, -index * 11.5 - 3);
        capsule.rotation.z = Math.PI / 2;
        world.add(capsule);
        return { capsule, shellA, shellB, core, innerRing, item };
      });

      const resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        renderer.render(scene, camera);
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      const progress = { value: 0 };
      const cardNodes = [...cards.querySelectorAll("[data-work-card]")];
      const updateCards = (value) => {
        const index = Math.min(items.length - 1, Math.round(value * (items.length - 1)));
        cardNodes.forEach((node, nodeIndex) => {
          const distance = Math.abs(value * (items.length - 1) - nodeIndex);
          const active = distance < 0.48;
          node.classList.toggle("is-active", active);
          node.style.setProperty("--card-distance", Math.min(distance, 1.5));
        });
      };

      const renderJourney = () => {
        const p = progress.value;
        const position = p * (items.length - 1);
        const floorIndex = Math.floor(position);
        const local = position - floorIndex;
        camera.position.z = 2.2 - position * 11.5;
        camera.position.y = 1.15 - Math.sin(position * 0.85) * 1.25;
        camera.position.x = Math.sin(position * 0.72) * 1.25;
        camera.rotation.x = -0.025 + Math.sin(position * 0.6) * 0.025;
        camera.rotation.y = Math.sin(position * 0.72) * -0.045;
        scene.fog.density = 0.031 + Math.sin(position * 0.55) * 0.009;
        scene.background.set(floorIndex % 2 ? "#071326" : "#031923");
        particles.rotation.y = position * 0.018;
        particles.rotation.x = Math.sin(position * 0.4) * 0.04;

        capsuleSets.forEach((set, index) => {
          const distance = Math.abs(position - index);
          const open = Math.max(0, 1 - distance * 1.5);
          set.capsule.scale.setScalar(0.72 + open * 0.36);
          set.capsule.rotation.y = Math.sin(position * 0.4 + index) * 0.13;
          set.shellA.position.x = -0.42 - open * 1.15;
          set.shellB.position.x = 0.42 + open * 1.15;
          set.shellA.rotation.z = -open * 0.42;
          set.shellB.rotation.z = open * 0.42;
          set.core.scale.setScalar(0.35 + open * 0.95);
          set.core.rotation.x += 0.0015;
          set.core.rotation.y += 0.002;
          set.innerRing.rotation.z = position * 0.18;
        });

        // Each floor changes its light temperature as the camera descends.
        cyanLight.position.set(Math.sin(position) * 3, 1.5, camera.position.z - 5);
        violetLight.position.set(-4 + Math.cos(position * 0.4) * 2, -1, camera.position.z - 12);
        updateCards(p);
        renderer.render(scene, camera);
      };

      if (!reducedMotion) {
        gsapContext = gsap.context(() => {
          gsap.to(progress, {
            value: 1,
            ease: "none",
            onUpdate: renderJourney,
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.max(items.length, 1) * 92}%`,
              scrub: 1.1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
        }, section);
      } else {
        renderJourney();
      }

      const animate = () => {
        if (!reducedMotion) {
          particles.rotation.y += 0.00018;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(animate);
        }
      };
      resize();
      if (!reducedMotion) animate();

      return () => {
        cancelAnimationFrame(raf);
        resizeObserver?.disconnect();
        gsapContext?.revert();
        scene.traverse((object) => {
          object.geometry?.dispose?.();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material?.dispose?.();
        });
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    } catch (error) {
      console.warn("Immersive works experience could not be initialized.", error);
      renderer?.dispose();
      return undefined;
    }
  }, [items, category]);

  return (
    <section className="immersive-works" ref={sectionRef} aria-label="Selected projects, revealed through an underwater journey">
      <div className="immersive-works-world" ref={canvasRef} aria-hidden="true" />
      <div className="immersive-works-shade" aria-hidden="true" />
      <div className="immersive-works-hud">
        <span>SUBMERGED PROJECT ARCHIVE</span>
        <span>{String(items.length).padStart(2, "0")} OBJECTS // {category === "web" ? "DIGITAL BUILDS" : "VISUAL STUDIES"}</span>
      </div>
      <div className="immersive-works-floor-label" aria-hidden="true">SCROLL TO DESCEND <i /> CAPSULES OPEN ON APPROACH</div>
      <div className="immersive-works-cards" ref={cardsRef}>
        {items.map((item, index) => (
          <article className={`immersive-work-card${index === 0 ? " is-active" : ""}`} data-work-card key={item.id + item.name}>
            <div className="work-capsule-shell" aria-hidden="true">
              <span className="work-capsule-half work-capsule-half-a" />
              <span className="work-capsule-half work-capsule-half-b" />
              <span className="work-capsule-glow" />
            </div>
            <div className="immersive-work-content">
              <div className="immersive-work-meta">
                <span>FLOOR {String(index + 1).padStart(2, "0")} / {item.type}</span>
                <span>{String(index + 1).padStart(2, "0")} — {String(items.length).padStart(2, "0")}</span>
              </div>
              <div className="immersive-work-preview">
                {item.image ? (
                  <img src={item.image} alt={item.name} loading="lazy" />
                ) : item.kind === "web" ? (
                  <iframe
                    src={item.url}
                    title={`${item.name} website preview`}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin allow-popups"
                  />
                ) : (
                  <div className="immersive-work-placeholder"><span>CREATIVE OBJECT</span><strong>{item.name}</strong></div>
                )}
                <span className="immersive-preview-index">OBJECT_{item.id}</span>
              </div>
              <div className="immersive-work-details">
                <div>
                  <small>{item.type} / SELECTED WORK</small>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <span className="immersive-work-tags">{item.tags}</span>
                </div>
                {item.kind === "graphic" ? (
                  <button type="button" onClick={() => onPreview?.(item)}>EXPAND DESIGN ↗</button>
                ) : (
                  <a href={item.url} target="_blank" rel="noreferrer">EXPLORE PROJECT ↗</a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ImmersiveWorks;
