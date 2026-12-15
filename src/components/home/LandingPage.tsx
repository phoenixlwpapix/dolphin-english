"use client";

import { useState } from "react";
import Image from "next/image";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  FacebookIcon,
  FlameIcon,
  GithubIcon,
  HeadphonesIcon,
  LightbulbIcon,
  LinkedinIcon,
  MapIcon,
  PuzzleIcon,
  RocketIcon,
  RotateCwIcon,
  SparklesIcon,
  StarIcon,
  TrophyIcon,
  TwitterIcon,
  XFilledIcon,
} from "@/components/ui/Icons";
import { MODULE_TIMES } from "@/lib/constants";

interface LandingPageProps {
  onStart: () => void;
}

interface MiniBlank {
  id: 1 | 2;
  options: Array<{ key: "A" | "B" | "C" | "D"; word: string }>;
  correctKey: "A" | "B" | "C" | "D";
  collocation: string;
  explainEn: string;
  explainZh: string;
}

const MINI_CLOZE_BLANKS: Record<1 | 2, MiniBlank> = {
  1: {
    id: 1,
    options: [
      { key: "A", word: "make" },
      { key: "B", word: "keep" },
      { key: "C", word: "hold" },
      { key: "D", word: "take" },
    ],
    correctKey: "B",
    collocation: "keep an eye on",
    explainEn:
      "We always say 'keep an eye on' something to mean watch it carefully — a classic Cambridge PET collocation!",
    explainZh:
      "固定搭配 keep an eye on 表示「留意、密切关注」，是剑桥 PET 完形填空的高频考点！",
  },
  2: {
    id: 2,
    options: [
      { key: "A", word: "did" },
      { key: "B", word: "gave" },
      { key: "C", word: "made" },
      { key: "D", word: "put" },
    ],
    correctKey: "C",
    collocation: "make a splash",
    explainEn:
      "English pairs 'make' with 'a splash' ('make a splash'), never 'do' or 'give'.",
    explainZh:
      "表示「溅起水花」用固定搭配 make a splash，不用 do 或 give。",
  },
};

