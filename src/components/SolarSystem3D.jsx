import Sun from "./Sun";
import Planet from "./Planet";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { planets } from "../data/planets";
import { makeDotTexture } from "../lib/textures";
import { particleFactor, useQuality } from "../lib/quality";
import { story } from "../store";

// Vành đai tiểu hành tinh nằm giữa Sao Hỏa (4,9) và Sao Mộc (6,6)
function AsteroidBelt() {
  const ref = useRef(null);
  const dot = useMemo(makeDotTexture, []);
  const factor = particleFactor(useQuality());

  const positions = useMemo(() => {
    const n = Math.round(2600 * factor);
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5.85 + (Math.random() + Math.random() - 1) * 0.35; // dồn về giữa vành đai
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 0.14;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, [factor]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += Math.min(delta, 0.1) * 0.02 * story.timeScale;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        sizeAttenuation
        color="#a89f91"
        map={dot}
        transparent
        opacity={0.85}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

// Đèn Mặt Trời nằm ngoài `contentRef` để có thể ẩn Mặt Trời + hành tinh
// (khi đã sang chương khác) mà không làm thay đổi số đèn trong cảnh (tránh giật do biên dịch lại shader).
export default function SolarSystem3D({ systemRef, contentRef, lightRef, planetRefs, onSelectPlanet }) {
  return (
    <group ref={systemRef} position={[-5, 0, 0]} scale={0.001}>
      <pointLight ref={lightRef} color="#ffe4c4" intensity={5.5} distance={100} decay={0.7} />
      <group ref={contentRef}>
        <Sun />
        <AsteroidBelt />
        {planets.map((planet, i) => (
          <Planet
            key={planet.id}
            index={i}
            {...planet}
            groupRef={planetRefs[i]}
            onSelectPlanet={onSelectPlanet}
          />
        ))}
      </group>
    </group>
  );
}
