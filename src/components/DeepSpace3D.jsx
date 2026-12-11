import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import { AdditiveBlending, Color, DoubleSide, Vector3 } from "three";
import { makeDotTexture } from "../lib/textures";
import { particleFactor, useQuality } from "../lib/quality";
import { story, pageFloat, smoothstep } from "../store";

// Vị trí các thiên thể trong không gian (xa hệ Mặt Trời, nằm trong lớp sao nền)
export const DEEP = {
  nebula: [14, 2, 8],
  galaxy: [-26, 6, -30],
  hole: [10, -3, -70],
};

const v3 = (a, b = [0, 0, 0]) => new Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2]);

// Camera bay qua 4 "trang": mở đầu -> tinh vân -> thiên hà -> hố đen
// (số trang phải khớp với data/deep.js)
export const DEEP_POSES = [
  { cam: v3([0, 4, 46]), tgt: v3([-6, 3, 10]) },
  { cam: v3(DEEP.nebula, [0, 3, 34]), tgt: v3(DEEP.nebula) },
  { cam: v3(DEEP.galaxy, [5, 14, 38]), tgt: v3(DEEP.galaxy) },
  { cam: v3(DEEP.hole, [0, 3, 20]), tgt: v3(DEEP.hole) },
];
// Thiên thể nằm bên phải (+1) hay bên trái (-1) màn hình ở mỗi trang
export const DEEP_SIDE = [1, 1, -1, 1];

