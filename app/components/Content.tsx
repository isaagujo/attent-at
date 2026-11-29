"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import textData from "../../public/text.json";

interface EssayEntry {
  author: string | null;
  essay: string | null;
  date: string | null;
  essayKey: number | null;
}

interface ContentProps {
  essayKey: number | null;

  /**
   * Only set this true on the ONE instance that should morph
   * its name into Navbar's clicked name (mobile).
   *
   * Desktop must not get a layoutId.
   */
  enableMorph?: boolean;
}

// Stagger config for the line-by-line reveal.
const linesContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.5,
    },
  },
};

const lineVariants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

/**
 * Measures text using the actual font declaration from the
 * rendered text element.
 *
 * This is much more accurate than estimating character width.
 */
function getTextWidth(
  text: string,
  font: string
): number {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    return 0;
  }

  context.font = font;

  return context.measureText(text).width;
}

/**
 * Splits essay content into display lines.
 *
 * Rules:
 *
 * 1. If <br> exists, manually authored breaks are respected.
 *
 * 2. Desktop keeps the existing maxChars/maxWords behaviour.
 *
 * 3. Mobile uses the actual rendered font and
 *    CanvasRenderingContext2D.measureText().
 *
 * 4. Mobile greedily fills each line with as many complete
 *    words as physically fit inside the available width.
 *
 * 5. Words are never split.
 */
function splitContentIntoLines(
  content: string,
  {
    maxChars = 65,
    maxWords = 12,
    mobile = false,
    width = 0,
    font = "",
  }: {
    maxChars?: number;
    maxWords?: number;
    mobile?: boolean;
    width?: number;
    font?: string;
  } = {}
): string[] {
  /*
   * If the author has explicitly added <br>,
   * never automatically re-wrap the text.
   */
  if (content.includes("<br>")) {
    return content.split("<br>");
  }

  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return [];
  }

  /*
   * Desktop:
   *
   * Keep your original wrapping behaviour.
   */
  if (!mobile || width <= 0) {
    const lines: string[] = [];

    let currentWords: string[] = [];
    let currentLength = 0;

    for (const word of words) {
      const addedLength =
        currentWords.length === 0
          ? word.length
          : currentLength + 1 + word.length;

      const wouldExceedChars =
        addedLength > maxChars;

      const wouldExceedWords =
        currentWords.length + 1 > maxWords;

      if (
        currentWords.length > 0 &&
        (wouldExceedChars || wouldExceedWords)
      ) {
        lines.push(currentWords.join(" "));

        currentWords = [word];
        currentLength = word.length;
      } else {
        currentWords.push(word);
        currentLength = addedLength;
      }
    }

    if (currentWords.length > 0) {
      lines.push(currentWords.join(" "));
    }

    return lines;
  }

  /*
   * MOBILE
   *
   * Your content container has:
   *
   * px-6
   *
   * which means:
   *
   * 24px left
   * 24px right
   *
   * Therefore the usable text width is:
   *
   * container width - 48px
   */
  const horizontalPadding = 48;

  const availableWidth = Math.max(
    width - horizontalPadding,
    1
  );

  /*
   * If for some reason the font could not be obtained,
   * fall back to a sensible default.
   */
  const measuredFont =
    font ||
    '400 16px "Source Serif 4", serif';

  const lines: string[] = [];

  let currentWords: string[] = [];

  for (const word of words) {
    const candidate =
      currentWords.length === 0
        ? word
        : `${currentWords.join(" ")} ${word}`;

    const candidateWidth = getTextWidth(
      candidate,
      measuredFont
    );

    /*
     * The candidate fits.
     *
     * Keep adding words.
     */
    if (candidateWidth <= availableWidth) {
      currentWords.push(word);
      continue;
    }

    /*
     * Candidate does not fit.
     *
     * Finish the current line and start a new one.
     */
    if (currentWords.length > 0) {
      lines.push(currentWords.join(" "));
      currentWords = [word];
    } else {
      /*
       * This only happens when a single word is wider
       * than the entire available screen.
       *
       * We keep the word intact rather than splitting it.
       */
      currentWords = [word];
    }
  }

  if (currentWords.length > 0) {
    lines.push(currentWords.join(" "));
  }

  return lines;
}

