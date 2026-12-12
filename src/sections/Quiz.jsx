import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../i18n/context";
import { planets } from "../data/planets";
import {
  currentStreak,
  dateKey,
  dayNumber,
  earnedBadges,
  markDaily,
  recordRun,
  useProgress,
} from "../lib/progress";

// Kho câu hỏi: `correct` = số thứ tự đáp án đúng (1–4).
// Chữ nằm trong i18n: quiz.<id>.q / a1..a4 / why. Thêm câu mới: thêm một dòng ở đây + các khóa trong vi.js và en.js.
const BANK = [
  ["q1", 2], ["q2", 3], ["q3", 1], ["q4", 4], ["q5", 2], ["q6", 3],
  ["q7", 2], ["q8", 2], ["q9", 1], ["q10", 3], ["q11", 2], ["q12", 4],
  ["q13", 3], ["q14", 2], ["q15", 4], ["q16", 2], ["q17", 2], ["q18", 3],
  ["q19", 3], ["q20", 4], ["q21", 2], ["q22", 4], ["q23", 1], ["q24", 3],
].map(([id, correct]) => ({ id, correct }));

const RUN_LENGTH = 6;
const BADGES = ["explorer", "quiz", "perfect", "streak3", "streak7"];

// Xáo trộn Fisher–Yates rồi lấy `count` câu
function pickRandom(count) {
  const items = [...BANK];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, count);
}

