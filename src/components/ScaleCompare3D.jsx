import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { smoothstep } from "../store";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, Vector3 } from "three";
import { makeDotTexture, makeGlowTexture } from "../lib/textures";
import Atmosphere from "./Atmosphere";

// Ba thiên thể đúng tỉ lệ bán kính thật: Trái Đất 1 : Sao Mộc 11,2 : Mặt Trời 109,2
// (Trái Đất = 0,1 đơn vị). Khoảng cách giữa chúng KHÔNG đúng tỉ lệ, chỉ để dễ nhìn.
export const SCALE_ORIGIN = new Vector3(-12, 0, 0);
const RADIUS = { earth: 0.1, jupiter: 1.12, sun: 10.92 };
const OFFSET_X = { earth: 0, jupiter: 1.72, sun: 19 };

export const SCALE_LIGHT_POSITION = [SCALE_ORIGIN.x + OFFSET_X.sun, 0, 0];

const at = (x, y, z) => new Vector3(x, y, z).add(SCALE_ORIGIN);

// Camera bay qua 3 "trang": Trái Đất -> Sao Mộc -> Mặt Trời (khớp với data/scale.js)
export const SCALE_POSES = [
  { tgt: at(0, 0, 0), cam: at(0.12, 0.05, 0.75) },
  { tgt: at(1.37, 0, 0), cam: at(1.37, 0.4, 7.2) },
  { tgt: at(14.9, 0, 0), cam: at(14.9, 4, 62) },
];

export default function ScaleCompare3D({ groupRef }) {
  const earthRef = useRef(null);
  const jupiterRef = useRef(null);
  const sunRef = useRef(null);
  const markerRef = useRef(null);
  const [earthMap, jupiterMap, sunMap] = useTexture([
    "/textures/earth.webp",
    "/textures/jupiter.webp",
    "/textures/sun.webp",
  ]);
  const glow = useMemo(makeGlowTexture, []);
  const dot = useMemo(makeDotTexture, []);

  const markerWorld = useMemo(() => new Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    // Chấm đánh dấu Trái Đất: chỉ hiện khi camera ở xa, kích thước luôn cỡ vài pixel
    if (markerRef.current) {
      markerRef.current.getWorldPosition(markerWorld);
      const d = state.camera.position.distanceTo(markerWorld);
      markerRef.current.scale.setScalar(Math.max(d * 0.012 * smoothstep(12, 40, d), 0.0001));
    }
    if (earthRef.current) earthRef.current.rotation.y += dt * 0.5;
    if (jupiterRef.current) jupiterRef.current.rotation.y += dt * 0.25;
    if (sunRef.current) sunRef.current.rotation.y += dt * 0.02;
  });

  return (
    <group ref={groupRef} position={SCALE_ORIGIN.toArray()} visible={false}>
      <group position={[OFFSET_X.earth, 0, 0]}>
        <mesh ref={earthRef}>
          <sphereGeometry args={[RADIUS.earth, 64, 64]} />
          <meshStandardMaterial map={earthMap} emissiveMap={earthMap} emissive="#ffffff" emissiveIntensity={0.5} roughness={1} metalness={0} />
        </mesh>
        <Atmosphere radius={RADIUS.earth} />
        <sprite ref={markerRef}>
          <spriteMaterial map={dot} color="#8fc2ff" transparent depthWrite={false} depthTest={false} blending={AdditiveBlending} toneMapped={false} />
        </sprite>
      </group>

      <mesh ref={jupiterRef} position={[OFFSET_X.jupiter, 0, 0]}>
        <sphereGeometry args={[RADIUS.jupiter, 64, 64]} />
        <meshStandardMaterial map={jupiterMap} roughness={1} metalness={0} />
      </mesh>

      <group position={[OFFSET_X.sun, 0, 0]}>
        <mesh ref={sunRef}>
          <sphereGeometry args={[RADIUS.sun, 96, 96]} />
          <meshBasicMaterial map={sunMap} />
        </mesh>
        <sprite scale={[RADIUS.sun * 2.9, RADIUS.sun * 2.9, 1]}>
          <spriteMaterial
            map={glow}
            transparent
            opacity={0.75}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </sprite>
      </group>
    </group>
  );
}
