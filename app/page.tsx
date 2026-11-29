"use client";

import Image from "next/image";
import Navbar from "./components/Navbar";
import Content from "./components/Content";
import { useState } from "react";
import { useSwipeable } from 'react-swipeable';
import { AnimatePresence, motion } from "framer-motion";
import DriftText from "./components/drift-text";
import GooeyLogoHover from "./components/GooeyLogoHover";

export default function Home() {
  const NUMBER_OF_ESSAYS = 4
  const [essayKey, setEssayKey] = useState<number>(0);
  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (essayKey == null || essayKey < NUMBER_OF_ESSAYS) {
        setEssayKey((currentEssayKey) =>
          currentEssayKey === null ? 0 : currentEssayKey + 1
        )
      }
    },
    onSwipedRight: () => {
      setEssayKey((currentEssayKey) =>
        currentEssayKey === 0 || currentEssayKey === 0
          ? 0
          : currentEssayKey - 1
      )
    },
    preventScrollOnSwipe: true,
  });

  const applyFilter = () => {

  }

  const goTofirstPage = () => setEssayKey(0)

  return (
    <div {...handlers} className="flex flex-col w-full h-screen justify-evenly">
      <div className="text-center h-[15vh] content-center text-foreground font-sourceSerif items-center justify-content-center">
        <div onClick={goTofirstPage} className="cursor-pointer">
          <p 
            className="text-xs font-bold">
              {essayKey === 0 ? "1-4" : "0" + essayKey as string}
          </p>
        </div>
        <a
          onClick={goTofirstPage} 
        >
          <DriftText 
            className="font-bold text-base sm:text-xl cursor-pointer" 
            text={"still not loving the police"}
            restIntensity={1} 
            hoverIntensity={0} 
            speed={1}
          />
        </a>
      </div>

      {/* MOBILE */}
      <main className="flex flex-col h-[70vh] items-center justify-evenly sm:hidden">
        <AnimatePresence>
            <motion.div
              key="mobile-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0}}
              transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
              className="flex flex-col items-center gap-8 h-full"
            >
          {essayKey === 0 && 
            // This motion.div (with its key) is what AnimatePresence
            // actually tracks — it's the thing it knows to keep mounted
            // until its exit animation finishes. A plain <div> here
            // (or one missing `key`) isn't tracked, so it used to vanish
            // instantly instead of waiting for the fade/scale.
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                exit={{ scale: 0.55, opacity: 0}}
                animate={{ opacity: 1, scale: 1}}
                transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
                className="justify-center h-full flex flex-col"
            >

                <GooeyLogoHover className="h-[30vh]"/>
                <Navbar setEssayKey={setEssayKey} enableMorph />
            </motion.div>
          }

            {essayKey !== 0 && (
                <Content essayKey={essayKey} enableMorph />
                
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* DESKTOP — no morph, navbar stays put; logo/content just crossfade. */}
      <main className="sm:flex w-full flex-col h-[70vh] items-center justify-evenly hidden">
        <AnimatePresence mode="wait">
          {essayKey !== 0 ? (
            <motion.div
              key="desktop-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full h-full"
            >
              <Content essayKey={essayKey}/>
            </motion.div>
          ) : (
            <motion.div
              key="desktop-logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full h-full flex flex-col items-center"
            >
              <GooeyLogoHover className="self-center flex-1" height={460} width={460}/>
              <Navbar setEssayKey={setEssayKey} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <div className="h-[15vh] w-full content-center lg:font-regular justify-items-center font-sourceSerif text-center text-foreground dark:text-text-foreground">
        <Image
          className="pb-2 sm:w-[24px] cursor-pointer m-auto"
          src="/amaltheaförlag.svg"
          alt="Logo"
          width={32}
          height={32}
          onClick={goTofirstPage}
        />
        <p className="text-sm font-bold m-[-4] text-foreground">amalthea förlag</p>
        <a href="/attentat1.pdf" download className="font-sourceSerif text-xs text-foreground underline underline-offset-4">
          ladda ner tryckfil
        </a>
      </div>
    </div>
  );
}
