import * as THREE from 'three';
import { roundedPolygon, planarUV } from '../shapes.js';

/**
 * Genel tabela plakası:
 *   gövde  -> ExtrudeGeometry (arka: alüminyum, kenar: koyu)
 *   rim    -> ön yüzde ince çerçeve
 *   face   -> yazı dokusu taşıyan düz yüzey
 */
export function createPlate({ points, innerPoints, radius, map, materials, rimMaterial, depth = 0.035 }) {
  const group = new THREE.Group();
  const bevel = 0.01;

  const outer = roundedPolygon(points, radius);
  const bodyGeo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
  bodyGeo.translate(0, 0, -depth / 2);
  // ExtrudeGeometry: grup 0 = ön/arka kapak, grup 1 = yan duvarlar
  group.add(new THREE.Mesh(bodyGeo, [materials.signBack, materials.edge]));

  const zFront = depth / 2 + bevel;

  if (rimMaterial) {
    const rim = new THREE.Mesh(new THREE.ShapeGeometry(outer, 10), rimMaterial);
    rim.position.z = zFront + 0.0015;
    group.add(rim);
  }

  const inner = roundedPolygon(innerPoints, radius * 0.6);
  const faceGeo = new THREE.ShapeGeometry(inner, 10);
  const size = planarUV(faceGeo);
  // emissiveMap = map: gerçek tabelalardaki reflektif folyo gibi renkleri canlı tutar
  const faceMat = new THREE.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.3,
    roughness: 0.38,
    metalness: 0,
  });
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = zFront + 0.003;
  group.add(face);

  return { group, face, size };
}
