import * as THREE from 'three';

/**
 * Tüm malzemeler tek yerde ve paylaşımlı.
 * Aynı malzemeyi paylaşan mesh'ler aynı shader programını kullanır
 * -> daha az shader derleme, daha az state değişimi.
 */
export function createMaterials() {
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 1,
    roughness: 0.07,
  });

  return {
    chrome,
    chromeDouble: Object.assign(chrome.clone(), { side: THREE.DoubleSide }),

    // Direk: beyazımsı, cilalı metal
    pole: new THREE.MeshPhysicalMaterial({
      color: 0xf4f4f6,
      metalness: 0.82,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),

    // Trafik lambası gövdesi: parlak sarı plastik
    yellow: new THREE.MeshPhysicalMaterial({
      color: 0xf6e43c,
      emissive: 0xf6e43c,
      emissiveIntensity: 0.14,
      roughness: 0.38,
      metalness: 0,
      clearcoat: 0.8,
      clearcoatRoughness: 0.16,
    }),

    // Siperlik / ayna çerçevesi: parlak siyah
    black: new THREE.MeshPhysicalMaterial({
      color: 0x0d0d0f,
      roughness: 0.18,
      metalness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
    blackDouble: new THREE.MeshPhysicalMaterial({
      color: 0x0d0d0f,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
    }),

    // Tabela arkası: fırçalanmış alüminyum
    signBack: new THREE.MeshStandardMaterial({ color: 0xd7dade, metalness: 1, roughness: 0.32 }),
    // Tabela kenarı
    edge: new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.5, roughness: 0.3 }),
    // Tabela ön çerçevesi (rim)
    rimDark: new THREE.MeshStandardMaterial({ color: 0x111113, metalness: 0.2, roughness: 0.25 }),
    rimLight: new THREE.MeshStandardMaterial({ color: 0xc9ccd1, metalness: 1, roughness: 0.2 }),
  };
}
