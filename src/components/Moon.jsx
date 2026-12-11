import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { story } from "../store";

// Mặt Trăng quay quanh hành tinh mẹ. `radius` là bán kính hành tinh, mọi thông số tính theo đó.
export default function Moon({ radius, orbit = 2.6, size = 0.27, speed = 1.1, tilt = 0.35 }) {
  const orbitRef = useRef(null);
  const moonRef = useRef(null);
  const map = useTexture("/textures/moon.webp");

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (orbitRef.current) orbitRef.current.rotation.y += dt * speed * story.timeScale;
    if (moonRef.current) moonRef.current.rotation.y += dt * 0.1;
  });

  return (
    <group rotation={[tilt, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * orbit - 0.004, radius * orbit + 0.004, 96]} />
        <meshBasicMaterial color="#9fb4d6" transparent opacity={0.18} side={2} />
      </mesh>
      <group ref={orbitRef}>
        <mesh ref={moonRef} position={[radius * orbit, 0, 0]}>
          <sphereGeometry args={[radius * size, 32, 32]} />
          <meshStandardMaterial map={map} roughness={1} metalness={0} />
        </mesh>
      </group>
    </group>
  );
}
