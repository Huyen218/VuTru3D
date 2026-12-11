import { Stars } from "@react-three/drei";
import { useQuality } from "../lib/quality";

export default function StarField() {
  const tier = useQuality();

  return (
    <Stars
      radius={100}
      depth={60}
      count={tier === "low" ? 3000 : 6000}
      factor={tier === "low" ? 5 : 4}
      saturation={0}
      fade
      speed={0.5}
    />
  );
}
