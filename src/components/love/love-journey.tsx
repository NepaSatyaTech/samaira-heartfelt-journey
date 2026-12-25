import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { draftLetter } from "@/lib/draft-letter.functions";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  HeartHandshake,
  Mail,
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
import heartArtwork from "@/assets/rose-glass-heart.asset.json";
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
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [letter, setLetter] = useState(defaultLetter);
  const [photo, setPhoto] = useState("");
  const [nameError, setNameError] = useState(false);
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
  const [details, setDetails] = useState("");
  const generateLetter = useServerFn(draftLetter);
  const draft = useMutation({ mutationFn: generateLetter, retry: false });
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const audio = useRef<HTMLAudioElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const reduced = hydrated && prefersReducedMotion;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRecipient(params.get("to") || "");
    setSender(params.get("from") || "");
    setLetter(params.get("letter") || defaultLetter);
    const image = params.get("photo") || "";
    if (image.startsWith("https://")) setPhoto(image);
    setHydrated(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setEffects(false);
  }, []);
  const advance = () => {
    setStep(nextStep(step));
  };
  const startJourney = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const herName = recipient.trim();
    const boyfriendName = sender.trim();
    if (!herName || !boyfriendName) {
      setNameError(true);
      return;
    }
    setRecipient(herName);
    setSender(boyfriendName);
    setNameError(false);
    setStep(1);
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
        <a href="/" className="wordmark" aria-label="मनको कुरा — मुख्य पृष्ठ">
          <span className="brand-heart">
            <Heart size={18} />
          </span>
          मनको कुरा<span className="brand-period">.</span>
        </a>
        <div className="header-actions">
          {hydrated && (
            <>
              <button
                className="sound-button"
                onClick={toggleMusic}
                aria-label={music ? "संगीत बन्द गर्नुहोस्" : "संगीत बजाउनुहोस्"}
              >
                {music ? <Volume2 size={16} /> : <VolumeX size={16} />}
                <span>{music ? "गीत बन्द गर्नुहोस्" : "गीत बजाउनुहोस्"}</span>
              </button>
              <button
                className="personalize-button"
                aria-label="नाम र पत्र बदल्नुहोस्"
                onClick={() => setSettings(true)}
              >
                <PenLine size={15} />
                <span>नाम र पत्र</span>
              </button>
            </>
          )}
        </div>
      </header>
      <main className="journey-main">
        <div className="journey-eyebrow">
          <span /> सानो यात्रा, मनभरि माया <span />
        </div>
        <nav className="step-progress" aria-label="प्रेम यात्राको प्रगति">
          {steps.map((name, i) => (
            <div
              className={`step-item ${i === step ? "current" : ""} ${i < step ? "complete" : ""}`}
              key={name}
            >
              <button
                aria-label={`अध्याय ${i + 1}: ${name}`}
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
          अध्याय {String(step + 1).padStart(2, "0")} <span> / </span> ०६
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
                  <Mail size={13} /> तिम्रो लागि एउटा चिठी
                </div>
                <div className="heart-art invitation-heart">
                  <img src={heartArtwork.url} alt="गुलाब र रेशमी रिबनसँगै चम्किएको गुलाबी मुटु" width={1024} height={1024} fetchPriority="high" />
                  <span className="envelope-tag">
                    {recipient ? `${recipient.split(" ")[0]} का लागि` : "तिम्रो लागि"} ♡
                  </span>
                </div>
                <h1>
                  एउटा सानो <em>प्रेमकथा</em>
                </h1>
                <p className="story-copy">
                  तिम्रो लागि मनबाट तयार पारेको एउटा सानो सरप्राइज छ।
                  <br />
                  सुरु गर्न तिमी र तिम्रो प्रेमीको नाम लेख।
                </p>
                <form className="name-entry" onSubmit={startJourney}>
                  <label className="form-label">
                    तिम्रो नाम
                    <input
                      autoComplete="name"
                      required
                      maxLength={80}
                      value={recipient}
                      placeholder="जस्तै: समाइरा"
                      aria-invalid={nameError && !recipient.trim()}
                      onChange={(event) => {
                        setRecipient(event.target.value);
                        setNameError(false);
                      }}
                    />
                  </label>
                  <label className="form-label">
                    तिम्रो प्रेमीको नाम
                    <input
                      required
                      maxLength={80}
                      value={sender}
                      placeholder="उसको नाम लेख"
                      aria-invalid={nameError && !sender.trim()}
                      onChange={(event) => {
                        setSender(event.target.value);
                        setNameError(false);
                      }}
                    />
                  </label>
                  {nameError && (
                    <p className="name-error" role="alert">
                      कृपया दुवै नाम लेख।
                    </p>
                  )}
                  <button className="primary-button" type="submit">
                    नाम राखेर सुरु गरौँ <Heart size={16} fill="currentColor" />
                    <ArrowRight size={17} />
                  </button>
                </form>
                <div className="card-note">
                  <Sparkles size={12} /> तिमीहरूका लागि, मनैदेखि।
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <div className="chapter-icon">
                  <Flower2 />
                </div>
                <div className="tiny-label">मनका कुरा बुझ्ने सानो जिज्ञासा</div>
                <h1>
                  एउटा सानो <em>जिज्ञासा।</em>
                </h1>
                <p className="story-copy">अघि बढ्नुअघि एउटा कुरा सोधूँ है…</p>
                <h2 className="question-text">
                  के तिमीलाई लाग्छ, केही मानिस हाम्रो जीवनमा विशेष कारणले आउँछन्?
                </h2>
                <div className="answer-buttons">
                  <button
                    className={`primary-button ${curiosity === "yes" ? "selected" : ""}`}
                    onClick={() => setCuriosity("yes")}
                  >
                    हो, लाग्छ <Heart size={16} />
                  </button>
                  <button
                    className={`secondary-button ${curiosity === "maybe" ? "selected" : ""}`}
                    onClick={() => setCuriosity("maybe")}
                  >
                    सायद… <Sparkles size={16} />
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
                <div className="tiny-label">तिम्रा साना कुराहरू</div>
                <h1>
                  तिमी मेरो लागि <em>विशेष छौ।</em>
                </h1>
                <div className="romantic-copy">
                  <p>कहिलेकाहीँ, एउटा सामान्य कुराकानीले दिनलाई सुन्दर बनाउँछ।</p>
                  <p>कहिलेकाहीँ, कसैको मुस्कान देखेर आफू पनि थाहै नपाई मुस्कुराइन्छ।</p>
                  <p className="highlight-copy">
                    अनि कहिलेकाहीँ, एउटा मान्छे मनको सबैभन्दा प्यारो विचार बन्छ।
                  </p>
                </div>
                {photo ? (
                  <figure className="memory-photo">
                    <img src={photo} alt="हाम्रो एउटा प्यारो सम्झना" onError={() => setPhoto("")} />
                    <figcaption>सानो पल, सुन्दर सम्झना।</figcaption>
                  </figure>
                ) : (
                  <div>
                    <figure className="romantic-keepsake">
                      <img src={heartArtwork.url} alt="गुलाबबीचको चम्किलो मुटु" width={1024} height={1024} loading="lazy" />
                      <figcaption>मनको सबैभन्दा प्यारो ठाउँमा, तिमी। ♡</figcaption>
                    </figure>
                    <div className="memory-note">
                    <Heart size={15} /> {recipient.split(" ")[0]} मेरो मनको प्यारो विचार हौ।
                    </div>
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
                <div className="tiny-label">सही वा गलत जवाफ छैन—मनको जवाफ मात्रै।</div>
                <h1>
                  हाम्रो <em>कुरा।</em>
                </h1>
                <p className="story-copy">केही कुरा मनमा आएको थियो। सहज भएर जवाफ देऊ।</p>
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
                            aria-label={`${a === "yes" ? "हो" : "सायद"}: ${q}`}
                            aria-pressed={answers[i] === a}
                            onClick={() => setAnswers((prev) => ({ ...prev, [i]: a }))}
                          >
                            {a === "yes" ? "हो ♡" : "सायद"}
                            {answers[i] === a && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="gentle-note">
                  हतार छैन, गलत जवाफ भन्ने हुँदैन। कुनै प्रश्न छोड्न मन लागे छोड्न सक्छौ।
                </p>
                <Navigation back={() => setStep(2)} next={advance} />
              </>
            )}
            {step === 4 && (
              <>
                <div className="tiny-label">
                  <Mail size={14} /> मनमा भएको एउटा कुरा
                </div>
                <h1>
                  मनको <em>कुरा।</em>
                </h1>
                <button className="secondary-button" onClick={() => setSettings(true)}>
                  <Sparkles size={16} /> AI सँग चिठी तयार गर
                </button>
                {!letterOpen ? (
                  <div className="closed-letter">
                    <img src={envelope.url} alt="खोल्न बाँकी एउटा प्रेमपत्र" />
                    <button className="primary-button" onClick={() => setLetterOpen(true)}>
                      मेरो चिठी खोल <Mail size={16} />
                    </button>
                  </div>
                ) : (
                  <motion.article
                    className="personal-letter"
                    initial={{ opacity: 0, rotateX: reduced ? 0 : -15 }}
                    animate={{ opacity: 1, rotateX: 0 }}
                  >
                    <div className="letter-salutation">प्रिय {recipient},</div>
                    <p
                      className={effects && !reduced ? "letter-text typing-reveal" : "letter-text"}
                    >
                      {letter}
                    </p>
                    <div className="letter-signature">
                      धेरै मायासहित,
                      <br />
                      <span>{sender}</span>
                      <Heart size={18} />
                    </div>
                  </motion.article>
                )}
                <Navigation back={() => setStep(3)} next={advance} nextLabel="अब एउटा अन्तिम कुरा" />
              </>
            )}
            {step === 5 && !outcome && (
              <>
                <div className="heart-art proposal-heart">
                  <img src={heartArtwork.url} alt="मनैदेखिको मायाको प्रतीक, गुलाबसँगै एउटा मुटु" width={1024} height={1024} loading="lazy" />
                </div>
                <div className="tiny-label">एउटा प्रश्न, मनैदेखि</div>
                <h1>
                  {recipient.split(" ")[0]}, <em>के तिमी…</em>
                </h1>
                <h2 className="proposal-question">
                  मलाई तिमीलाई अझ राम्रोसँग चिन्न र सँगै सुन्दर सम्झनाहरू बनाउन एउटा मौका दिन्छौ?
                </h2>
                <p className="story-copy">
                  कुनै परिपूर्ण कथा होइन। बस, साँचो भावना।
                  <br />
                  एक कुराकानी, एउटा हाँसो, एउटा सुन्दर पलबाट।
                </p>
                <div className="proposal-buttons">
                  <button className="primary-button" onClick={() => setOutcome("yes")}>
                    हो, अवश्य <Heart size={17} fill="currentColor" />
                  </button>
                  <button className="secondary-button" onClick={() => setOutcome("more")}>
                    म अझै तिमीलाई चिन्न चाहन्छु <HeartHandshake size={17} />
                  </button>
                </div>
                <p className="gentle-note">तिमीलाई जे लाग्छ, तिम्रो जवाफ र भावनाको सधैँ सम्मान हुनेछ।</p>
                <button className="back-only" onClick={() => setStep(4)}>
                  <ArrowLeft size={14} /> पछाडि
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
                <div className="tiny-label">{outcome === "yes" ? "सुन्दर सुरुवात" : "तिम्रै गतिमा"}</div>
                <h1>
                  {outcome === "yes" ? (
                    <>
                      आजको दिनलाई <em>विशेष बनायौ!</em>
                    </>
                  ) : (
                    <>
                      सुन्दर कुरा <em>समयसँगै फुल्छ।</em>
                    </>
                  )}
                </h1>
                <p className="story-copy outcome-copy" role="status">
                  {outcomeMessage(outcome)}
                </p>
                <div className="final-dedication">
                  {recipient} <Heart size={18} /> {sender}
                </div>
                <p className="gentle-note">एउटा सानो चिठी, मनैदेखिको साँचो भावना।</p>
                <div className="answer-buttons">
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setStep(4);
                      setOutcome(null);
                      setLetterOpen(true);
                    }}
                  >
                    मेरो चिठी पढ <Mail size={15} />
                  </button>
                  <button className="text-button" onClick={() => setOutcome(null)}>
                    प्रश्नमा फर्क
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
          केही कथा एउटा नमस्कारबाट सुरु हुन्छन्।
          <br />
          <span>हाम्रो कथा भने मनको सानो साहसबाट सुरु हुन्छ।</span>
        </p>
      </main>
      <footer className="site-footer">
        <span>
          सानो साहस र धेरै <Heart size={11} fill="currentColor" /> मायासहित
        </span>
        <span>तिम्रो लागि, मनैदेखि।</span>
        <button onClick={() => setEffects(!effects)} className="effects-button">
          {effects ? <Pause size={11} /> : <Sparkles size={11} />}
          {effects ? "दृश्य प्रभाव रोक्नुहोस्" : "दृश्य प्रभाव चलाउनुहोस्"}
        </button>
      </footer>
      {musicError && (
        <p className="music-error" role="status">
          गीत बजेन। फेरि प्रयास गर्न संगीत बटन थिच।
        </p>
      )}
      <audio ref={audio} src={soundtrack.url} loop preload="none" />
      <Dialog open={settings} onOpenChange={setSettings}>
        <DialogContent className="personalize-dialog">
          <DialogTitle className="dialog-title">
            यसलाई <em>आफ्नो बनाऊ।</em>
          </DialogTitle>
          <DialogDescription>
            आफ्नो प्रेमकथालाई अझ व्यक्तिगत बनाऊ। नाम र चिठी राखेर लिङ्क प्रतिलिपि गरी उसलाई पठाउन सक्छौ।
          </DialogDescription>
          <label className="form-label">
            तिम्रो नाम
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
            तिम्रो प्रेमीको नाम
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
            तिम्रो प्रेमपत्र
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
            चिठीमा समेट्न चाहेका कुरा (ऐच्छिक)
            <textarea rows={3} value={details} maxLength={1500}
              placeholder="उसको मन पर्ने कुरा, तिमीलाई मन परेको बानी वा साँचो सम्झना…"
              onChange={(event) => { setDetails(event.target.value); }} />
          </label>
          <p className="gentle-note">AI ले नाम, माथिको चिठी र यी विवरण प्रयोग गर्छ। मस्यौदा पढेर मात्र आफ्नो चिठीमा राख।</p>
          <button className="secondary-button" disabled={draft.isPending || !recipient.trim() || !sender.trim()}
            onClick={() => draft.mutate({ data: { recipient, sender, details, currentLetter: letter } })}>
            <Sparkles size={15} /> {draft.isPending ? "चिठी तयार हुँदैछ…" : "AI मस्यौदा तयार गर"}
          </button>
          {draft.isPending && <p className="gentle-note" role="status">मनैदेखिको मस्यौदा तयार हुँदैछ। केही समय लाग्न सक्छ।</p>}
          {(draft.isError || draft.data?.error) && <p className="response-message" role="alert">{draft.data?.error || "चिठी तयार भएन। तिम्रो पुरानो चिठी सुरक्षित छ।"}</p>}
          {draft.data?.letter && <div className="ai-draft-preview">
            <p className="tiny-label">AI मस्यौदा — पढेर आफ्नो बनाऊ</p>
            <p className="letter-text">{draft.data.letter}</p>
            <button className="primary-button" onClick={() => {
              if (!draft.data?.letter) return;
              setLetter(draft.data.letter); setCopied(false); setLetterOpen(true);
              setStep(4); setOutcome(null); setSettings(false); draft.reset();
            }}>यो चिठी प्रयोग गर <Check size={15} /></button>
          </div>}
          <label className="form-label">
            <span>
              <ImagePlus size={14} /> तस्बिरको लिङ्क (ऐच्छिक)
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
            सेयर गर्न सहज लाग्ने तस्बिर मात्र राख। प्रतिलिपि गरिएको लिङ्कमा नाम र चिठी समावेश हुन्छन्।
          </p>
          <button className="primary-button" onClick={copyLink}>
            <Copy size={15} />
            {copied ? "लिङ्क प्रतिलिपि भयो!" : "व्यक्तिगत लिङ्क प्रतिलिपि गर"}
          </button>
          <button className="secondary-button" onClick={() => setSettings(false)}>
            भयो <Check size={15} />
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
function Navigation({
  back,
  next,
  nextLabel = "अर्को अध्याय",
}: {
  back: () => void;
  next: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="card-navigation">
      <button className="back-only" onClick={back}>
        <ArrowLeft size={15} /> पछाडि
      </button>
      <button className="primary-button" onClick={next}>
        {nextLabel}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
