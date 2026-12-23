import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const cache = new Map();
let loader = null;

function getLoader() {
  if (loader) return loader;
  const draco = new DRACOLoader();
  draco.setDecoderPath('/draco/');
  draco.preload();
  loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  return loader;
}

/**
 * Loads a Draco-compressed GLB model, centers its pivot, normalizes its height
 * to `targetHeight`, tunes materials for Istanbul sunlit atmosphere, and returns
 * a cloned Group + normalized half-extents for cannon-es Box collision.
 */
export async function loadIstanbulGLB(url, { targetHeight = 1.18, tint = null } = {}) {
  if (!cache.has(url)) {
    const job = new Promise((resolve, reject) => {
      getLoader().load(
        url,
        (gltf) => {
          const root = gltf.scene;
          root.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.y, 0.001);
          const scale = targetHeight / maxDim;

          const normalized = new THREE.Group();
          root.position.sub(center);
          root.scale.setScalar(scale);
          normalized.add(root);

          const halfExtents = new THREE.Vector3(
            Math.max(0.18, (size.x * scale) / 2),
            Math.max(0.18, (size.y * scale) / 2),
            Math.max(0.18, (size.z * scale) / 2)
          );

          normalized.traverse((child) => {
            if (!child.isMesh) return;
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              const mat = child.material.clone();
              // Tune for Istanbul daylight atmosphere: crisp enamel sheen, warm bounce
              if ('roughness' in mat) mat.roughness = Math.min(0.62, Math.max(0.22, mat.roughness ?? 0.42));
              if ('metalness' in mat) mat.metalness = Math.min(0.65, mat.metalness ?? 0.25);
              if ('envMapIntensity' in mat) mat.envMapIntensity = 1.25;
              if (tint && !mat.map && mat.color) {
                mat.color.set(tint);
              }
              child.material = mat;
            }
          });

          resolve({ template: normalized, halfExtents });
        },
        undefined,
        (err) => reject(err)
      );
    });
    cache.set(url, job);
  }

  const { template, halfExtents } = await cache.get(url);
  return {
    mesh: template.clone(true),
    halfExtents: halfExtents.clone(),
  };
}
