import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { story } from "../store";
import Moon from "./Moon";

export default function Planet({
  index,
  texture,
  size,
  distance,
  orbitSpeed,
  rotationSpeed,
  orbitAngle = 0,
  ring = false,
  moon = false,
  groupRef,
  onSelectPlanet,
}) {
  const orbitRef = useRef(null);
  const planetRef = useRef(null);
  const orbitLineRef = useRef(null);
  const map = useTexture(texture);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    // Quỹ đạo chậm lại khi camera đang bám theo hành tinh
    if (orbitRef.current) orbitRef.current.rotation.y += dt * orbitSpeed * story.timeScale;
    if (planetRef.current) planetRef.current.rotation.y += dt * rotationSpeed;
    if (orbitLineRef.current) orbitLineRef.current.opacity = story.ringOpacity;
  });

  return (
    <group ref={orbitRef} rotation={[0, orbitAngle, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[distance - 0.008, distance + 0.008, 128]} />
        <meshBasicMaterial ref={orbitLineRef} color="#7894b8" transparent opacity={0.35} side={2} />
      </mesh>

      <group ref={groupRef} position={[distance, 0, 0]}>
        <mesh
          ref={planetRef}
          onClick={(event) => {
            event.stopPropagation();
            onSelectPlanet?.(index);
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[size, 64, 64]} />
          <meshStandardMaterial map={map} roughness={1} metalness={0} />
        </mesh>

        {moon && <Moon radius={size} />}

        {ring && (
          <mesh rotation={[Math.PI / 2.4, 0, 0]}>
            <ringGeometry args={[size * 1.35, size * 2.1, 96]} />
            <meshStandardMaterial
              color="#c9a878"
              transparent
              opacity={0.8}
              side={2}
              roughness={0.9}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
