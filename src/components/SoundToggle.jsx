import { useState } from "react";
import { setSoundEnabled } from "../lib/audio";
import { useLang } from "../i18n/context";

export default function SoundToggle() {
  const [on, setOn] = useState(false);
  const { t } = useLang();

  const toggle = () => {
    const next = !on;
    setOn(next);
    setSoundEnabled(next);
  };

  return (
    <button
      type="button"
      className={`sound-toggle ${on ? "is-on" : ""}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? t("sound.aOn") : t("sound.aOff")}
    >
      <span className="sound-bars" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      {on ? t("sound.on") : t("sound.off")}
    </button>
  );
}
