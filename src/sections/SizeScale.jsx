import { useMemo } from "react";
import PagedStage from "../components/PagedStage";
import { buildScalePages } from "../data/scale";
import { useLang } from "../i18n/context";

export default function SizeScale() {
  const { t } = useLang();
  const pages = useMemo(() => buildScalePages(t), [t]);

  return <PagedStage id="scale" className="scale-stage" numeral="4" pages={pages} hint={t("scale.hint")} />;
}
