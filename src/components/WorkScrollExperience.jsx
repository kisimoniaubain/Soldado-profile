import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const palettes = [
  { bg: "#03131d", fog: "#062b3b", light: 0x28d8ee, accent: 0x176e9c },
  { bg: "#071624", fog: "#102c43", light: 0x5ca8ff, accent: 0x315eaa },
  { bg: "#081a22", fog: "#12424a", light: 0x55f0d1, accent: 0x237f78 },
  { bg: "#111426", fog: "#292344", light: 0xb58cff, accent: 0x7051a8 },
  { bg: "#071a2a", fog: "#12394d", light: 0x6edaff, accent: 0x287b9b },
  { bg: "#101b27", fog: "#263c4c", light: 0xffc77a, accent: 0x8e7049 },
];

function makeCapsuleHalf(upper, material) {
  const radius = 0.78;
  const halfLength = 0.92;
  const shape = new THREE.Shape();
  if (upper) {
    shape.moveTo(-halfLength, 0);
    shape.lineTo(halfLength, 0);
    shape.absarc(halfLength, 0, radius, 0, Math.PI / 2, false);
    shape.lineTo(-halfLength, radius);
    shape.absarc(-halfLength, 0, radius, Math.PI / 2, Math.PI, false);
  } else {
    shape.moveTo(-halfLength, 0);
    shape.lineTo(halfLength, 0);
    shape.absarc(halfLength, 0, radius, 0, -Math.PI / 2, true);
    shape.lineTo(-halfLength, -radius);
    shape.absarc(-halfLength, 0, radius, -Math.PI / 2, -Math.PI, true);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.055,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -0.36);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeLabelTexture(project, index) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 1200, 760);
  gradient.addColorStop(0, "#102f42");
  gradient.addColorStop(0.58, "#101a31");
  gradient.addColorStop(1, "#07121f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 760);
  const glow = ctx.createRadialGradient(920, 150, 10, 920, 150, 520);
  glow.addColorStop(0, "rgba(0,234,255,.34)");
  glow.addColorStop(1, "rgba(0,234,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 760);
  ctx.strokeStyle = "rgba(130,240,255,.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 1104, 664);
  ctx.fillStyle = "#7deeff";
  ctx.font = "600 22px Arial";
  ctx.fillText("SOLDADO / DIGITAL WORKS     —     " + String(index + 1).padStart(2, "0"), 88, 112);
  ctx.fillStyle = "#f2fbff";
  ctx.font = "700 86px Arial";
  const words = project[2].split(" ");
  let line = "";
  let y = 350;
  words.forEach((word) => {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > 990) {
      ctx.fillText(line, 88, y);
      line = word;
      y += 102;
    } else line = test;
  });
  if (line) ctx.fillText(line, 88, y);
  ctx.fillStyle = "#a9c4d0";
  ctx.font = "28px Arial";
  const description = project[3] || "A selected digital experience.";
  const shortDescription = description.length > 94 ? description.slice(0, 91) + "..." : description;
  ctx.fillText(shortDescription, 92, 570, 1000);
  ctx.fillStyle = "#70e7f3";
  ctx.font = "600 19px Arial";
  ctx.fillText(project[4] || "DESIGN  /  DEVELOPMENT", 92, 650);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function WorkScrollExperience({ projects, workCategory, onSelectProject }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasRef.current;
    if (!section || !host || !projects.length) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    let resizeObserver;
    let animationFrame;
    let gsapContext;
    const textureLoader = new THREE.TextureLoader();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palettes[0].bg);
    scene.fog = new THREE.FogExp2(palettes[0].fog, 0.025);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 180);
    camera.position.set(0, 0.25, 8.5);
    camera.lookAt(0, 0, -5);

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
      renderer.setSize(host.clientWidth || 1, host.clientHeight || 1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      host.appendChild(renderer.domElement);
    } catch (error) {
      console.warn("WebGL is unavailable for the Works sequence.", error);
      return undefined;
    }

    const ambient = new THREE.HemisphereLight(0xbcefff, 0x07101c, 1.8);
    scene.add(ambient);
    const keyLight = new THREE.PointLight(0x43dff4, 42, 45, 1.6);
    keyLight.position.set(-4, 5, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x638cff, 36, 55, 1.8);
    rimLight.position.set(5, 1, -20);
    scene.add(rimLight);

    const environmentGroups = [];
    const capsules = [];
    const screens = [];
    const screenTextures = [];
    const materials = [];

    projects.forEach((project, index) => {
      const z = -index * 12;
      const palette = palettes[index % palettes.length];
      const environment = new THREE.Group();
      environment.position.z = z;
      scene.add(environment);
      environmentGroups.push(environment);

      const floorMaterial = new THREE.MeshStandardMaterial({
        color: palette.accent,
        metalness: 0.55,
        roughness: 0.62,
        transparent: true,
        opacity: 0.56,
      });
      materials.push(floorMaterial);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 64), floorMaterial);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -5.2;
      environment.add(floor);

      const ringMaterial = new THREE.MeshBasicMaterial({ color: palette.light, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
      materials.push(ringMaterial);
      for (let r = 0; r < 3; r += 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5 + r * 2.3, 0.018, 6, 100), ringMaterial);
        ring.position.set(0, -4.95 + r * 0.04, -1.4);
        ring.rotation.x = Math.PI / 2;
        environment.add(ring);
      }

      const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0x153b4d, metalness: 0.5, roughness: 0.38, emissive: palette.accent, emissiveIntensity: 0.16 });
      materials.push(pillarMaterial);
      for (let p = 0; p < 7; p += 1) {
        const side = p % 2 === 0 ? -1 : 1;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.5, 3.8 + (p % 3) * 0.9, 9), pillarMaterial);
        pillar.position.set(side * (4.3 + (p % 3) * 1.2), -2.8, -2.5 - p * 1.3);
        pillar.rotation.z = side * 0.045;
        environment.add(pillar);
      }

      const capsule = new THREE.Group();
      capsule.position.set(0, 0.2, z - 1.1);
      capsule.rotation.z = -0.13;
      const shellMaterialA = new THREE.MeshPhysicalMaterial({
        color: 0x0a5069,
        metalness: 0.72,
        roughness: 0.17,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        emissive: 0x06384c,
        emissiveIntensity: 0.42,
        side: THREE.DoubleSide,
      });
      const shellMaterialB = new THREE.MeshPhysicalMaterial({
        color: 0x1d7b91,
        metalness: 0.66,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        emissive: 0x07536a,
        emissiveIntensity: 0.36,
        side: THREE.DoubleSide,
      });
      materials.push(shellMaterialA, shellMaterialB);
      const upper = makeCapsuleHalf(true, shellMaterialA);
      const lower = makeCapsuleHalf(false, shellMaterialB);
      upper.position.y = 0.035;
      lower.position.y = -0.035;
      capsule.add(upper, lower);

      const seam = new THREE.Mesh(
        new THREE.BoxGeometry(1.84, 0.035, 0.76),
        new THREE.MeshBasicMaterial({ color: 0x9cf7ff, transparent: true, opacity: 0.82 }),
      );
      materials.push(seam.material);
      seam.position.y = 0;
      capsule.add(seam);

      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.42, 2),
        new THREE.MeshBasicMaterial({ color: 0xb8ffff, wireframe: true }),
      );
      capsule.add(core);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.018, 8, 96),
        new THREE.MeshBasicMaterial({ color: palette.light, transparent: true, opacity: 0.68 }),
      );
      halo.rotation.y = Math.PI / 2;
      capsule.add(halo);
      scene.add(capsule);
      capsules.push({ capsule, upper, lower, seam, core, halo });

      const screenGroup = new THREE.Group();
      const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x102d3d, metalness: 0.72, roughness: 0.24, emissive: palette.accent, emissiveIntensity: 0.18 });
      materials.push(frameMaterial);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.05, 0.2), frameMaterial);
      screenGroup.add(frame);

      let texture;
      const image = project[6];
      if (image && workCategory === "graphic") {
        texture = textureLoader.load(image);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      } else if (image) {
        texture = textureLoader.load(image);
        texture.colorSpace = THREE.SRGBColorSpace;
      } else {
        texture = makeLabelTexture(project, index);
      }
      screenTextures.push(texture);
      const screenMaterial = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      materials.push(screenMaterial);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 2.8), screenMaterial);
      screen.position.z = 0.112;
      screenGroup.add(screen);

      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(4.92, 3.17, 0.055),
        new THREE.MeshBasicMaterial({ color: palette.light, wireframe: true, transparent: true, opacity: 0.34 }),
      );
      edge.position.z = -0.12;
      screenGroup.add(edge);
      screenGroup.position.set(0, 0.2, z - 1.1);
      screenGroup.scale.setScalar(0.001);
      scene.add(screenGroup);
      screens.push(screenGroup);
    });

    const particleCount = Math.min(520, 130 + projects.length * 24);
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 22;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 2] = -Math.random() * projects.length * 12;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x9beeff, size: 0.045, transparent: true, opacity: 0.58, depthWrite: false }),
    );
    scene.add(particles);

    const updateScene = (progress) => {
      const count = projects.length;
      const travel = Math.min(progress * count, count - 0.00001);
      const index = Math.max(0, Math.floor(travel));
      const local = travel - index;
      const palette = palettes[index % palettes.length];
      const capsuleState = capsules[index];
      const screenState = screens[index];

      camera.position.x = Math.sin(index * 0.72 + local * 1.4) * (0.28 + local * 0.42);
      camera.position.y = 0.25 + Math.sin(local * Math.PI) * 0.48;
      const approach = local < 0.28 ? local / 0.28 : 1;
      const cameraDistance = local < 0.35
        ? 8.5 - approach * 3.3
        : local < 0.78
          ? 5.2 - ((local - 0.35) / 0.43) * 1.5
          : 3.7 + ((local - 0.78) / 0.22) * 4.8;
      camera.position.z = 8.5 - index * 12 - (8.5 - cameraDistance);
      camera.lookAt(0, 0.1, camera.position.z - 7.5);
      camera.rotation.z = Math.sin(index * 0.8 + local * Math.PI) * 0.018;

      const opening = THREE.MathUtils.smoothstep(local, 0.22, 0.48);
      const reveal = THREE.MathUtils.smoothstep(local, 0.36, 0.62);
      const retreat = THREE.MathUtils.smoothstep(local, 0.82, 1);
      capsuleState.upper.position.y = 0.035 + opening * 1.05;
      capsuleState.lower.position.y = -0.035 - opening * 1.05;
      capsuleState.upper.rotation.z = -opening * 0.28;
      capsuleState.lower.rotation.z = opening * 0.28;
      capsuleState.seam.scale.x = 1 - opening * 0.9;
      capsuleState.seam.material.opacity = 0.82 * (1 - opening);
      capsuleState.core.scale.setScalar(0.72 + opening * 0.8);
      capsuleState.halo.scale.setScalar(0.7 + opening * 0.48);

      screenState.position.set(0, 0.2 + reveal * 0.16, -index * 12 - 1.1 + reveal * 3.4);
      screenState.scale.setScalar(Math.max(0.001, reveal * 1.18 * (1 - retreat * 0.1)));
      screenState.rotation.y = (1 - reveal) * -0.16;
      screenState.rotation.x = (1 - reveal) * 0.08;

      capsules.forEach((item, i) => {
        if (i !== index) {
          const distance = i - travel;
          item.capsule.scale.setScalar(Math.max(0.001, 1 - Math.abs(distance) * 0.7));
          item.core.rotation.x += 0.0002;
          item.halo.rotation.z += 0.0002;
        } else {
          item.capsule.scale.setScalar(1);
          item.core.rotation.x = local * 1.4;
          item.core.rotation.y = local * 1.8;
          item.halo.rotation.z = local * 0.22;
        }
      });

      screens.forEach((item, i) => {
        if (i !== index) item.scale.setScalar(0.001);
      });

      scene.background.set(palette.bg);
      scene.fog.color.set(palette.fog);
      scene.fog.density = 0.026 - reveal * 0.008;
      keyLight.color.set(palette.light);
      keyLight.position.set(-4 + Math.sin(local * Math.PI) * 2, 4.5, camera.position.z - 2);
      rimLight.color.set(palette.accent);
      rimLight.position.set(5, 1.5, camera.position.z - 12);
      environmentGroups.forEach((group, i) => {
        const distance = Math.abs(i - travel);
        group.visible = distance < 1.8;
        group.scale.setScalar(1 + Math.max(0, 1 - distance) * 0.025);
      });
      particles.rotation.y = progress * 0.08;
      setActiveIndex((current) => current === index ? current : index);
    };

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    let progress = { value: 0 };
    if (reducedMotion) {
      updateScene(0);
    } else {
      gsapContext = gsap.context(() => {
        gsap.to(progress, {
          value: 1,
          ease: "none",
          onUpdate: () => updateScene(progress.value),
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=" + Math.max(projects.length * 105, 560) + "%",
            scrub: 1.1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      }, section);
    }

    const render = () => {
      if (!reducedMotion) {
        particles.rotation.x += 0.00008;
        capsules.forEach(({ core, halo }) => {
          core.rotation.y += 0.0012;
          halo.rotation.z += 0.0005;
        });
      }
      renderer.render(scene, camera);
      if (!reducedMotion) animationFrame = requestAnimationFrame(render);
    };
    render();

    const handleCanvasClick = (event) => {
      if (workCategory !== "graphic" || !onSelectProject) return;
      const bounds = renderer.domElement.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(screens, true);
      if (hits.length) {
        const index = screens.findIndex((screen) => screen === hits[0].object.parent || screen === hits[0].object.parent?.parent);
        if (index >= 0 && projects[index]?.[6]) onSelectProject(projects[index]);
      }
    };
    renderer.domElement.addEventListener("click", handleCanvasClick);

    return () => {
      cancelAnimationFrame(animationFrame);
      renderer.domElement.removeEventListener("click", handleCanvasClick);
      resizeObserver?.disconnect();
      gsapContext?.revert();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      });
      screenTextures.forEach((texture) => texture?.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [projects, workCategory, onSelectProject]);

  const project = projects[activeIndex] || projects[0];
  const projectUrl = project?.[5] || "#contact";
  const isGraphic = workCategory === "graphic";

  return (
    <div className="work-scroll-experience" ref={sectionRef} aria-label="Scroll through selected projects">
      <div className="work-world-canvas" ref={canvasRef} aria-label="Three-dimensional underwater project capsule experience" />
      <div className="work-world-shade" aria-hidden="true" />
      <div className="work-world-hud">
        <span>UNDERWATER ARCHIVE <i>//</i> {isGraphic ? "VISUAL COLLECTION" : "DIGITAL PROJECTS"}</span>
        <span>SCROLL TO DESCEND <b>↓</b></span>
      </div>
      <div className="work-depth-readout">
        <span>LEVEL</span>
        <strong>{String(activeIndex + 1).padStart(2, "0")}</strong>
        <i> / {String(projects.length).padStart(2, "0")}</i>
      </div>
      <div className="work-project-readout" aria-live="polite">
        <small>{project?.[0]} / {project?.[1]}</small>
        <h3>{project?.[2]}</h3>
        <p>{project?.[3]}</p>
        <span>{project?.[4]}</span>
        <a href={projectUrl} target="_blank" rel="noreferrer">
          {isGraphic ? "VIEW DESIGN DETAILS" : "EXPLORE LIVE PROJECT"} <b>↗</b>
        </a>
        {isGraphic && project?.[6] && (
          <button type="button" onClick={() => onSelectProject?.(project)}>OPEN FULL DESIGN</button>
        )}
      </div>
      <div className="work-bottom-cue"><span /> SCROLL TO OPEN THE NEXT CAPSULE <span /></div>
    </div>
  );
}

export default WorkScrollExperience;
