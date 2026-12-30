import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, MathUtils } from "three";
import { story, smoothstep } from "../store";

const COUNT = 900;
const fract = (x) => x - Math.floor(x);

// Bụi sao quanh camera: khi camera bay nhanh, các hạt bị kéo thành vệt sáng lướt qua,
// cho cảm giác tốc độ và chiều sâu. Đứng yên thì không thấy gì.
// Hạt nằm trong một "ô" tuần hoàn bao quanh camera; ô to nhỏ theo khoảng cách tới vật đang xem.
export default function SpaceDust({ factor = 1 }) {
  const lineRef = useRef(null);
  const box = useRef({ size: 10 });
  const count = Math.round(COUNT * factor);

  const { base, positions, colors } = useMemo(() => {
    const base = new Float32Array(count * 3).map(() => Math.random());
    const positions = new Float32Array(count * 6);
    const colors = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      // đầu vệt sáng, đuôi vệt tối dần (cộng sáng nên màu đen = trong suốt)
      colors.set([0.72, 0.84, 1.0, 0, 0, 0], i * 6);
    }
    return { base, positions, colors };
  }, [count]);

  useFrame((state, delta) => {
    const line = lineRef.current;
    if (!line) return;

    const dt = MathUtils.clamp(delta, 0.001, 0.1);
    const focus = Math.max(story.focusDist, 0.05);
    const { x: vx, y: vy, z: vz } = story.vel;
    const speed = Math.hypot(vx, vy, vz) / focus; // số "khoảng cách tới vật" bay được mỗi giây
    const intensity = smoothstep(0.3, 2.2, speed) * 0.8;

    line.visible = intensity > 0.01;
    if (!line.visible) return;
    line.material.opacity = intensity;

    box.current.size = MathUtils.damp(box.current.size, focus * 5, 2.5, dt);
    const size = box.current.size;
    const cam = state.camera.position;

    // Vệt dài khoảng 0,06 giây chuyển động, giới hạn để không kéo quá dài
    let tx = vx * 0.06;
    let ty = vy * 0.06;
    let tz = vz * 0.06;
    const len = Math.hypot(tx, ty, tz);
    const maxLen = size * 0.35;
    if (len > maxLen) {
      const k = maxLen / len;
      tx *= k;
      ty *= k;
      tz *= k;
    }

    const arr = line.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const px = cam.x + (fract(base[i * 3] - cam.x / size) - 0.5) * size;
      const py = cam.y + (fract(base[i * 3 + 1] - cam.y / size) - 0.5) * size;
      const pz = cam.z + (fract(base[i * 3 + 2] - cam.z / size) - 0.5) * size;
      const o = i * 6;
      arr[o] = px;
      arr[o + 1] = py;
      arr[o + 2] = pz;
      arr[o + 3] = px - tx;
      arr[o + 4] = py - ty;
      arr[o + 5] = pz - tz;
    }
    line.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <lineSegments ref={lineRef} frustumCulled={false} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </lineSegments>
  );
}
