import Sun from "./Sun";
import Planet from "./Planet";
import { planets } from "../data/planets";

// Đèn Mặt Trời nằm ngoài `contentRef` để có thể ẩn Mặt Trời + hành tinh
// (khi đã sang chương khác) mà không làm thay đổi số đèn trong cảnh (tránh giật do biên dịch lại shader).
export default function SolarSystem3D({ systemRef, contentRef, lightRef, planetRefs, onSelectPlanet }) {
  return (
    <group ref={systemRef} position={[-5, 0, 0]} scale={0.001}>
      <pointLight ref={lightRef} color="#ffe4c4" intensity={5.5} distance={100} decay={0.7} />
      <group ref={contentRef}>
        <Sun />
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
