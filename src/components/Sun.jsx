import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, Vector3 } from "three";
import { makeGlowTexture } from "../lib/textures";
import { smoothstep } from "../store";

export default function Sun() {
  const sunRef = useRef();
  const glowRef = useRef();
  const glowBigRef = useRef();
  const groupRef = useRef();
  const sunWorld = useMemo(() => new Vector3(), []);
  const sunScale = useMemo(() => new Vector3(), []);
  const texture = useTexture("/textures/sun.webp");
  const glow = useMemo(makeGlowTexture, []);

  useFrame((state, delta) => {
    if (sunRef.current) {
      sunRef.current.rotation.y += delta * 0.04;
    }
    // Hào quang "thở" nhẹ
    const t = state.clock.elapsedTime;
    if (glowRef.current) glowRef.current.scale.setScalar(6 + Math.sin(t * 1.3) * 0.25);
    if (glowBigRef.current) glowBigRef.current.scale.setScalar(13 + Math.sin(t * 0.7 + 1) * 0.6);

    // Camera càng gần Mặt Trời thì hào quang càng mờ, nếu không nó phủ cam cả màn hình
    const group = groupRef.current;
    if (group) {
      group.getWorldPosition(sunWorld);
      group.getWorldScale(sunScale);
      const localDist = state.camera.position.distanceTo(sunWorld) / Math.max(sunScale.x, 0.0005);
      if (glowRef.current) glowRef.current.material.opacity = 0.9 * (0.2 + 0.8 * smoothstep(2, 8, localDist));
      if (glowBigRef.current) glowBigRef.current.material.opacity = 0.28 * smoothstep(3, 12, localDist);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={sunRef}>
        <sphereGeometry args={[1.15, 96, 96]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {/* Lớp viền mỏng sát bề mặt */}
      <mesh scale={1.13}>
        <sphereGeometry args={[1.15, 64, 64]} />
        <meshBasicMaterial
          color="#ff8b32"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Hào quang: hai sprite cộng sáng (additive), luôn quay mặt về camera */}
      <sprite ref={glowRef} scale={[6, 6, 1]}>
        <spriteMaterial
          map={glow}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
          opacity={0.9}
          toneMapped={false}
        />
      </sprite>
      <sprite ref={glowBigRef} scale={[13, 13, 1]}>
        <spriteMaterial
          map={glow}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
          opacity={0.28}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}