export default function Content({
  essayKey,
  enableMorph,
}: ContentProps) {
  const scrollableContent =
    useRef<HTMLDivElement>(null);

  const scrollableContentContainer =
    useRef<HTMLDivElement>(null);

  /*
   * This ref is used to get the actual computed font
   * from the rendered <p>.
   */
  const measurementTextRef =
    useRef<HTMLParagraphElement>(null);

  const [width, setWidth] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [font, setFont] = useState("");

  /*
   * Find the essay synchronously.
   *
   * This is important for the Framer Motion layoutId
   * animation because the author name is available
   * on the first render.
   */
  const found: EssayEntry | undefined = textData.find(
    (item: EssayEntry) =>
      item.essayKey === essayKey
  );

  const essay = {
    author: found?.author ?? null,
    content: found?.essay ?? null,
    date: found?.date ?? null,
  };

  /*
   * Detect mobile breakpoint.
   *
   * Tailwind's `sm` breakpoint is 640px.
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(max-width: 639px)"
    );

    const updateMobileState = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateMobileState();

    mediaQuery.addEventListener(
      "change",
      updateMobileState
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        updateMobileState
      );
    };
  }, []);

  /*
   * Measure the actual container width.
   *
   * ResizeObserver handles:
   *
   * - phone rotation
   * - browser resizing
   * - viewport changes
   * - layout changes
   */
  useEffect(() => {
    const element =
      scrollableContentContainer.current;

    if (!element) return;

    const updateWidth = () => {
      setWidth(
        element.getBoundingClientRect().width
      );
    };

    updateWidth();

    const observer = new ResizeObserver(
      updateWidth
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  /*
   * Get the exact computed font used by the text.
   *
   * This picks up your:
   *
   * font-sourceSerif
   *
   * which ultimately comes from:
   *
   * Source_Serif_4(...)
   */
  useEffect(() => {
    const element =
      measurementTextRef.current;

    if (!element) return;

    const updateFont = () => {
      const computed =
        window.getComputedStyle(element);

      /*
       * Canvas needs the same properties that determine
       * the text's rendered width.
       */
      const fontString = [
        computed.fontStyle,
        computed.fontVariant,
        computed.fontWeight,
        computed.fontStretch,
        computed.fontSize,
        computed.fontFamily,
      ]
        .filter(Boolean)
        .join(" ");

      setFont(fontString);
    };

    updateFont();

    const observer = new ResizeObserver(
      updateFont
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  /*
   * Reset scroll position whenever the essay changes.
   */
  useEffect(() => {
    scrollableContent.current?.scrollTo({
      top: 0,
    });
  }, [essayKey]);

  /*
   * Calculate display lines.
   *
   * Mobile:
   *   actual pixel measurement using the real font.
   *
   * Desktop:
   *   original maxChars/maxWords behaviour.
   *
   * <br>:
   *   manual breaks always win.
   */
  const lines = essay.content
    ? splitContentIntoLines(essay.content, {
        mobile: isMobile,
        width,
        font,
      })
    : [];

  return (
    <section
      ref={scrollableContentContainer}
      className="w-full h-full flex flex-col items-center"
    >
      <motion.div
        ref={scrollableContent}
        initial="hidden"
        animate="visible"
        variants={linesContainerVariants}
        className="flex no-scrollbar flex-col justify-self-center px-6 py-2 sm:mb-4 sm:pb-12 font-sourceSerif text-foreground overflow-scroll"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 4%, black 83%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 3%, black 83%, transparent 100%)",
        }}
      >
        {lines.map(
          (line: string, i: number) => (
            <motion.p
              ref={
                i === 0
                  ? measurementTextRef
                  : undefined
              }
              className="text-base sm:text-xl/10"
              key={i}
              variants={lineVariants}
            >
              {line}
              <br />
            </motion.p>
          )
        )}
      </motion.div>

      <div className="flex flex-col pt-8">
        {enableMorph ? (
          <motion.h6
            className="text-base font-bold tracking-wide lg:text-1xl text-center font-sourceSerif text-foreground dark:text-text-foreground"
            layoutId={`name-${essayKey}`}
          >
            {essay.author || null}
          </motion.h6>
        ) : (
          <h6 className="text-xl tracking-wide font-bold md:text1xl lg:text-1xl text-center font-sourceSerif text-foreground dark:text-text-foreground">
            {essay.author || null}
          </h6>
        )}

        <p className="font-sourceSerif text-center text-xs font-light text-foreground dark:text-text-foreground">
          {essay.date || null}
        </p>
      </div>
    </section>
  );
}
