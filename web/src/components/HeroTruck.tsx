import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { TruckArt } from './TruckArt';

/**
 * One animated element on the page, as the design rules require. A low poly LCV
 * lit with a gold rim, turning slowly and pushing slightly closer as the page
 * scrolls. Under prefers-reduced-motion, or without WebGL, the SVG still is used.
 */
export function HeroTruck() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [reduced, setReduced] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduced || failed) return;
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(7.6, 4.1, 9.2);
    camera.lookAt(0, 1.15, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    const body = new THREE.MeshStandardMaterial({ color: 0x1b2a3a, metalness: 0.55, roughness: 0.42 });
    const darker = new THREE.MeshStandardMaterial({ color: 0x101c28, metalness: 0.5, roughness: 0.55 });
    const gold = new THREE.MeshStandardMaterial({
      color: 0xc9a227,
      metalness: 0.8,
      roughness: 0.26,
      emissive: 0x2a1f04,
      emissiveIntensity: 1.1,
    });
    const glass = new THREE.MeshStandardMaterial({ color: 0x0a1420, metalness: 0.95, roughness: 0.12 });
    const tyre = new THREE.MeshStandardMaterial({ color: 0x0d1116, roughness: 0.92 });

    const truck = new THREE.Group();

    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      truck.add(mesh);
      return mesh;
    };

    add(new THREE.BoxGeometry(5.7, 0.22, 1.9), darker, 0, 0.62, 0);
    add(new THREE.BoxGeometry(3.5, 1.95, 2.05), body, -0.75, 1.72, 0);
    add(new THREE.BoxGeometry(3.42, 0.06, 2.12), gold, -0.75, 2.7, 0);

    add(new THREE.BoxGeometry(1.75, 1.55, 2.02), body, 2.05, 1.5, 0);
    add(new THREE.BoxGeometry(0.08, 0.78, 1.72), glass, 2.94, 1.78, 0);
    add(new THREE.BoxGeometry(0.9, 0.62, 2.04), darker, 2.42, 0.95, 0);
    add(new THREE.BoxGeometry(1.1, 0.06, 2.1), gold, 2.3, 2.29, 0);

    add(new THREE.BoxGeometry(0.16, 0.3, 1.94), darker, 3.16, 0.72, 0);
    add(new THREE.BoxGeometry(5.5, 0.12, 0.12), gold, 0, 1.0, 1.02);
    add(new THREE.BoxGeometry(5.5, 0.12, 0.12), gold, 0, 1.0, -1.02);

    const wheelGeometry = new THREE.CylinderGeometry(0.46, 0.46, 0.32, 22);
    const rimGeometry = new THREE.CylinderGeometry(0.19, 0.19, 0.34, 16);
    for (const x of [1.95, -0.55, -1.95]) {
      for (const z of [1.02, -1.02]) {
        const wheel = new THREE.Mesh(wheelGeometry, tyre);
        wheel.position.set(x, 0.5, z);
        wheel.rotation.x = Math.PI / 2;
        truck.add(wheel);
        const rim = new THREE.Mesh(rimGeometry, gold);
        rim.position.set(x, 0.5, z);
        rim.rotation.x = Math.PI / 2;
        truck.add(rim);
      }
    }

    truck.rotation.y = -0.5;
    scene.add(truck);

    scene.add(new THREE.AmbientLight(0x22303f, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(6, 9, 7);
    scene.add(key);
    const rim = new THREE.PointLight(0xc9a227, 26, 26, 2);
    rim.position.set(-5.5, 3.4, -5);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0x6f8ba8, 0.8);
    fill.position.set(-6, 2, 5);
    scene.add(fill);

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let visible = true;
    const visibility = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    visibility.observe(mount);

    let frame = 0;
    let start = performance.now();
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      if (!visible) return;
      const elapsed = time - start;
      const scroll = Math.min(window.scrollY / 420, 1);
      const targetZ = 9.2 - scroll * 1.1;
      camera.position.z += (targetZ - camera.position.z) * 0.06;
      camera.lookAt(0, 1.15, 0);
      truck.rotation.y = -0.5 + Math.sin(elapsed * 0.00042) * 0.14;
      truck.position.y = Math.sin(elapsed * 0.0011) * 0.035;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else if (material) material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [reduced, failed]);

  if (reduced || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <TruckArt className="w-full max-w-xl" />
      </div>
    );
  }

  return <div ref={mountRef} className="h-full min-h-[260px] w-full sm:min-h-[340px]" aria-hidden="true" />;
}
