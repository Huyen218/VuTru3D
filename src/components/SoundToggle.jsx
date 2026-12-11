import { useState } from "react";
import { setSoundEnabled } from "../lib/audio";

export default function SoundToggle() {
  const [on, setOn] = useState(false);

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
      aria-label={on ? "Tắt âm thanh" : "Bật âm thanh"}
    >
      <span className="sound-bars" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      Âm thanh: {on ? "bật" : "tắt"}
    </button>
  );
}
