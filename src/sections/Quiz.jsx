import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/context";

// `correct` = số thứ tự đáp án đúng (1–4). Chữ của câu hỏi nằm trong i18n: quiz.<id>.q / a1..a4 / why
const QUESTIONS = [
  { id: "q1", correct: 2 },
  { id: "q2", correct: 3 },
  { id: "q3", correct: 1 },
  { id: "q4", correct: 4 },
  { id: "q5", correct: 2 },
  { id: "q6", correct: 3 },
];

export default function Quiz() {
  const { t } = useLang();
  const total = QUESTIONS.length;
  const [step, setStep] = useState(-1); // -1: mở đầu, 0..total-1: câu hỏi, total: kết quả
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const headingRef = useRef(null);

  // Đổi câu / màn hình thì đưa focus về tiêu đề để người dùng bàn phím và trình đọc màn hình biết nội dung đã đổi
  useEffect(() => {
    if (step !== -1) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const start = () => {
    setScore(0);
    setPicked(null);
    setStep(0);
  };

  const choose = (index) => {
    if (picked !== null) return;
    setPicked(index);
    if (index === QUESTIONS[step].correct) setScore((s) => s + 1);
  };

  const next = () => {
    setPicked(null);
    setStep((s) => s + 1);
  };

  const question = step >= 0 && step < total ? QUESTIONS[step] : null;
  const resultKey = score <= 2 ? "quiz.r0" : score <= 4 ? "quiz.r1" : "quiz.r2";

  return (
    <section id="quiz" className="section quiz-section">
      <div className="chapter-numeral is-right" data-parallax aria-hidden="true">6</div>

      <div className="quiz-card">
        {step === -1 && (
          <>
            <h2 className="quiz-title" ref={headingRef} tabIndex={-1}>{t("quiz.title")}</h2>
            <p className="quiz-intro">{t("quiz.intro")}</p>
            <button type="button" className="primary-button" onClick={start}>
              {t("quiz.start")}
            </button>
          </>
        )}

        {question && (
          <>
            <div className="quiz-meta">
              {t("quiz.qOf", { n: step + 1, total })}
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

        {step === total && (
          <>
            <div className="quiz-meta">{t("quiz.score")}</div>
            <h2 className="quiz-score" ref={headingRef} tabIndex={-1}>
              {score} / {total}
            </h2>
            <p className="quiz-intro">{t(resultKey)}</p>
            <div className="quiz-actions">
              <button type="button" className="primary-button" onClick={start}>
                {t("quiz.retry")}
              </button>
              <a href="#ending" className="ending-secondary">
                {t("quiz.continue")}
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
