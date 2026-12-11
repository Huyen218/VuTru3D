import { useMemo } from "react";
import PagedStage from "../components/PagedStage";
import { buildDeepPages } from "../data/deep";
import { useLang } from "../i18n/context";

export default function DeepSpace() {
  const { t } = useLang();
  const pages = useMemo(() => buildDeepPages(t), [t]);

  return <PagedStage id="deep-space" numeral="5" pages={pages} hint={t("deep.hint")} />;
}