export function LandingPage({ onStart }: LandingPageProps) {
  const { t, language } = useI18n();
  const [activeBlank, setActiveBlank] = useState<1 | 2>(1);
  const [answers, setAnswers] = useState<Partial<Record<1 | 2, "A" | "B" | "C" | "D">>>({});

  const totalMinutes = MODULE_TIMES.reduce((a, b) => a + b, 0);

  const titleFontClass =
    language === "zh"
      ? "font-[family-name:var(--font-zcool)]"
      : "font-handwriting";

  const currentBlank = MINI_CLOZE_BLANKS[activeBlank];
  const selectedForCurrent = answers[activeBlank];
  const isCurrentCorrect =
    selectedForCurrent !== undefined &&
    selectedForCurrent === currentBlank.correctKey;

  const solvedCount = ([1, 2] as const).filter(
    (id) => answers[id] === MINI_CLOZE_BLANKS[id].correctKey,
  ).length;
  const hasAnyAnswer = answers[1] !== undefined || answers[2] !== undefined;
  const bothSolved = solvedCount === 2;

  const handleChooseOption = (key: "A" | "B" | "C" | "D") => {
    setAnswers((prev) => ({ ...prev, [activeBlank]: key }));
  };

  const handleResetDemo = () => {
    setAnswers({});
    setActiveBlank(1);
  };

  const getBlankWord = (id: 1 | 2): string | null => {
    const key = answers[id];
    if (!key) return null;
    return (
      MINI_CLOZE_BLANKS[id].options.find((opt) => opt.key === key)?.word ?? null
    );
  };

  const renderBlankSlot = (id: 1 | 2) => {
    const chosenWord = getBlankWord(id);
    const isSelected = activeBlank === id;
    const isAnswered = chosenWord !== null;
    const isCorrect =
      isAnswered && answers[id] === MINI_CLOZE_BLANKS[id].correctKey;

    let slotClasses =
      "bg-tint-sun border-sun/60 text-foreground hover:border-accent";
    if (isAnswered && isCorrect) {
      slotClasses = "bg-tint-mint border-mint text-foreground";
    } else if (isAnswered && !isCorrect) {
      slotClasses = "bg-tint-coral border-coral text-foreground";
    } else if (isSelected) {
      slotClasses = "bg-tint-blue border-accent text-accent ring-2 ring-accent/25";
    }

    return (
      <button
        type="button"
        onClick={() => setActiveBlank(id)}
        className={`inline-flex items-center gap-1.5 mx-1 px-3 py-1 rounded-xl border-2 border-b-[3px] font-bold text-base sm:text-lg align-baseline transition-colors cursor-pointer ${slotClasses} ${
          isSelected && isAnswered ? "ring-2 ring-accent/30" : ""
        }`}
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-card border border-border text-[11px] font-extrabold text-foreground">
          {id}
        </span>
        <span>{chosenWord ?? "______"}</span>
        {isAnswered &&
          (isCorrect ? (
            <CheckCircleIcon className="h-4 w-4 text-mint shrink-0" />
          ) : (
            <XFilledIcon className="h-4 w-4 text-coral shrink-0" />
          ))}
      </button>
    );
  };

  const stations = [
    {
      num: "01",
      title: t.modules.warmup,
      desc: t.landing.moduleDescriptions.warmup,
      minutes: MODULE_TIMES[0],
      icon: <SparklesIcon className="h-5 w-5" />,
      cardTint: "bg-tint-mint border-mint/35",
      iconWrap: "bg-mint text-white",
    },
    {
      num: "02",
      title: t.modules.reading,
      desc: t.landing.moduleDescriptions.reading,
      minutes: MODULE_TIMES[1],
      icon: <HeadphonesIcon className="h-5 w-5" />,
      cardTint: "bg-tint-blue border-accent/35",
      iconWrap: "bg-accent text-white",
    },
    {
      num: "03",
      title: t.modules.cloze,
      desc: t.landing.moduleDescriptions.cloze,
      minutes: MODULE_TIMES[2],
      icon: <PuzzleIcon className="h-5 w-5" />,
      cardTint: "bg-tint-coral border-coral/35",
      iconWrap: "bg-coral text-white",
    },
    {
      num: "04",
      title: t.modules.comprehension,
      desc: t.landing.moduleDescriptions.comprehension,
      minutes: MODULE_TIMES[3],
      icon: <CheckCircleIcon className="h-5 w-5" />,
      cardTint: "bg-tint-sun border-sun/45",
      iconWrap: "bg-card text-sun border-2 border-sun/50",
    },
    {
      num: "05",
      title: t.modules.recall,
      desc: t.landing.moduleDescriptions.recall,
      minutes: MODULE_TIMES[4],
      icon: <TrophyIcon className="h-5 w-5" />,
      cardTint: "bg-tint-blue border-accent/35",
      iconWrap: "bg-accent text-white",
    },
  ];

  const heroStats = [
    {
      value: `${totalMinutes}m`,
      label: t.landing.proof.time,
      dotClass: "bg-mint",
    },
    {
      value: "5",
      label: language === "zh" ? "趣味闯关站" : "Quest Stations",
      dotClass: "bg-sun",
    },
    {
      value: "A1–C2",
      label: t.landing.proof.range,
      dotClass: "bg-coral",
    },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] overflow-x-clip bg-background">
      {/* 1. Bold Youth Ocean Hero */}
      <section className="relative bg-tint-blue bg-ocean-dots border-b-2 border-border px-4 pb-16 pt-24 sm:pt-28 md:pb-20 md:pt-32">
        <div className="container mx-auto max-w-6xl">
          <div className="grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-12">
            {/* Left copy & primary CTA */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-tint-sun border-2 border-sun/45 px-3.5 py-1.5 text-xs font-bold text-foreground shadow-sm">
                <SparklesIcon className="h-4 w-4 text-sun" />
                <span>{t.landing.version}</span>
              </div>

              <h1
                className={`mt-5 text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl ${titleFontClass}`}
              >
                {t.landing.heroTitle}
              </h1>

              <p className="mt-4 max-w-xl text-lg font-medium leading-relaxed text-muted-foreground sm:text-xl">
                {t.landing.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  size="xl"
                  onClick={onStart}
                  className="btn-tactile w-full sm:w-auto rounded-2xl bg-accent hover:bg-accent-600 text-white border-accent border-b-primary-800 px-9 py-6 text-lg font-bold shadow-lg shadow-accent/20"
                >
                  <RocketIcon className="mr-2.5 h-5 w-5" />
                  {t.landing.startLearning}
                </Button>
              </div>

              {/* Compact playful stat strip */}
              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-3">
                {heroStats.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl bg-card border-2 border-border border-b-4 px-3.5 py-3 shadow-sm"
                  >
                    <dt className="flex items-center gap-2 text-xl font-extrabold text-foreground sm:text-2xl">
                      <span
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${item.dotClass}`}
                      />
                      {item.value}
                    </dt>
                    <dd className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {item.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right sunlit mascot centerpiece */}
            <div className="relative">
              <div className="relative rounded-3xl bg-tint-sun border-2 border-sun/45 border-b-4 p-5 sm:p-6 shadow-md">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-card border-2 border-mint/40 px-3 py-1 text-xs font-bold text-foreground">
                    <StarIcon className="h-3.5 w-3.5 text-mint" />
                    {language === "zh" ? "剑桥 PET 备考伙伴" : "Cambridge PET Buddy"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-card border-2 border-coral/40 px-3 py-1 text-xs font-bold text-foreground">
                    <FlameIcon className="h-3.5 w-3.5 text-coral" />
                    {language === "zh" ? "每天 1 篇" : "1 Story / Day"}
                  </span>
                </div>

                <div className="relative mx-auto aspect-[4/3] w-full max-w-[440px]">
                  <Image
                    src="/dolphin-1-mascot.png"
                    alt="Dolphin English mascot"
                    fill
                    sizes="(min-width: 1024px) 440px, 90vw"
                    className="object-contain drop-shadow-md"
                    priority
                  />
                </div>

                <div className="mt-3 rounded-2xl bg-card border-2 border-border border-b-4 px-4 py-3 text-center">
                  <p className="text-sm font-bold text-foreground">
                    {t.playful.mascotCheering}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Live Mini PET Cloze Trial (no login required) */}
      <section id="mini-cloze" className="bg-background px-4 py-16 sm:py-20">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full bg-tint-coral border-2 border-coral/35 px-3.5 py-1.5 text-xs font-bold text-foreground">
              <PuzzleIcon className="h-4 w-4 text-coral" />
              <span>{language === "zh" ? "免登录直接试玩 · 15 秒" : "Try Live · No Login Needed"}</span>
            </div>
            <h2 className="text-3xl font-extrabold text-foreground sm:text-4xl">
              {t.playful.tryDemoTitle}
            </h2>
            <p className="mx-auto mt-2.5 max-w-2xl text-base text-muted-foreground">
              {t.playful.tryDemoSubtitle}
            </p>
          </div>

          <div className="card-playful p-6 sm:p-8">
            {/* Top bar: blank switcher + score pill */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {([1, 2] as const).map((id) => {
                  const isCurrent = activeBlank === id;
                  const isRight = answers[id] === MINI_CLOZE_BLANKS[id].correctKey;
                  const isWrong = answers[id] !== undefined && !isRight;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveBlank(id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        isRight
                          ? "bg-tint-mint border-mint text-foreground"
                          : isWrong
                            ? "bg-tint-coral border-coral text-foreground"
                            : isCurrent
                              ? "bg-tint-blue border-accent text-accent"
                              : "bg-surface border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{language === "zh" ? `第 ${id} 空` : `Blank ${id}`}</span>
                      {isRight && <CheckCircleIcon className="h-3.5 w-3.5 text-mint" />}
                      {isWrong && <XFilledIcon className="h-3.5 w-3.5 text-coral" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-tint-sun border border-sun/45 px-3 py-1 text-xs font-bold text-foreground">
                  {solvedCount} / 2 {language === "zh" ? "已通关" : "Solved"}
                </span>
                {hasAnyAnswer && (
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-surface border-2 border-border px-3 py-1 text-xs font-bold text-muted-foreground hover:border-accent/50 hover:text-foreground transition-colors cursor-pointer"
                  >
                    <RotateCwIcon className="h-3.5 w-3.5" />
                    {t.playful.demoReset}
                  </button>
                )}
              </div>
            </div>

            {/* Youth ocean adventure story snippet */}
            <div className="rounded-2xl bg-surface border-2 border-border p-5 sm:p-6">
              <p className="text-lg sm:text-xl leading-9 sm:leading-10 font-medium text-foreground">
                Last Saturday, Maya joined a coastal dolphin watch. As the boat
                headed out to sea, the captain told everyone to
                {renderBlankSlot(1)}
                an eye on the waves. Suddenly, a playful dolphin leaped out of
                the water and
                {renderBlankSlot(2)}a huge splash right beside their boat!
              </p>
            </div>

            {/* Tactile A/B/C/D Choice Pills */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {language === "zh"
                  ? `为第 ${activeBlank} 空选择最地道的 PET 搭配：`
                  : `Pick the best Cambridge PET option for Blank ${activeBlank}:`}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {currentBlank.options.map((opt) => {
                  const isPicked = selectedForCurrent === opt.key;
                  const isRightChoice = opt.key === currentBlank.correctKey;

                  let tileClass =
                    "bg-card border-border text-foreground hover:border-accent hover:bg-tint-blue/40";
                  let keycapClass = "bg-muted text-foreground border-border";

                  if (isPicked && isRightChoice) {
                    tileClass = "bg-tint-mint border-mint text-foreground";
                    keycapClass = "bg-mint text-white border-mint";
                  } else if (isPicked && !isRightChoice) {
                    tileClass = "bg-tint-coral border-coral text-foreground";
                    keycapClass = "bg-coral text-white border-coral";
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleChooseOption(opt.key)}
                      className={`btn-tactile flex items-center gap-3 rounded-xl border-2 border-b-4 px-4 py-3 text-left font-bold cursor-pointer ${tileClass}`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${keycapClass}`}
                      >
                        {opt.key}
                      </span>
                      <span className="text-base">{opt.word}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instant Mint / Coral Collocation Feedback */}
            {selectedForCurrent && (
              <div
                className={`mt-5 rounded-2xl border-2 p-4 sm:p-5 ${
                  isCurrentCorrect
                    ? "bg-tint-mint border-mint/45"
                    : "bg-tint-coral border-coral/45"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        isCurrentCorrect
                          ? "bg-mint text-white"
                          : "bg-coral text-white"
                      }`}
                    >
                      {isCurrentCorrect ? (
                        <CheckCircleIcon className="h-5 w-5" />
                      ) : (
                        <LightbulbIcon className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-foreground">
                          {isCurrentCorrect
                            ? t.playful.demoCorrect
                            : t.playful.demoWrong}
                        </p>
                        <span className="rounded-full bg-card border border-border px-2.5 py-0.5 text-xs font-bold text-accent">
                          {currentBlank.collocation}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                        {language === "zh"
                          ? currentBlank.explainZh
                          : currentBlank.explainEn}
                      </p>
                    </div>
                  </div>

                  {isCurrentCorrect && activeBlank === 1 && !bothSolved && (
                    <button
                      type="button"
                      onClick={() => setActiveBlank(2)}
                      className="btn-tactile shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-accent border-2 border-accent border-b-primary-800 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      {language === "zh" ? "挑战第 2 空" : "Try Blank 2"}
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Celebration strip when both blanks are solved */}
            {bothSolved && (
              <div className="mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl bg-tint-sun border-2 border-sun/45 p-4 sm:flex-row sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card border-2 border-sun/50 text-sun">
                    <TrophyIcon className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-extrabold text-foreground">
                    {t.playful.mascotCelebrate}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={onStart}
                  className="btn-tactile shrink-0 rounded-xl bg-accent hover:bg-accent-600 text-white font-bold"
                >
                  {t.landing.startLearning}
                  <ArrowRightIcon className="ml-1.5 h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. 5-Station Adventure Map */}
      <section className="border-y-2 border-border bg-surface px-4 py-16 sm:py-20">
        <div className="container mx-auto max-w-6xl">
          <div className="mb-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-tint-blue border-2 border-accent/30 px-3.5 py-1.5 text-xs font-bold text-accent">
              <MapIcon className="h-4 w-4" />
              <span>{t.landing.modulesLabel}</span>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
              {t.playful.adventureMapTitle}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">
              {t.playful.adventureMapSubtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {stations.map((station) => (
              <div
                key={station.num}
                className={`flex flex-col rounded-2xl border-2 border-b-4 p-5 ${station.cardTint}`}
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ${station.iconWrap}`}
                  >
                    {station.icon}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-card border border-border px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                      <ClockIcon className="h-3 w-3" />
                      {station.minutes}m
                    </span>
                    <span className="text-xs font-extrabold text-muted-foreground">
                      {station.num}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-extrabold text-foreground leading-snug">
                  {station.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-foreground/80">
                  {station.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Joyful Bottom CTA Band featuring /dolphin-logo-2.png */}
      <section className="bg-tint-sun bg-ocean-dots border-b-2 border-border px-4 py-16 sm:py-20">
        <div className="container mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-card border-2 border-sun/45 border-b-4 p-3 shadow-md">
            <div className="relative h-full w-full">
              <Image
                src="/dolphin-logo-2.png"
                alt="Dolphin English playful dolphin"
                fill
                sizes="72px"
                className="object-contain"
              />
            </div>
          </div>

          <h2 className="text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
            {t.landing.readyToStart}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t.landing.joinThousands}
          </p>

          <Button
            size="xl"
            onClick={onStart}
            className="btn-tactile mt-8 rounded-2xl bg-accent hover:bg-accent-600 text-white border-accent border-b-primary-800 px-10 py-6 text-lg font-bold shadow-lg shadow-accent/20"
          >
            <RocketIcon className="mr-2.5 h-5 w-5" />
            {t.landing.startLearning}
          </Button>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}

function LandingFooter() {
  const { t, language } = useI18n();

  const titleFontClass =
    language === "zh"
      ? "font-[family-name:var(--font-zcool)]"
      : "font-handwriting";

  return (
    <footer className="bg-card pb-8 pt-14">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="relative h-9 w-9">
                <Image
                  src="/dolphin-logo-2.png"
                  alt="Dolphin English Logo"
                  fill
                  sizes="36px"
                  className="object-contain"
                />
              </div>
              <span className={`text-xl font-bold text-foreground ${titleFontClass}`}>
                {t.app.title}
              </span>
            </div>
            <p className="mb-6 max-w-sm text-sm text-muted-foreground">
              {t.footer.slogan}
            </p>
            <div className="flex gap-2.5">
              <a
                href="#"
                aria-label="Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-border bg-surface text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                <TwitterIcon className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-border bg-surface text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-border bg-surface text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
              <a
                href="#"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-border bg-surface text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-foreground">{t.footer.product}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#mini-cloze" className="transition-colors hover:text-accent">
                  {t.footer.features}
                </a>
              </li>
              <li>
                <a href="/pricing" className="transition-colors hover:text-accent">
                  {t.footer.pricing}
                </a>
              </li>
              <li>
                <a href="#mini-cloze" className="transition-colors hover:text-accent">
                  {t.landing.stats.ai}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-foreground">{t.footer.resources}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="transition-colors hover:text-accent">
                  {t.footer.blog}
                </a>
              </li>
              <li>
                <a href="#" className="transition-colors hover:text-accent">
                  {t.footer.community}
                </a>
              </li>
              <li>
                <a href="#" className="transition-colors hover:text-accent">
                  {t.footer.help}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold text-foreground">{t.footer.company}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="transition-colors hover:text-accent">
                  {t.footer.about}
                </a>
              </li>
              <li>
                <a href="#" className="transition-colors hover:text-accent">
                  {t.footer.careers}
                </a>
              </li>
              <li>
                <a href="#" className="transition-colors hover:text-accent">
                  {t.footer.legal}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row">
          <p>{t.footer.copyright}</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors hover:text-foreground">
              {t.footer.privacy}
            </a>
            <a href="#" className="transition-colors hover:text-foreground">
              {t.footer.terms}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
