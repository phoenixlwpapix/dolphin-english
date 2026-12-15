"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import {
  Button,
  PlayIcon,
  PauseIcon,
  StopIcon,
  SpeakerIcon,
  VolumeHighIcon,
  EyeIcon,
  EyeOffIcon,
  FlagIcon,
  CheckIcon,
  LightbulbIcon,
  XIcon,
  ArrowRightIcon,
  BookOpenIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { tts } from "@/lib/tts";
import { DIFFICULTY_CONFIG, MODULE_TIMES } from "@/lib/constants";
import type { VocabMasteryState, VocabMasteryStatus } from "@/lib/schemas";
import type { WarmupVocabItem } from "./VocabWarmup";

interface GuidedReadingProps {
  content: string;
  vocabulary: WarmupVocabItem[];
  vocabStates: VocabMasteryState[];
  vocabularyClicks: string[];
  onVocabClick: (word: string) => void | Promise<void>;
  onUpdateVocabState: (
    word: string,
    status: VocabMasteryStatus,
  ) => void | Promise<void>;
  onComplete: () => void;
}

const READING_SPEEDS = [0.75, 1.0, 1.15] as const;
type ReadingSpeed = (typeof READING_SPEEDS)[number];

function normalizeKey(word: string): string {
  return word.trim().toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSingleWordPattern(rawWord: string): string {
  const clean = rawWord.trim();
  const variants = new Set<string>();
  variants.add(escapeRegExp(clean));

  if (/^[a-zA-Z]+$/.test(clean)) {
    const escaped = escapeRegExp(clean);
    variants.add(`${escaped}(?:s|es|ed|d|ing|er|est)`);

    if (clean.length > 3 && clean.toLowerCase().endsWith("e")) {
      const stem = escapeRegExp(clean.slice(0, -1));
      variants.add(`${stem}(?:ed|ing|er|est|d)`);
    }

    if (clean.length > 3 && /[^aeiou]y$/i.test(clean)) {
      const stem = escapeRegExp(clean.slice(0, -1));
      variants.add(`${stem}(?:ies|ied|ier|iest)`);
    }

    if (clean.length >= 3 && /[aeiou][^aeiouwxy]$/i.test(clean)) {
      const last = escapeRegExp(clean.slice(-1));
      variants.add(`${escaped}${last}(?:ed|ing|er|est)`);
    }
  }

  return `(?:${Array.from(variants).join("|")})`;
}

function buildVocabPattern(phrase: string): string {
  const tokens = phrase.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";
  if (tokens.length === 1) {
    return buildSingleWordPattern(tokens[0]);
  }
  const [first, ...rest] = tokens;
  const firstPat = buildSingleWordPattern(first);
  const restPat = rest.map((token) => escapeRegExp(token)).join("\\s+");
  return `${firstPat}\\s+${restPat}`;
}

export function GuidedReading({
  content,
  vocabulary,
  vocabStates,
  vocabularyClicks,
  onVocabClick,
  onUpdateVocabState,
  onComplete,
}: GuidedReadingProps) {
  const { t, language } = useI18n();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState<ReadingSpeed>(1.0);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(-1);
  const [showHighlights, setShowHighlights] = useState(true);
  const [selectedVocab, setSelectedVocab] = useState<WarmupVocabItem | null>(
    null,
  );
  const [optimisticStatuses, setOptimisticStatuses] = useState<
    Record<string, VocabMasteryStatus>
  >({});
  const [localClicks, setLocalClicks] = useState<string[]>([]);
  const activeSentenceRef = useRef<HTMLSpanElement>(null);

  const statusByWord = useMemo(() => {
    const map = new Map<string, VocabMasteryStatus>();
    for (const entry of vocabStates) {
      map.set(normalizeKey(entry.word), entry.status);
    }
    for (const [key, status] of Object.entries(optimisticStatuses)) {
      map.set(key, status);
    }
    return map;
  }, [vocabStates, optimisticStatuses]);

  const clickedSet = useMemo(() => {
    const set = new Set<string>();
    for (const w of vocabularyClicks) set.add(normalizeKey(w));
    for (const w of localClicks) set.add(normalizeKey(w));
    return set;
  }, [vocabularyClicks, localClicks]);

  const encounteredCount = useMemo(
    () =>
      vocabulary.filter((item) => clickedSet.has(normalizeKey(item.word)))
        .length,
    [vocabulary, clickedSet],
  );

  // Pre-calculate paragraphs & sentences for TTS boundary tracking
  const { paragraphs, sentences } = useMemo(() => {
    interface SentenceData {
      text: string;
      start: number;
      end: number;
      index: number;
    }
    interface ParagraphData {
      sentences: SentenceData[];
      index: number;
    }

    const sentenceRegex = /[^.!?\n]+(?:[.!?]+["']?|$)/g;
    const parts = content.split(/(\n+)/);

    const resultParagraphs: ParagraphData[] = [];
    const resultSentences: SentenceData[] = [];
    let globalOffset = 0;
    let sIndex = 0;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (/^\n+$/.test(part)) {
        globalOffset += part.length;
        continue;
      }
      if (!part) continue;

      const matches = Array.from(part.matchAll(sentenceRegex));
      const paraSentences: SentenceData[] = [];

      if (matches.length > 0) {
        for (const m of matches) {
          const text = m[0];
          const start = globalOffset + (m.index ?? 0);
          const end = start + text.length;
          const s = { text, start, end, index: sIndex };
          paraSentences.push(s);
          resultSentences.push(s);
          sIndex++;
        }
      } else if (part.trim()) {
        const s = {
          text: part,
          start: globalOffset,
          end: globalOffset + part.length,
          index: sIndex,
        };
        paraSentences.push(s);
        resultSentences.push(s);
        sIndex++;
      }

      if (paraSentences.length > 0) {
        resultParagraphs.push({
          sentences: paraSentences,
          index: resultParagraphs.length,
        });
      }
      globalOffset += part.length;
    }

    return { paragraphs: resultParagraphs, sentences: resultSentences };
  }, [content]);

  // Compile combined safe vocabulary matcher (longest phrases first)
  const vocabMatcher = useMemo(() => {
    const entries = [...vocabulary]
      .filter((v) => v.word.trim().length > 0)
      .sort((a, b) => b.word.trim().length - a.word.trim().length)
      .map((vocab) => {
        const pattern = buildVocabPattern(vocab.word);
        return {
          vocab,
          pattern,
          exactRegex: new RegExp(`^${pattern}$`, "i"),
        };
      })
      .filter((e) => e.pattern.length > 0);

    if (entries.length === 0) {
      return null;
    }

    const combined = new RegExp(
      `\\b(?:${entries.map((e) => e.pattern).join("|")})\\b`,
      "gi",
    );

    return { entries, combined };
  }, [vocabulary]);

  useEffect(() => {
    if (activeSentenceIndex !== -1 && activeSentenceRef.current) {
      activeSentenceRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeSentenceIndex]);

  useEffect(() => {
    if (!selectedVocab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedVocab(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedVocab]);

  useEffect(() => {
    return () => {
      tts.stop();
    };
  }, []);

  const handlePlay = useCallback(() => {
    if (isPaused) {
      tts.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    setIsPlaying(true);
    setActiveSentenceIndex(0);

    tts.speak(
      content,
      {
        rate: speed,
        onBoundary: (charIndex) => {
          const matchingSentence = sentences.find(
            (s) => charIndex >= s.start && charIndex < s.end,
          );
          if (matchingSentence) {
            setActiveSentenceIndex(matchingSentence.index);
          }
        },
      },
      (event) => {
        if (event === "end") {
          setIsPlaying(false);
          setIsPaused(false);
          setActiveSentenceIndex(-1);
        }
      },
    );
  }, [content, speed, isPaused, sentences]);

  const handlePause = useCallback(() => {
    tts.pause();
    setIsPaused(true);
    setIsPlaying(false);
  }, []);

  const handleStop = useCallback(() => {
    tts.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setActiveSentenceIndex(-1);
  }, []);

  const handleSpeedChange = useCallback(
    (nextSpeed: ReadingSpeed) => {
      if (isPlaying || isPaused) {
        tts.stop();
        setIsPlaying(false);
        setIsPaused(false);
        setActiveSentenceIndex(-1);
      }
      setSpeed(nextSpeed);
    },
    [isPlaying, isPaused],
  );

  const handleWordSelect = useCallback(
    (vocab: WarmupVocabItem) => {
      setSelectedVocab(vocab);
      const key = normalizeKey(vocab.word);
      setLocalClicks((prev) => (prev.includes(key) ? prev : [...prev, key]));
      void onVocabClick(vocab.word);
    },
    [onVocabClick],
  );

  const handleSpeakWord = useCallback(
    (text: string) => {
      if (isPlaying || isPaused) {
        tts.stop();
        setIsPlaying(false);
        setIsPaused(false);
        setActiveSentenceIndex(-1);
      }
      tts.speak(text, { rate: 0.9 });
    },
    [isPlaying, isPaused],
  );

  const handleToggleShaky = useCallback(
    async (vocab: WarmupVocabItem) => {
      const key = normalizeKey(vocab.word);
      const isCurrentlyShaky = statusByWord.get(key) === "shaky";
      const nextStatus: VocabMasteryStatus = isCurrentlyShaky
        ? "learning"
        : "shaky";
      setOptimisticStatuses((prev) => ({ ...prev, [key]: nextStatus }));
      try {
        await onUpdateVocabState(vocab.word, nextStatus);
      } catch (error) {
        console.error("Failed to toggle shaky state:", error);
      }
    },
    [statusByWord, onUpdateVocabState],
  );

  const renderSentenceText = (text: string) => {
    if (!showHighlights || !vocabMatcher) return text;

    const nodes: ReactNode[] = [];
    let lastIndex = 0;

    for (const match of text.matchAll(vocabMatcher.combined)) {
      const matchText = match[0];
      const matchIndex = match.index ?? 0;

      if (matchIndex > lastIndex) {
        nodes.push(text.slice(lastIndex, matchIndex));
      }

      const matchedEntry = vocabMatcher.entries.find((entry) =>
        entry.exactRegex.test(matchText),
      );

      if (matchedEntry) {
        const vocab = matchedEntry.vocab;
        const status = statusByWord.get(normalizeKey(vocab.word));
        const isShaky = status === "shaky";
        const isSelected =
          selectedVocab &&
          normalizeKey(selectedVocab.word) === normalizeKey(vocab.word);

        nodes.push(
          <button
            key={`${vocab.word}-${matchIndex}`}
            type="button"
            onClick={() => handleWordSelect(vocab)}
            className={`inline font-semibold text-foreground transition-colors cursor-pointer align-baseline ${
              isShaky
                ? "border-b-2 border-coral bg-tint-coral hover:bg-coral/20 rounded px-1"
                : "border-b-2 border-accent/60 hover:bg-tint-blue rounded-sm px-0.5"
            } ${isSelected ? "ring-2 ring-accent/70" : ""}`}
          >
            {matchText}
          </button>,
        );
      } else {
        nodes.push(matchText);
      }

      lastIndex = matchIndex + matchText.length;
    }

    if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
    }

    return nodes.length > 0 ? nodes : text;
  };

  const selectedStatus = selectedVocab
    ? statusByWord.get(normalizeKey(selectedVocab.word))
    : undefined;
  const selectedIsShaky = selectedStatus === "shaky";
  const selectedIsMastered = selectedStatus === "mastered";

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="card-playful p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-tint-blue border-2 border-accent/25 flex items-center justify-center shrink-0">
              <BookOpenIcon className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                {t.reading.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t.course.module} 2 · {MODULE_TIMES[1]} {t.course.minutes} ·{" "}
                {t.reading.subtitle}
              </p>
            </div>
          </div>

          {vocabulary.length > 0 && (
            <span className="self-start sm:self-center px-3.5 py-1.5 rounded-full bg-tint-mint text-mint border border-mint/30 text-xs font-extrabold whitespace-nowrap">
              {t.reading.encounteredCount
                .replace("{count}", String(encounteredCount))
                .replace("{total}", String(vocabulary.length))}
            </span>
          )}
        </div>
      </div>

      {/* Lively Sticky Tinted Audio & Reading Control Bar */}
      <div className="sticky top-16 z-20 rounded-2xl bg-tint-blue border-2 border-accent/25 border-b-4 p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Audio Playback Controls */}
          <div className="flex items-center gap-2">
            {!isPlaying ? (
              <Button size="sm" onClick={handlePlay}>
                <PlayIcon className="w-4 h-4" />
                {isPaused ? t.reading.resume : t.reading.playAll}
              </Button>
            ) : (
              <Button size="sm" variant="secondary" onClick={handlePause}>
                <PauseIcon className="w-4 h-4" />
                {t.reading.pause}
              </Button>
            )}

            {(isPlaying || isPaused) && (
              <button
                type="button"
                onClick={handleStop}
                aria-label={t.reading.stop}
                className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border-2 border-border text-xs font-bold text-foreground hover:border-coral hover:text-coral cursor-pointer"
              >
                <StopIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.reading.stop}</span>
              </button>
            )}
          </div>

          {/* Speed & Highlight Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <SpeakerIcon className="w-4 h-4 text-accent hidden sm:block" />
              <div className="flex rounded-xl overflow-hidden border-2 border-border bg-card p-0.5 gap-0.5">
                {READING_SPEEDS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => handleSpeedChange(rate)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                      speed === rate
                        ? "bg-accent text-white"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {rate === 1 ? "1.0x" : `${rate}x`}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowHighlights((prev) => {
                  const next = !prev;
                  if (!next) setSelectedVocab(null);
                  return next;
                });
              }}
              aria-label={t.reading.toggleHighlights}
              className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                showHighlights
                  ? "bg-card text-accent border-accent/45"
                  : "bg-surface text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {showHighlights ? (
                <EyeIcon className="w-4 h-4" />
              ) : (
                <EyeOffIcon className="w-4 h-4" />
              )}
              <span>
                {showHighlights
                  ? t.reading.highlightOn
                  : t.reading.highlightOff}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Cozy Sunlit Storybook Reading Card */}
      <div className="card-playful p-6 sm:p-8 space-y-6">
        {showHighlights && vocabulary.length > 0 && (
          <div className="rounded-xl bg-tint-sun border border-sun/35 px-4 py-2.5 text-xs font-semibold text-foreground flex items-center gap-2">
            <LightbulbIcon className="w-4 h-4 text-sun shrink-0" />
            <span>{t.reading.tapWordHint}</span>
          </div>
        )}

        <article className="text-lg sm:text-[21px] leading-relaxed sm:leading-[1.95] text-foreground min-h-[45vh] tracking-[0.005em]">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph) => (
              <p key={paragraph.index} className="mb-6 last:mb-0">
                {paragraph.sentences.map((s) => {
                  const isActive = s.index === activeSentenceIndex;
                  return (
                    <span
                      key={s.index}
                      ref={isActive ? activeSentenceRef : null}
                      className={`transition-colors duration-200 decoration-clone ${
                        isActive
                          ? "bg-tint-sun rounded-md px-1 -mx-1 py-0.5"
                          : ""
                      }`}
                    >
                      {renderSentenceText(s.text)}
                    </span>
                  );
                })}
              </p>
            ))
          ) : (
            <p className="text-muted-foreground italic">
              {t.reproduction.noContent}
            </p>
          )}
        </article>

        {/* Bottom Advance CTA — never locked behind audio completion */}
        <div className="flex justify-end pt-5 border-t-2 border-border/60">
          <Button onClick={onComplete} size="lg">
            {t.reading.proceedToCloze}
            <ArrowRightIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Crisp Pop-out Word Inspector Card / Mobile Bottom Sheet */}
      {selectedVocab && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 sm:hidden"
            onClick={() => setSelectedVocab(null)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label={selectedVocab.word}
            className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[410px] z-50 bg-card border-2 border-border border-b-4 text-foreground shadow-xl rounded-t-2xl sm:rounded-2xl overflow-hidden max-h-[82vh] flex flex-col"
          >
            {/* Tinted Inspector Top Header */}
            <div className="bg-tint-blue border-b-2 border-accent/20 px-5 py-4 flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center flex-wrap gap-2">
                  <h3 className="text-xl font-extrabold text-foreground">
                    {selectedVocab.word}
                  </h3>
                  {selectedVocab.partOfSpeech && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-card text-muted-foreground border border-border">
                      {selectedVocab.partOfSpeech}
                    </span>
                  )}
                  {selectedVocab.cefrLevel && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        DIFFICULTY_CONFIG[selectedVocab.cefrLevel]?.color ?? ""
                      }`}
                    >
                      {selectedVocab.cefrLevel}
                    </span>
                  )}
                  {selectedIsShaky && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-tint-coral text-coral border border-coral/35">
                      <FlagIcon className="w-3 h-3" />
                      {t.reading.shakyBadge}
                    </span>
                  )}
                  {selectedIsMastered && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-tint-mint text-mint border border-mint/35">
                      <CheckIcon className="w-3 h-3" />
                      {t.reading.masteredBadge}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {selectedVocab.pronunciation && (
                    <span className="text-xs font-mono text-muted-foreground">
                      {selectedVocab.pronunciation}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSpeakWord(selectedVocab.word)}
                    className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-card text-accent border-2 border-accent/35 hover:border-accent cursor-pointer"
                  >
                    <VolumeHighIcon className="w-3.5 h-3.5" />
                    {t.vocabulary.playPronunciation}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedVocab(null)}
                aria-label={t.reading.closePopover}
                className="p-1.5 rounded-xl bg-card border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Definitions */}
              <div className="space-y-1">
                {selectedVocab.definitionCN && (
                  <p className="text-base font-bold text-foreground">
                    {selectedVocab.definitionCN}
                  </p>
                )}
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedVocab.definition}
                </p>
              </div>

              {/* Collocations */}
              {selectedVocab.collocations &&
                selectedVocab.collocations.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                      {t.reading.collocations}
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {selectedVocab.collocations.map((col, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSpeakWord(col)}
                          className="px-2.5 py-1 rounded-full text-xs font-bold bg-tint-blue text-accent border border-accent/25 hover:border-accent transition-colors cursor-pointer"
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {/* Sunny Memory Tip Highlight */}
              {(selectedVocab.memoryTipZH || selectedVocab.memoryTip) && (
                <div className="rounded-xl bg-tint-sun border-2 border-sun/35 p-3.5">
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                    <LightbulbIcon className="w-4 h-4 text-sun shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-foreground mr-1">
                        {t.reading.memoryTip}:
                      </span>
                      <span className="text-foreground font-medium">
                        {language === "zh"
                          ? selectedVocab.memoryTipZH || selectedVocab.memoryTip
                          : selectedVocab.memoryTip ||
                            selectedVocab.memoryTipZH}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Toggle */}
              <div className="flex items-center gap-2.5 pt-2 border-t-2 border-border/60">
                <button
                  type="button"
                  onClick={() => handleToggleShaky(selectedVocab)}
                  className={`btn-tactile flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                    selectedIsShaky
                      ? "bg-tint-mint text-mint border-mint"
                      : "bg-coral text-white border-coral"
                  }`}
                >
                  {selectedIsShaky ? (
                    <>
                      <CheckIcon className="w-4 h-4" />
                      {t.reading.unmarkShaky}
                    </>
                  ) : (
                    <>
                      <FlagIcon className="w-4 h-4" />
                      {t.reading.markAsShaky}
                    </>
                  )}
                </button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedVocab(null)}
                >
                  {t.reading.closePopover}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
