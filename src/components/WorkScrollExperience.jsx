import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function WorkScrollExperience({ projects, workCategory, onSelectProject }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const stagesRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasRef.current;
    const stageHost = stagesRef.current;
    if (!section || !host || !stageHost || !projects.length) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    let frameId;
    let resizeObserver;
    let context;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#061923");
      scene.fog = new THREE.FogExp2("#061923", 0.026);
      const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 180);
      camera.position.set(0, 1.4, 16);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0x9deaff, 0x06101d, 2.2));
      const cyanLight = new THREE.PointLight(0x00eaff, 42, 70);
      cyanLight.position.set(-5, 5, 8);
      scene.add(cyanLight);
      const violetLight = new THREE.PointLight(0x9d63ff, 34, 70);
      violetLight.position.set(5, -2, -20);
      scene.add(violetLight);

      const floors = [];
      const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x103d4b, metalness: 0.42, roughness: 0.46, emissive: 0x031b28 });
      for (let i = 0; i < projects.length + 2; i += 1) {
        const floor = new THREE.Group();
        const slab = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x102c3b : 0x0b3542, transparent: true, opacity: 0.82 }));
        slab.rotation.x = -Math.PI / 2;
        slab.position.y = -5.2;
        floor.add(slab);
        const grid = new THREE.GridHelper(46, 28, i % 2 ? 0x00a9bd : 0x735bca, 0x174253);
        grid.position.set(0, -5.15, 0);
        floor.add(grid);
        for (let j = 0; j < 8; j += 1) {
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 2.5 + (j % 3), 7), floorMaterial);
          const side = j % 2 ? 1 : -1;
          pillar.position.set(side * (4 + (j % 3) * 1.3), -3.7, -8 - j * 1.6);
          floor.add(pillar);
        }
        floor.position.z = -i * 8;
        scene.add(floor);
        floors.push(floor);
      }

      const bubblesCount = 620;
      const positions = new Float32Array(bubblesCount * 3);
      for (let i = 0; i < bubblesCount; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
        positions[i * 3 + 2] = -Math.random() * projects.length * 9;
      }
      const bubbleGeometry = new THREE.BufferGeometry();
      bubbleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const bubbles = new THREE.Points(bubbleGeometry, new THREE.PointsMaterial({ color: 0x9dfaff, size: 0.06, transparent: true, opacity: 0.7 }));
      scene.add(bubbles);

      const capsules = [];
      for (let i = 0; i < projects.length; i += 1) {
        const capsule = new THREE.Group();
        const shellA = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.82, 1.45, 8, 24),
          new THREE.MeshPhysicalMaterial({ color: 0x0b3446, metalness: 0.72, roughness: 0.16, clearcoat: 1, emissive: 0x06445b, emissiveIntensity: 0.8 }),
        );
        const shellB = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.82, 1.45, 8, 24),
          new THREE.MeshPhysicalMaterial({ color: 0x174e62, metalness: 0.58, roughness: 0.18, clearcoat: 1, emissive: 0x073a55, emissiveIntensity: 0.75 }),
        );
        shellA.scale.set(0.52, 1, 1);
        shellB.scale.set(0.52, 1, 1);
        shellA.position.x = -0.48;
        shellB.position.x = 0.48;
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 2), new THREE.MeshBasicMaterial({ color: 0x9cffff, wireframe: true }));
        const halo = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0x00eaff, transparent: true, opacity: 0.7 }));
        capsule.add(shellA, shellB, core, halo);
        capsule.position.set(0, 0.1, 8 - i * 8);
        capsule.rotation.z = Math.PI / 2;
        scene.add(capsule);
        capsules.push({ capsule, shellA, shellB, core, halo });
      }

      const stageNodes = [...stageHost.querySelectorAll("[data-work-stage]")];
      const floorCounter = section.querySelector(".work-floor-indicator strong");
      const setProgress = (progress) => {
        const count = projects.length;
        const position = Math.min(progress * count, count - 0.0001);
        const active = Math.max(0, Math.floor(position));
        if (floorCounter) floorCounter.textContent = String(active + 1).padStart(2, "0");
        const local = position - active;
        stageNodes.forEach((node, index) => {
          node.classList.toggle("is-active", index === active);
          node.classList.toggle("is-past", index < active);
        });
        section.style.setProperty("--work-progress", String(progress));
        section.style.setProperty("--work-step", String(active + 1));
        capsules.forEach((item, index) => {
          const distance = index - position;
          const opening = index === active ? Math.max(0, Math.min(1, (local - 0.22) / 0.48)) : index < active ? 1 : 0;
          item.capsule.scale.setScalar(Math.max(0.18, 1 - Math.abs(distance) * 0.55));
          item.capsule.position.y = 0.1 + Math.sin((local + index) * Math.PI) * 0.18;
          item.capsule.rotation.y = distance * 0.12;
          item.shellA.position.x = -0.48 - opening * 1.05;
          item.shellB.position.x = 0.48 + opening * 1.05;
          item.shellA.rotation.z = -opening * 0.35;
          item.shellB.rotation.z = opening * 0.35;
          item.core.scale.setScalar(0.45 + opening * 0.9);
          item.halo.rotation.z += 0.001;
          item.halo.scale.setScalar(0.7 + opening * 0.35);
        });
        const palettes = ["#061923", "#071d2b", "#101a35", "#102536", "#171a36", "#09232d"];
        const palette = palettes[active % palettes.length];
        scene.background.set(palette);
        scene.fog.color.set(palette);
        scene.fog.density = 0.027 - local * 0.009;
        cyanLight.intensity = 34 + Math.sin(progress * Math.PI * 5) * 8;
        violetLight.intensity = 22 + local * 18;
        camera.position.z = 12 - position * 8;
        camera.position.y = 1.35 - Math.sin(local * Math.PI) * 1.1;
        camera.position.x = Math.sin(position * 0.8) * 0.9;
        camera.rotation.z = Math.sin(position * 0.65) * 0.025;
      };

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

      if (!reducedMotion) {
        context = gsap.context(() => {
          const progress = { value: 0 };
          gsap.to(progress, {
            value: 1,
            ease: "none",
            onUpdate: () => setProgress(progress.value),
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=" + Math.max(projects.length * 92, 460) + "%",
              scrub: 1.05,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
        }, section);
      } else {
        setProgress(0);
      }

      const render = () => {
        if (!reducedMotion) {
          bubbles.rotation.y += 0.00035;
          capsules.forEach(({ core, halo }) => {
            core.rotation.x += 0.0025;
            core.rotation.y += 0.0035;
            halo.rotation.z += 0.0015;
          });
        }
        renderer.render(scene, camera);
        if (!reducedMotion) frameId = requestAnimationFrame(render);
      };
      render();

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver?.disconnect();
        context?.revert();
        scene.traverse((object) => {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material?.dispose();
        });
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    } catch (error) {
      console.warn("Work sequence could not be initialized.", error);
      renderer?.dispose();
      return undefined;
    }
  }, [projects, workCategory]);

  return (
    <div className="work-scroll-experience" ref={sectionRef} aria-label="Scroll through selected projects">
      <div className="work-world-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="work-world-shade" aria-hidden="true" />
      <div className="work-world-hud">
        <span>UNDERWATER ARCHIVE // PROJECT DESCENT</span>
        <span>SCROLL TO OPEN THE NEXT CAPSULE</span>
      </div>
      <div className="work-floor-indicator"><span>FLOOR</span><strong>{String(1).padStart(2, "0")}</strong><i> / {String(projects.length).padStart(2, "0")}</i></div>
      <div className="work-stages" ref={stagesRef}>
        {projects.map(([id, type, name, description, tags, url, image], index) => (
          <article className={index === 0 ? "work-stage is-active" : "work-stage"} data-work-stage key={name}>
            <div className="work-capsule-shell" aria-hidden="true">
              <span className="capsule-half capsule-half-left" />
              <span className="capsule-half capsule-half-right" />
              <span className="capsule-core" />
            </div>
            <div className="work-project-panel">
              <div className="work-project-visual">
                {image ? (
                  workCategory === "graphic" ? (
                    <button type="button" className="work-project-image-button" onClick={() => onSelectProject?.([id, type, name, description, tags, url, image])}>
                      <img src={image} alt={name} />
                      <span>OPEN FULL DESIGN ↗</span>
                    </button>
                  ) : (
                    <img src={image} alt={name} />
                  )
                ) : (
                  <div className="work-live-preview">
                    <div className="work-browser-mockup">
                      <div className="work-browser-bar"><i /><i /><i /><span>{url.startsWith("http") ? new URL(url).hostname.replace(/^www\\./, "") : "SOLDADO / DESIGN ARCHIVE"}</span></div>
                      <div className="work-browser-content"><small>DIGITAL EXPERIENCE / {id}</small><strong>{name}</strong><em>DESIGNED TO MOVE IDEAS FORWARD.</em><b>↗</b></div>
                    </div>
                    <iframe src={url} title={name + " live project preview"} loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" />
                  </div>
                )}
              </div>
              <div className="work-project-copy">
                <small>{id} / {type} <span>FLOOR {String(index + 1).padStart(2, "0")}</span></small>
                <h3>{name}</h3>
                <p>{description}</p>
                <div className="work-project-tags">{tags}</div>
                <a href={url} target="_blank" rel="noreferrer">{workCategory === "graphic" ? "EXPLORE DESIGN / CONTACT" : "EXPLORE PROJECT"} <b>↗</b></a>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="work-bottom-cue"><span /> SCROLL TO DESCEND <span /></div>
    </div>
  );
}

export default WorkScrollExperience;
