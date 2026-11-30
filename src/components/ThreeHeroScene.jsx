import { useEffect, useRef } from "react";
import * as THREE from "three";

function ThreeHeroScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 7.5);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      const composition = new THREE.Group();
      scene.add(composition);

      const outerCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.25, 1),
        new THREE.MeshBasicMaterial({
          color: 0x00f5ff,
          wireframe: true,
          transparent: true,
          opacity: 0.48,
        }),
      );
      composition.add(outerCore);

      const innerCore = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.78, 1),
        new THREE.MeshBasicMaterial({
          color: 0xffb1c5,
          wireframe: true,
          transparent: true,
          opacity: 0.3,
        }),
      );
      innerCore.rotation.set(0.5, 0.3, 0.2);
      composition.add(innerCore);

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.008, 8, 180),
        new THREE.MeshBasicMaterial({
          color: 0x75eaf0,
          transparent: true,
          opacity: 0.5,
        }),
      );
      orbit.rotation.set(0.95, 0.25, -0.4);
      composition.add(orbit);

      const particleCount = 360;
      const particlePositions = new Float32Array(particleCount * 3);
      for (let index = 0; index < particleCount; index += 1) {
        const radius = 2.2 + Math.random() * 3.4;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        particlePositions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
        particlePositions[index * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        particlePositions[index * 3 + 2] = radius * Math.cos(phi);
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(particlePositions, 3),
      );
      const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
          color: 0xb8fbff,
          size: 0.018,
          transparent: true,
          opacity: 0.62,
          sizeAttenuation: true,
        }),
      );
      scene.add(particles);

      const pointer = { x: 0, y: 0 };
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        composition.position.set(width > 900 ? 1.9 : 0.65, width > 900 ? 0 : -0.2, 0);
        renderer.render(scene, camera);
      };

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      const handlePointerMove = (event) => {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", handlePointerMove, { passive: true });

      let frameId = 0;
      const animate = () => {
        if (!reducedMotion) {
          composition.rotation.y += 0.0022;
          composition.rotation.x += (pointer.y * 0.12 - composition.rotation.x) * 0.008;
          composition.rotation.z += (pointer.x * 0.08 - composition.rotation.z) * 0.008;
          innerCore.rotation.y -= 0.003;
          orbit.rotation.z += 0.0014;
          particles.rotation.y -= 0.00035;
        }
        renderer.render(scene, camera);
        if (!reducedMotion) frameId = requestAnimationFrame(animate);
      };

      animate();

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", handlePointerMove);
        outerCore.geometry.dispose();
        outerCore.material.dispose();
        innerCore.geometry.dispose();
        innerCore.material.dispose();
        orbit.geometry.dispose();
        orbit.material.dispose();
        particleGeometry.dispose();
        particles.material.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      };
    } catch (error) {
      console.warn("The 3D hero scene could not be initialized.", error);
      renderer?.dispose();
      return undefined;
    }
  }, []);

  return <div ref={hostRef} className="hero-three-canvas" aria-hidden="true" />;
}

export default ThreeHeroScene;