// ---- tiện ích ngẫu nhiên có seed (kết quả giống nhau mỗi lần tải) ----
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r) {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ============================ THIÊN HÀ ============================ */
function Galaxy({ position }) {
  const pointsRef = useRef(null);
  const dot = useMemo(makeDotTexture, []);
  const tier = useQuality();
  const factor = particleFactor(tier);

  const { positions, colors } = useMemo(() => {
    const r = rng(42);
    const ARMS = 4;
    const R = 11;
    const ARM_COUNT = Math.round(9000 * factor);
    const BULGE_COUNT = Math.round(2500 * factor);
    const total = ARM_COUNT + BULGE_COUNT;
    const pos = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    const inner = new Color("#ffe6bd");
    const outer = new Color("#6f86ff");
    const c = new Color();

    for (let i = 0; i < ARM_COUNT; i++) {
      const d = Math.pow(r(), 1.7) * R; // dồn nhiều hạt về phía tâm
      const arm = Math.floor(r() * ARMS);
      const spread = (0.2 + (d / R) * 0.35) * gauss(r) * 0.4;
      const angle = (arm / ARMS) * Math.PI * 2 + d * 0.72 + spread;
      pos[i * 3] = Math.cos(angle) * d + gauss(r) * 0.15;
      pos[i * 3 + 1] = gauss(r) * 0.45 * (1 - (d / R) * 0.7);
      pos[i * 3 + 2] = Math.sin(angle) * d + gauss(r) * 0.15;
      c.copy(inner).lerp(outer, Math.min(1, (d / R) * 1.15));
      const k = 0.55 + r() * 0.45;
      col[i * 3] = c.r * k;
      col[i * 3 + 1] = c.g * k;
      col[i * 3 + 2] = c.b * k;
    }

    // Nhân thiên hà: khối sáng dẹt, màu ấm
    for (let j = 0; j < BULGE_COUNT; j++) {
      const i = ARM_COUNT + j;
      pos[i * 3] = gauss(r) * 1.5;
      pos[i * 3 + 1] = gauss(r) * 0.7;
      pos[i * 3 + 2] = gauss(r) * 1.5;
      const k = 0.7 + r() * 0.3;
      col[i * 3] = 1 * k;
      col[i * 3 + 1] = 0.86 * k;
      col[i * 3 + 2] = 0.62 * k;
    }
    return { positions: pos, colors: col };
  }, [factor]);

  useFrame((_, delta) => {
    if (pointsRef.current) pointsRef.current.rotation.y += Math.min(delta, 0.1) * 0.05;
  });

  return (
    <group position={position} rotation={[0.9, 0.25, 0.15]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={tier === "low" ? 0.32 : 0.24}
          sizeAttenuation
          vertexColors
          map={dot}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>
      <sprite scale={[6, 6, 1]}>
        <spriteMaterial
          map={dot}
          color="#ffd9a0"
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

/* ============================ TINH VÂN ============================ */
function Nebula({ position }) {
  const groupRef = useRef(null);
  const dot = useMemo(makeDotTexture, []);
  const tier = useQuality();
  const factor = particleFactor(tier);

  const { layers, starPositions } = useMemo(() => {
    const r = rng(7);
    const palette = ["#ff5bbe", "#575cff", "#29bce2", "#b25cff"];
    const layers = palette.map((hex) => {
      const COUNT = Math.round(700 * factor);
      const pos = new Float32Array(COUNT * 3);
      // mỗi lớp gồm vài cụm khí, tạo hình đám mây lốm đốm
      const blobs = Array.from({ length: 3 }, () => [
        (r() - 0.5) * 9,
        (r() - 0.5) * 5,
        (r() - 0.5) * 7,
      ]);
      for (let i = 0; i < COUNT; i++) {
        const b = blobs[i % 3];
        pos[i * 3] = b[0] + gauss(r) * 2.6;
        pos[i * 3 + 1] = b[1] + gauss(r) * 1.8;
        pos[i * 3 + 2] = b[2] + gauss(r) * 2.4;
      }
      return { hex, pos };
    });

    const STARS = Math.round(260 * factor);
    const starPositions = new Float32Array(STARS * 3);
    for (let i = 0; i < STARS; i++) {
      starPositions[i * 3] = gauss(r) * 4;
      starPositions[i * 3 + 1] = gauss(r) * 2.5;
      starPositions[i * 3 + 2] = gauss(r) * 3.5;
    }
    return { layers, starPositions };
  }, [factor]);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += Math.min(delta, 0.1) * 0.015;
  });

  return (
    <group ref={groupRef} position={position}>
      {layers.map((layer) => (
        <points key={layer.hex}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[layer.pos, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={tier === "low" ? 4 : 3.2}
            sizeAttenuation
            color={layer.hex}
            map={dot}
            transparent
            opacity={0.16}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </points>
      ))}

      {/* Các ngôi sao non bên trong */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.35}
          sizeAttenuation
          color="#ffffff"
          map={dot}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>

      <sprite scale={[9, 9, 1]}>
        <spriteMaterial
          map={dot}
          color="#b07cff"
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

/* ============================== HỐ ĐEN ============================== */
const diskVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const diskFragment = /* glsl */ `
  uniform float uTime;
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
    float a = atan(vPos.y, vPos.x);
    float swirl = sin(a * 7.0 - uTime * 1.6 + t * 14.0) * 0.5 + 0.5;
    float swirl2 = sin(a * 17.0 + uTime * 2.3 - t * 30.0) * 0.5 + 0.5;
    float streak = mix(0.55, 1.0, swirl * 0.6 + swirl2 * 0.4);
    float intensity = pow(1.0 - t, 1.5) * streak;
    vec3 hot = vec3(1.0, 0.93, 0.78);
    vec3 mid = vec3(1.0, 0.48, 0.12);
    vec3 cold = vec3(0.55, 0.22, 0.85);
    vec3 col = mix(hot, mid, smoothstep(0.0, 0.45, t));
    col = mix(col, cold, smoothstep(0.55, 1.0, t));
    float alpha = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.75, 1.0, t)) * (0.35 + 0.9 * intensity);
    gl_FragColor = vec4(col * (0.35 + 0.95 * intensity), alpha * 0.85);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function BlackHole({ position }) {
  const dot = useMemo(makeDotTexture, []);
  const diskUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uInner: { value: 2.4 }, uOuter: { value: 7 } }),
    []
  );
  const ringUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uInner: { value: 1.75 }, uOuter: { value: 2.7 } }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    diskUniforms.uTime.value = t;
    ringUniforms.uTime.value = t;
  });

  return (
    <group position={position}>
      {/* Quầng sáng phía sau */}
      <sprite scale={[16, 16, 1]}>
        <spriteMaterial
          map={dot}
          color="#ff8a4a"
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </sprite>

      {/* Đĩa bồi tụ nghiêng về phía camera */}
      <group rotation={[0.28, 0, 0.08]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.4, 7, 128, 1]} />
          <shaderMaterial
            uniforms={diskUniforms}
            vertexShader={diskVertex}
            fragmentShader={diskFragment}
            transparent
            depthWrite={false}
            side={DoubleSide}
            blending={AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Chân trời sự kiện */}
      <mesh>
        <sphereGeometry args={[1.7, 64, 64]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Vòng sáng bao quanh (ánh sáng bị bẻ cong), luôn quay mặt về camera */}
      <Billboard>
        <mesh>
          <ringGeometry args={[1.75, 2.7, 96, 1]} />
          <shaderMaterial
            uniforms={ringUniforms}
            vertexShader={diskVertex}
            fragmentShader={diskFragment}
            transparent
            depthWrite={false}
            side={DoubleSide}
            blending={AdditiveBlending}
          />
        </mesh>
      </Billboard>
    </group>
  );
}

export default function DeepSpace3D({ groupRef }) {
  const galaxyRef = useRef(null);
  const holeRef = useRef(null);

  // Thiên hà và hố đen chỉ lớn dần khi camera sắp tới, tránh hiện sớm ở trang tinh vân
  useFrame(() => {
    const u = pageFloat(story.deep, DEEP_POSES.length);
    if (galaxyRef.current) galaxyRef.current.scale.setScalar(Math.max(smoothstep(0.35, 1.25, u), 0.0001));
    if (holeRef.current) holeRef.current.scale.setScalar(Math.max(smoothstep(2.35, 2.95, u), 0.0001));
  });

  return (
    <group ref={groupRef} visible={false}>
      <Nebula position={DEEP.nebula} />
      <group ref={galaxyRef} position={DEEP.galaxy}>
        <Galaxy position={[0, 0, 0]} />
      </group>
      <group ref={holeRef} position={DEEP.hole}>
        <BlackHole position={[0, 0, 0]} />
      </group>
    </group>
  );
}