export default function Quiz() {
  const { t } = useLang();
  const progress = useProgress();
  const [mode, setMode] = useState(null); // "run" | "daily"
  const [queue, setQueue] = useState([]);
  const [step, setStep] = useState(-1); // -1: mở đầu, 0..queue.length-1: câu hỏi, queue.length: kết quả
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const headingRef = useRef(null);
  const recorded = useRef(false);

  const todayKey = dateKey();
  const dailyDone = progress.dailyDates.includes(todayKey);
  const streak = currentStreak(progress.dailyDates);
  const badges = useMemo(() => earnedBadges(progress, planets.length, RUN_LENGTH), [progress]);
  const finished = queue.length > 0 && step === queue.length;

  // Đổi câu / màn hình thì đưa focus về tiêu đề để người dùng bàn phím và trình đọc màn hình biết nội dung đã đổi
  useEffect(() => {
    if (step !== -1) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Ghi nhận tiến độ đúng một lần khi hoàn thành
  useEffect(() => {
    if (!finished || recorded.current) return;
    recorded.current = true;
    if (mode === "daily") markDaily(todayKey);
    else recordRun(score);
  }, [finished, mode, score, todayKey]);

  const begin = (nextMode) => {
    recorded.current = false;
    setMode(nextMode);
    setQueue(nextMode === "daily" ? [BANK[dayNumber() % BANK.length]] : pickRandom(RUN_LENGTH));
    setScore(0);
    setPicked(null);
    setStep(0);
  };

  const choose = (index) => {
    if (picked !== null) return;
    setPicked(index);
    if (index === queue[step].correct) setScore((s) => s + 1);
  };

  const next = () => {
    setPicked(null);
    setStep((s) => s + 1);
  };

  const question = step >= 0 && step < queue.length ? queue[step] : null;
  const total = queue.length;
  const resultKey = score <= 2 ? "quiz.r0" : score <= 4 ? "quiz.r1" : "quiz.r2";

  return (
    <section id="quiz" className="section quiz-section">
      <div className="chapter-numeral is-right" data-parallax aria-hidden="true">6</div>

      <div className="quiz-card">
        {step === -1 && (
          <>
            <h2 className="quiz-title" ref={headingRef} tabIndex={-1}>{t("quiz.title")}</h2>
            <p className="quiz-intro">{t("quiz.intro", { n: BANK.length })}</p>

            <div className="quiz-daily">
              <div>
                <strong>{t("quiz.daily")}</strong>
                <span>{dailyDone ? t("quiz.dailyDone") : t("quiz.dailyIntro")}</span>
              </div>
              {streak > 0 && <span className="quiz-streak">{t("quiz.streak", { n: streak })}</span>}
            </div>

            <div className="quiz-actions">
              {!dailyDone && (
                <button type="button" className="primary-button" onClick={() => begin("daily")}>
                  {t("quiz.daily")}
                </button>
              )}
              <button
                type="button"
                className={dailyDone ? "primary-button" : "quiz-secondary"}
                onClick={() => begin("run")}
              >
                {t("quiz.start")}
              </button>
            </div>

            <div className="quiz-badges">
              <h3>{t("quiz.badges")}</h3>
              <ul>
                {BADGES.map((id) => (
                  <li key={id} className={badges[id] ? "is-earned" : ""}>
                    <span className="quiz-badge-mark" aria-hidden="true">{badges[id] ? "★" : "☆"}</span>
                    <span>
                      <b>{t(`badge.${id}.name`)}</b>
                      <small>{badges[id] ? t(`badge.${id}.desc`) : `${t("quiz.locked")}: ${t(`badge.${id}.desc`)}`}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="quiz-saved">
                {t("quiz.saved")}
                {progress.bestScore > 0 && ` ${t("quiz.bestScore", { n: progress.bestScore })}`}
              </p>
            </div>
          </>
        )}

        {question && (
          <>
            <div className="quiz-meta">
              {mode === "daily" ? t("quiz.daily") : t("quiz.qOf", { n: step + 1, total })}
              <span className="quiz-progress" aria-hidden="true">
                <span style={{ width: `${((step + (picked !== null ? 1 : 0)) / total) * 100}%` }} />
              </span>
            </div>

            <h2 className="quiz-q" ref={headingRef} tabIndex={-1}>{t(`quiz.${question.id}.q`)}</h2>

            <div className="quiz-options" role="radiogroup" aria-label={t(`quiz.${question.id}.q`)}>
              {[1, 2, 3, 4].map((n) => {
                const isCorrect = picked !== null && n === question.correct;
                const isWrong = picked === n && n !== question.correct;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={picked === n}
                    className={`quiz-option ${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                    disabled={picked !== null}
                    onClick={() => choose(n)}
                  >
                    <span className="quiz-key" aria-hidden="true">{n}</span>
                    {t(`quiz.${question.id}.a${n}`)}
                  </button>
                );
              })}
            </div>

            <div className="quiz-feedback" aria-live="polite">
              {picked !== null && (
                <>
                  <strong>
                    {picked === question.correct
                      ? t("quiz.correct")
                      : t("quiz.wrong", { answer: t(`quiz.${question.id}.a${question.correct}`) })}
                  </strong>{" "}
                  {t(`quiz.${question.id}.why`)}
                </>
              )}
            </div>

            {picked !== null && (
              <button type="button" className="primary-button" onClick={next}>
                {step === total - 1 ? t("quiz.finish") : t("quiz.next")}
              </button>
            )}
          </>
        )}

        {finished && mode === "run" && (
          <>
            <div className="quiz-meta">{t("quiz.score")}</div>
            <h2 className="quiz-score" ref={headingRef} tabIndex={-1}>
              {score} / {total}
            </h2>
            <p className="quiz-intro">{t(resultKey)}</p>
            <div className="quiz-actions">
              <button type="button" className="primary-button" onClick={() => begin("run")}>
                {t("quiz.retry")}
              </button>
              <a href="#ending" className="ending-secondary">{t("quiz.continue")}</a>
            </div>
          </>
        )}

        {finished && mode === "daily" && (
          <>
            <div className="quiz-meta">{t("quiz.daily")}</div>
            <h2 className="quiz-score" ref={headingRef} tabIndex={-1}>
              {score === 1 ? t("quiz.correct") : t("quiz.dailyMiss")}
            </h2>
            <p className="quiz-intro">{t("quiz.dailyResult", { n: streak })}</p>
            <div className="quiz-actions">
              <button type="button" className="primary-button" onClick={() => begin("run")}>
                {t("quiz.start")}
              </button>
              <a href="#ending" className="ending-secondary">{t("quiz.continue")}</a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
