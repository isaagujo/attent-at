"use client";

import { type Dispatch, type SetStateAction } from 'react'
import { motion } from "framer-motion";
import DriftText from './drift-text';

type NavItem = {
  number: string
  label: string
  essayKey: number
}

const navItems: NavItem[] = [
  { number: '01', label: 'Jenny Nguyễn', essayKey: 1 },
  { number: '02', label: 'Elina Pahnke', essayKey: 2},
  { number: '03', label: 'Paula Mulinari', essayKey: 3 },
  { number: '04', label: 'Felicia Mulinari', essayKey: 4 },
]

type NavbarProps = {
  setEssayKey: Dispatch<SetStateAction<number>>;
  enableMorph?: boolean;
};

export default function Navbar({ setEssayKey, enableMorph }: NavbarProps) {
  return (
    <nav className="w-full flex font-sourceSerif flex-col sm:flex-row">
      {navItems.map((item) => (
        <a
          key={item.number}
          onClick={() => setEssayKey(item.essayKey)}
          className="text-base sm:text-xl flex flex-col font-bold items-center justify-center text-neutral-950 sm:text-neutral-950 sm:flex-1 text-center group py-1 sm:py-0 cursor-pointer hover:text-neutral-600 transition-colors duration-800"
        >
          <span className="text-xs">{item.number}</span>
            {enableMorph ? (
              <motion.span layoutId={`name-${item.essayKey}`} className="inline-block">
                <DriftText className="h-full w-full justify-center py-2" text={item.label} restIntensity={1.4} hoverIntensity={0} speed={0.2} />
              </motion.span>
            ) : (
              <DriftText className="h-full w-full justify-center py-2" text={item.label} restIntensity={2} hoverIntensity={0} speed={1} />
            )}
        </a>
      ))}
    </nav>
  )
}
