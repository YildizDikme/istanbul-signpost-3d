import * as THREE from 'three';

/**
 * Tabelalara tıklama / üzerine gelme.
 * Raycast sadece işaretçi hareket edince veya tıklayınca yapılır,
 * her karede değil. 50 civarı mesh'le bu maliyet ihmal edilebilir.
 */
export function createPicker(camera, root) {
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const targets = [];
  root.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh) targets.push(o);
  });

  return {
    /** Ekran koordinatındaki ilk isabetin `userData.pick` bilgisini döndürür */
    pick(x, y) {
      ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(targets, false)[0];
      let o = hit?.object;
      while (o && !o.userData.pick) o = o.parent;
      return o ? o.userData.pick : null;
    },
  };
}
