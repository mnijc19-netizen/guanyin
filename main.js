// threejs-viewer-final/main.js
//
// Entry point for the Three.js GLB viewer.  Imports the core
// library and helper classes using module specifiers defined in
// index.html's import map.  Sets up a scene, camera, renderer,
// basic lighting and controls, then loads a GLB model.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;

init();
animate();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const aspect = window.innerWidth / window.innerHeight;
  camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
  camera.position.set(3, 2, 5);
  const canvas = document.getElementById('canvas');
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.8, 0);
  controls.enableDamping = true;
  controls.update();
  // Basic lighting: add ambient and directional lights.  The ambient
  // light provides uniform base illumination to ensure that shaded
  // surfaces are never completely black.  A hemispherical light is
  // also added to simulate light coming from the sky and bouncing
  // off the ground.  Finally, a directional light acts like the sun,
  // casting highlights and subtle shadows.  These adjustments help
  // brighten the model and avoid the dark appearance noted by the
  // user【673271169493469†L74-L78】【673271169493469†L134-L146】.

  // Ambient light: soft, uniform lighting (intensity 0.7)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  // Hemisphere light: simulates a bright sky and darker ground.  The
  // sky color is white and the ground color is a soft grey.  A
  // slightly higher intensity helps illuminate recessed areas.
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  // Directional light: acts like the sun.  Increased intensity and
  // positioned above the model to provide directional highlights.
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 7.5);
  scene.add(directionalLight);
  const loader = new GLTFLoader();
  loader.load(
    'model.glb',
    (gltf) => {
      const root = gltf.scene;
      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      root.position.sub(center);

      // Override materials to create a white porcelain look.  Porcelain
      // is non‑metallic with a subtle glossy surface and a clearcoat
      // layer.  MeshPhysicalMaterial supports these properties.  For
      // each mesh in the loaded model, replace its material with a
      // new MeshPhysicalMaterial.  See the documentation for the
      // importance of using low metalness and moderate roughness to
      // achieve ceramics【673271169493469†L74-L78】【673271169493469†L134-L146】.
      root.traverse((child) => {
        if (child.isMesh) {
          // Dispose of the old material to free GPU resources.
          if (child.material) {
            child.material.dispose();
          }
          child.material = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,       // pure white color for porcelain
            metalness: 0.0,        // ceramics are non‑metallic
            roughness: 0.2,        // slight roughness for soft reflections
            clearcoat: 1.0,        // high clearcoat for a glossy finish
            clearcoatRoughness: 0.05,
            reflectivity: 0.4      // moderate reflectivity for subtle specular highlights
          });
        }
      });

      scene.add(root);
    },
    undefined,
    (error) => {
      console.error('Error loading GLB model:', error);
    }
  );
  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  const aspect = window.innerWidth / window.innerHeight;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}