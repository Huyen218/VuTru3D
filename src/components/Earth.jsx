
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import Moon from "./Moon";
import Atmosphere from "./Atmosphere";

export default function Earth({ earthRef }) {
  const internalRef = useRef();
  const texture = useTexture("/textures/earth.webp");

  useFrame((state, delta) => {
    if (internalRef.current) {
      internalRef.current.rotation.y += delta * 0.06;
    }
  });

  return (
    <group
      ref={(node) => {
        internalRef.current = node;
        if (earthRef) earthRef.current = node;
      }}
      position={[2.5, 0, 0]}
      scale={0.8}
    >
      <mesh>
        <sphereGeometry args={[2.2, 96, 96]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.5}
          roughness={1}
          metalness={0}
        />
      </mesh>

      <Atmosphere radius={2.2} />

      <Moon radius={2.2} orbit={1.45} size={0.17} speed={0.35} tilt={0.3} />
    </group>
  );
}
