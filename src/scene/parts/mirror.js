import * as THREE from 'three';

const R = 0.8; // ayna yarıçapı

/**
 * Dışbükey trafik aynası.
 *
 * Gerçek yansıma (CubeCamera) her karede sahneyi 6 kez daha render
 * etmek demek. Bunun yerine ayna yüzeyine küçük bir shader yazıyoruz:
 * proje görselini "fisheye" gibi büküyor, kenarları karartıyor,
 * parlama ekliyor ve direk döndükçe görüntüyü hafifçe kaydırıyor.
 */
export function createMirror(materials, textures) {
  const group = new THREE.Group();

  // Arka kabuk (krom kubbe) - LatheGeometry ile profil döndürülerek
  const profile = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    profile.push(new THREE.Vector2(Math.max(0.001, R * Math.sin((t * Math.PI) / 2)), -0.2 * Math.cos((t * Math.PI) / 2)));
  }
  const backGeo = new THREE.LatheGeometry(profile, 72);
  backGeo.rotateX(Math.PI / 2);
  group.add(new THREE.Mesh(backGeo, materials.chromeDouble));

  // Çerçeve
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.055, 18, 96), materials.black);
  group.add(rim);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.012, 8, 96), materials.chrome);
  inner.position.z = 0.035;
  group.add(inner);

  // Bağlantı boynu
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 24), materials.chrome);
  neck.rotation.x = Math.PI / 2;
  neck.position.z = -0.24;
  group.add(neck);

  // Ayna yüzeyi: hafif kubbeli disk
  const faceR = R - 0.045;
  const faceGeo = new THREE.RingGeometry(0, faceR, 96, 14);
  const pos = faceGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const rr = (x * x + y * y) / (faceR * faceR);
    pos.setZ(i, 0.085 * (1 - rr));
  }
  faceGeo.computeVertexNormals();

  const uniforms = {
    uMap: { value: textures[0] },
    uPan: { value: new THREE.Vector2() },
  };

  const faceMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec2 uPan;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vV;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);

        // Dışbükey ayna: kenarlara doğru görüntü sıkışır (barrel distortion)
        vec2 q = p * (0.84 + 0.22 * r * r);
        vec2 uv = q * 0.5 + 0.5 + uPan * (1.0 - 0.4 * r);
        vec3 col = texture2D(uMap, clamp(uv, 0.001, 0.999)).rgb;

        // Kenar kararması + soğuk tint
        float vig = smoothstep(1.0, 0.45, r);
        col *= mix(0.62, 1.0, vig);
        col = mix(col, col * vec3(0.92, 0.97, 1.05), 1.0 - vig);

        // Fresnel: grazing açıda gökyüzü yansıması
        float fres = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0);
        col = mix(col, vec3(0.9, 0.94, 1.0), fres * 0.55);

        // Yumuşak parlama + kenarda hilal şeklinde ışık
        vec2 hp = p - vec2(-0.36, 0.44) - uPan * 0.8;
        float hl = smoothstep(0.6, 0.0, length(hp * vec2(1.0, 1.4)));
        col += hl * hl * 0.32;
        float arc = smoothstep(0.985, 0.9, r) * smoothstep(0.8, 0.9, r);
        arc *= max(0.0, dot(normalize(p + 1e-4), normalize(vec2(-0.55, 0.85))));
        col += arc * 0.45;

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });

  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = 0.005;
  group.add(face);

  let current = 0;
  return {
    group,
    setProject(i) {
      if (i === current) return;
      current = i;
      uniforms.uMap.value = textures[i];
    },
    setPan(x, y) {
      uniforms.uPan.value.set(x, y);
    },
  };
}
