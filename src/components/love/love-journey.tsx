import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  HeartHandshake,
  Mail,
  Music2,
  Pause,
  PenLine,
  Sparkles,
  Volume2,
  VolumeX,
  ImagePlus,
  Copy,
  Flower2,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import envelope from "@/assets/love-envelope.asset.json";
import soundtrack from "@/assets/heartfelt-piano.asset.json";
import {
  answerMessage,
  defaultLetter,
  nextStep,
  outcomeMessage,
  questions,
  steps,
} from "@/lib/journey";

export function LoveJourney() {
  const [step, setStep] = useState(0);
  const [recipient, setRecipient] = useState("Samaira Pamdey");
  const [sender, setSender] = useState("Chaudhary Vansh");
  const [letter, setLetter] = useState(defaultLetter);
  const [photo, setPhoto] = useState("");
  const [settings, setSettings] = useState(false);
  const [curiosity, setCuriosity] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [outcome, setOutcome] = useState<"yes" | "more" | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [music, setMusic] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [effects, setEffects] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const audio = useRef<HTMLAudioElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const reduced = hydrated && prefersReducedMotion;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRecipient(params.get("to") || "Samaira Pamdey");
    setSender(params.get("from") || "Chaudhary Vansh");
    setLetter(params.get("letter") || defaultLetter);
    const image = params.get("photo") || "";
    if (image.startsWith("https://")) setPhoto(image);
    setHydrated(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setEffects(false);
  }, []);
  const advance = () => {
    setStep(nextStep(step));
  };
  const toggleMusic = async () => {
    if (!audio.current) return;
    if (music) {
      audio.current.pause();
      setMusic(false);
    } else {
      try {
        audio.current.volume = 0.3;
        await audio.current.play();
        setMusic(true);
        setMusicError(false);
      } catch {
        setMusicError(true);
      }
    }
  };
  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("to", recipient);
    url.searchParams.set("from", sender);
    if (letter !== defaultLetter) url.searchParams.set("letter", letter);
    if (photo.startsWith("https://")) url.searchParams.set("photo", photo);
    window.history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div
      className="love-app"
      onPointerDown={(event) => {
        if (!effects || reduced || event.pointerType !== "mouse") return;
        setSparks((prev) => [
          ...prev.slice(-7),
          { id: Date.now(), x: event.clientX, y: event.clientY },
        ]);
      }}
    >
      <div className="ambient" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <span
            className={effects && !reduced ? "floating-decoration" : "still-decoration"}
            key={i}
            style={{
              left: `${(i * 29 + 7) % 100}%`,
              top: `${(i * 17 + 9) % 95}%`,
              animationDelay: `${i * -1.7}s`,
              animationDuration: `${12 + (i % 5)}s`,
            }}
          >
            {i % 3 === 0 ? <Sparkles /> : <Heart fill="currentColor" />}
          </span>
        ))}
      </div>
      {sparks.map((s) => (
        <motion.span
          aria-hidden="true"
          className="cursor-heart"
          key={s.id}
          style={{ left: s.x, top: s.y }}
          animate={{ y: -70, opacity: 0, scale: 1.7 }}
          transition={{ duration: 1 }}
          onAnimationComplete={() => setSparks((prev) => prev.filter((p) => p.id !== s.id))}
        >
          <Heart size={16} fill="currentColor" />
        </motion.span>
      ))}
      <header className="site-header">
        <a href="/" className="wordmark" aria-label="From the heart home">
          <span className="brand-heart">
            <Heart size={18} />
          </span>
          from the heart<span className="brand-period">.</span>
        </a>
        <div className="header-actions">
          {hydrated && (
            <>
              <button
                className="sound-button"
                onClick={toggleMusic}
                aria-label={music ? "Mute music" : "Play music"}
              >
                {music ? <Volume2 size={16} /> : <VolumeX size={16} />}
                <span>Music {music ? "on" : "off"}</span>
              </button>
              <button className="personalize-button" aria-label="Make it yours" onClick={() => setSettings(true)}>
                <PenLine size={15} />
                <span>Make it yours</span>
              </button>
            </>
          )}
        </div>
      </header>
      <main className="journey-main">
        <div className="journey-eyebrow">
          <span /> A LITTLE JOURNEY. A LOT OF HEART. <span />
        </div>
        <nav className="step-progress" aria-label="Love journey progress">
          {steps.map((name, i) => (
            <div
              className={`step-item ${i === step ? "current" : ""} ${i < step ? "complete" : ""}`}
              key={name}
            >
              <button
                aria-label={`Step ${i + 1}: ${name}`}
                aria-current={i === step ? "step" : undefined}
                disabled={i > step}
                onClick={() => {
                  setStep(i);
                  setOutcome(null);
                }}
              >
                <Heart size={14} fill={i <= step ? "currentColor" : "none"} />
              </button>
              {i < 5 && <span className="step-line" />}
            </div>
          ))}
        </nav>
        <div className="step-caption">
          CHAPTER {String(step + 1).padStart(2, "0")} <span> / </span> 06
        </div>
        <AnimatePresence mode="wait">
          <motion.section
            key={`${step}-${outcome}`}
            className={`story-card ${step === 0 ? "invitation-card" : ""}`}
            initial={{ opacity: 0, y: reduced ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -10 }}
            transition={{ duration: reduced ? 0 : 0.35 }}
          >
            <div className="card-corner corner-top" aria-hidden="true">
              ✧
            </div>
            <div className="card-corner corner-bottom" aria-hidden="true">
              ✧
            </div>
            {step === 0 && (
              <>
                <div className="tiny-label">
                  <Mail size={13} /> A LETTER, JUST FOR YOU
                </div>
                <div className="envelope-art">
                  <img
                    src={envelope.url}
                    alt="An ivory love letter sealed with a heart, beside a blush rose"
                    fetchPriority="high"
                  />
                  <span className="envelope-tag">for {recipient.split(" ")[0]} ♡</span>
                </div>
                <h1>
                  Hey, <em>Someone Special!</em>
                </h1>
                <div className="name-dedication">
                  Yes, you, {recipient}. <Heart size={13} />
                </div>
                <p className="story-copy">
                  I have something special prepared for you.
                  <br />
                  It’s not just a website; it’s a little journey from my heart.
                </p>
                <p className="ready-line">Are you ready?</p>
                <button className="primary-button" onClick={advance}>
                  Let’s Begin <Heart size={16} fill="currentColor" />
                  <ArrowRight size={17} />
                </button>
                <div className="card-note">
                  <Sparkles size={12} /> A few little moments. Just you and me.
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <div className="chapter-icon">
                  <Flower2 />
                </div>
                <div className="tiny-label">SOME THINGS ARE MEANT TO BE</div>
                <h1>
                  A little <em>curiosity.</em>
                </h1>
                <p className="story-copy">Before we continue, I want to ask you something…</p>
                <h2 className="question-text">
                  Do you believe that some people enter our lives for a special reason?
                </h2>
                <div className="answer-buttons">
                  <button
                    className={`primary-button ${curiosity === "yes" ? "selected" : ""}`}
                    onClick={() => setCuriosity("yes")}
                  >
                    Yes, I do <Heart size={16} />
                  </button>
                  <button
                    className={`secondary-button ${curiosity === "maybe" ? "selected" : ""}`}
                    onClick={() => setCuriosity("maybe")}
                  >
                    Maybe… <Sparkles size={16} />
                  </button>
                </div>
                {curiosity && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="response-message"
                    role="status"
                  >
                    {answerMessage(curiosity)}
                  </motion.p>
                )}
                <Navigation back={() => setStep(0)} next={advance} />
              </>
            )}
            {step === 2 && (
              <>
                <div className="chapter-icon">
                  <Sparkles />
                </div>
                <div className="tiny-label">THE LITTLE THINGS ABOUT YOU</div>
                <h1>
                  You are <em>special.</em>
                </h1>
                <div className="romantic-copy">
                  <p>Sometimes, a simple conversation can make an ordinary day beautiful.</p>
                  <p>Sometimes, someone’s smile can make you smile without even knowing why.</p>
                  <p className="highlight-copy">
                    And sometimes, one person becomes a beautiful thought in your mind.
                  </p>
                </div>
                {photo ? (
                  <figure className="memory-photo">
                    <img src={photo} alt="A special memory of us" onError={() => setPhoto("")} />
                    <figcaption>A little moment, a beautiful memory.</figcaption>
                  </figure>
                ) : (
                  <div className="memory-note">
                    <Heart size={15} /> You’re one of my favorite thoughts,{" "}
                    {recipient.split(" ")[0]}.
                  </div>
                )}
                <Navigation back={() => setStep(1)} next={advance} />
              </>
            )}
            {step === 3 && (
              <>
                <div className="chapter-icon">
                  <HeartHandshake />
                </div>
                <div className="tiny-label">NO PERFECT ANSWERS. JUST YOURS.</div>
                <h1>
                  A little about <em>us.</em>
                </h1>
                <p className="story-copy">A few things I’ve been wondering. Be yourself.</p>
                <div className="questions-list">
                  {questions.map((q, i) => (
                    <div className="question-row" key={q}>
                      <p>
                        <span>0{i + 1}</span>
                        {q}
                      </p>
                      <div>
                        {["yes", "maybe"].map((a) => (
                          <button
                            key={a}
                            className={`small-answer ${answers[i] === a ? "selected" : ""}`}
                            aria-label={`${a === "yes" ? "Yes" : "Maybe"}: ${q}`}
                            aria-pressed={answers[i] === a}
                            onClick={() => setAnswers((prev) => ({ ...prev, [i]: a }))}
                          >
                            {a === "yes" ? "Yes ♡" : "Maybe"}
                            {answers[i] === a && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="gentle-note">
                  There’s no rush, and no wrong answer. You can skip any question.
                </p>
                <Navigation back={() => setStep(2)} next={advance} />
              </>
            )}
            {step === 4 && (
              <>
                <div className="tiny-label">
                  <Mail size={14} /> SOMETHING I WANTED TO SAY
                </div>
                <h1>
                  From my <em>heart.</em>
                </h1>
                {!letterOpen ? (
                  <div className="closed-letter">
                    <img src={envelope.url} alt="A letter waiting to be opened" />
                    <button className="primary-button" onClick={() => setLetterOpen(true)}>
                      Open my letter <Mail size={16} />
                    </button>
                  </div>
                ) : (
                  <motion.article
                    className="personal-letter"
                    initial={{ opacity: 0, rotateX: reduced ? 0 : -15 }}
                    animate={{ opacity: 1, rotateX: 0 }}
                  >
                    <div className="letter-salutation">Dear {recipient},</div>
                    <p
                      className={effects && !reduced ? "letter-text typing-reveal" : "letter-text"}
                    >
                      {letter}
                    </p>
                    <div className="letter-signature">
                      With all my heart,
                      <br />
                      <span>{sender}</span>
                      <Heart size={18} />
                    </div>
                  </motion.article>
                )}
                <Navigation back={() => setStep(3)} next={advance} nextLabel="One last thing" />
              </>
            )}
            {step === 5 && !outcome && (
              <>
                <div className="rose-bloom" aria-hidden="true">
                  🌹
                </div>
                <div className="tiny-label">ONE QUESTION. FROM THE HEART.</div>
                <h1>
                  {recipient.split(" ")[0]}, <em>will you…</em>
                </h1>
                <h2 className="proposal-question">
                  give me a chance to make
                  <br className="desktop-break" /> beautiful memories with you?
                </h2>
                <p className="story-copy">
                  Not a perfect story. Just something real.
                  <br />
                  One conversation, one laugh, one little moment at a time.
                </p>
                <div className="proposal-buttons">
                  <button className="primary-button" onClick={() => setOutcome("yes")}>
                    YES! <Heart size={17} fill="currentColor" />
                  </button>
                  <button className="secondary-button" onClick={() => setOutcome("more")}>
                    I’d like to know you more <HeartHandshake size={17} />
                  </button>
                </div>
                <p className="gentle-note">
                  Whatever you feel, your answer will always be respected.
                </p>
                <button className="back-only" onClick={() => setStep(4)}>
                  <ArrowLeft size={14} /> Back
                </button>
              </>
            )}
            {step === 5 && outcome && (
              <>
                {outcome === "yes" && effects && !reduced && (
                  <div className="celebration" aria-hidden="true">
                    {Array.from({ length: 28 }, (_, i) => (
                      <span
                        key={i}
                        style={{
                          left: `${(i * 37) % 100}%`,
                          animationDelay: `${i * 0.08}s`,
                          background: i % 2 ? "var(--primary)" : "var(--petal)",
                        }}
                      />
                    ))}
                  </div>
                )}
                <div className="chapter-icon final-heart">
                  <Heart fill="currentColor" />
                </div>
                <div className="tiny-label">
                  {outcome === "yes" ? "THE BEGINNING OF SOMETHING BEAUTIFUL" : "AT YOUR OWN PACE"}
                </div>
                <h1>
                  {outcome === "yes" ? (
                    <>
                      You just made my day <em>special!</em>
                    </>
                  ) : (
                    <>
                      Good things <em>take time.</em>
                    </>
                  )}
                </h1>
                <p className="story-copy outcome-copy" role="status">
                  {outcomeMessage(outcome)}
                </p>
                <div className="final-dedication">
                  {recipient} <Heart size={18} /> {sender}
                </div>
                <p className="gentle-note">A little letter. A very genuine feeling.</p>
                <div className="answer-buttons">
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setStep(4);
                      setOutcome(null);
                      setLetterOpen(true);
                    }}
                  >
                    Read my letter <Mail size={15} />
                  </button>
                  <button className="text-button" onClick={() => setOutcome(null)}>
                    Back to the question
                  </button>
                </div>
              </>
            )}
          </motion.section>
        </AnimatePresence>
        <div className="below-card">
          <span className="little-line" />
          <Heart size={13} />
          <span className="little-line" />
        </div>
        <p className="journey-footnote">
          Some stories begin with a hello.
          <br />
          <span>Ours begins with a little courage.</span>
        </p>
      </main>
      <footer className="site-footer">
        <span>
          Made with a little courage & a lot of <Heart size={11} fill="currentColor" />
        </span>
        <span>Just for you. Always genuine.</span>
        <button onClick={() => setEffects(!effects)} className="effects-button">
          {effects ? <Pause size={11} /> : <Sparkles size={11} />}
          {effects ? "Pause effects" : "Play effects"}
        </button>
      </footer>
      {musicError && (
        <p className="music-error" role="status">
          Music couldn’t play. Tap the music button to try again.
        </p>
      )}
      <audio ref={audio} src={soundtrack.url} loop preload="none" />
      <Dialog open={settings} onOpenChange={setSettings}>
        <DialogContent className="personalize-dialog">
          <DialogTitle className="dialog-title">
            Make it <em>yours.</em>
          </DialogTitle>
          <DialogDescription>
            A few personal touches for your little love story. Changes apply to this visit; copy the
            link to keep and share them.
          </DialogDescription>
          <label className="form-label">
            Her name
            <input
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                setCopied(false);
              }}
              maxLength={80}
            />
          </label>
          <label className="form-label">
            Your name
            <input
              value={sender}
              onChange={(e) => {
                setSender(e.target.value);
                setCopied(false);
              }}
              maxLength={80}
            />
          </label>
          <label className="form-label">
            Your love letter
            <textarea
              rows={5}
              value={letter}
              onChange={(e) => {
                setLetter(e.target.value);
                setCopied(false);
              }}
              maxLength={3500}
            />
          </label>
          <label className="form-label">
            <span>
              <ImagePlus size={14} /> Personal photo link (optional)
            </span>
            <input
              type="url"
              value={photo}
              placeholder="https://…"
              onChange={(e) => {
                setPhoto(e.target.value);
                setCopied(false);
              }}
            />
          </label>
          <p className="gentle-note">
            Use a photo link you’re comfortable sharing. The letter and names are included in your
            copied link.
          </p>
          <button className="primary-button" onClick={copyLink}>
            <Copy size={15} />
            {copied ? "Link copied!" : "Copy personalized link"}
          </button>
          <button className="secondary-button" onClick={() => setSettings(false)}>
            Done <Check size={15} />
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
function Navigation({
  back,
  next,
  nextLabel = "Continue",
}: {
  back: () => void;
  next: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="card-navigation">
      <button className="back-only" onClick={back}>
        <ArrowLeft size={15} /> Back
      </button>
      <button className="primary-button" onClick={next}>
        {nextLabel}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
