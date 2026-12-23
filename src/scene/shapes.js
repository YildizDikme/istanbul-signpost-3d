import * as THREE from 'three';

const v2 = (x, y) => new THREE.Vector2(x, y);

/** Ortalanmış dikdörtgen köşe noktaları */
export function rectPoints(w, h) {
  return [v2(-w / 2, -h / 2), v2(w / 2, -h / 2), v2(w / 2, h / 2), v2(-w / 2, h / 2)];
}

/** Sola bakan ok tabelası (beşgen) köşe noktaları */
export function arrowPoints(w, h, tip) {
  return [v2(-w / 2, 0), v2(-w / 2 + tip, -h / 2), v2(w / 2, -h / 2), v2(w / 2, h / 2), v2(-w / 2 + tip, h / 2)];
}

/**
 * Köşeleri yuvarlatılmış çokgen -> THREE.Shape
 * Her köşede iki kenar üzerinde `radius` kadar geri çekilip
 * quadratic eğri ile köşeyi yumuşatıyoruz.
 */
export function roundedPolygon(points, radius) {
  const shape = new THREE.Shape();
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const cur = points[i];
    const next = points[(i + 1) % n];
    const toPrev = new THREE.Vector2().subVectors(prev, cur);
    const toNext = new THREE.Vector2().subVectors(next, cur);
    const r = Math.min(radius, toPrev.length() / 2, toNext.length() / 2);
    const a = cur.clone().add(toPrev.normalize().multiplyScalar(r));
    const b = cur.clone().add(toNext.normalize().multiplyScalar(r));
    if (i === 0) shape.moveTo(a.x, a.y);
    else shape.lineTo(a.x, a.y);
    shape.quadraticCurveTo(cur.x, cur.y, b.x, b.y);
  }
  shape.closePath();
  return shape;
}

/**
 * ShapeGeometry'nin UV'leri dünya birimindedir. Doku tam oturtmak için
 * bounding box'a göre 0..1 aralığına normalize ediyoruz.
 */
export function planarUV(geometry) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const w = max.x - min.x;
  const h = max.y - min.y;
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - min.x) / w;
    uv[i * 2 + 1] = (pos.getY(i) - min.y) / h;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return { width: w, height: h };
}

/** İki nokta arasında silindir (boru / çubuk) */
export function rod(a, b, radius, material, radialSegments = 16) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, radius, len, radialSegments);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}
