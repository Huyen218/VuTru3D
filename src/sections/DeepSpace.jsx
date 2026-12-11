import PagedStage from "../components/PagedStage";
import { deepPages } from "../data/deep";

export default function DeepSpace() {
  return (
    <PagedStage
      id="deep-space"
      numeral="5"
      pages={deepPages}
      hint="Cuộn để lật trang"
    />
  );
}
