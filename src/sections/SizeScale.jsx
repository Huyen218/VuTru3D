import PagedStage from "../components/PagedStage";
import { scalePages } from "../data/scale";

export default function SizeScale() {
  return (
    <PagedStage
      id="scale"
      className="scale-stage"
      numeral="4"
      pages={scalePages}
      hint="Cuộn để lùi ra xa"
    />
  );
}
