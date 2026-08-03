"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const LINE_ONE = "Understand any";
const LINE_TWO = "website in seconds";
const TAIL = ".."; // dois pontos digitados ao final; depois só o cursor pisca
const FULL = `${LINE_ONE}\n${LINE_TWO}${TAIL}`;
const TAIL_START = LINE_ONE.length + 1 + LINE_TWO.length;

const CHAR_DELAY = 32; // ms por caractere
const TAIL_DELAY = 130; // leve pausa nos dois pontos finais
const START_DELAY = 250; // espera o hero terminar o fade-in antes de digitar

/**
 * Headline da home com efeito typewriter e cursor de terminal piscando.
 * A frase é digitada letra por letra e, no fim, digita "..." — inspirado no
 * hero do Terminal Trove. Cursor fica sólido enquanto digita e pisca ao terminar.
 */
export function TypewriterHeading() {
  const [count, setCount] = useState(0);
  const [reduced, setReduced] = useState(false);

  // Acessibilidade: sem animação para quem prefere movimento reduzido.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setCount(FULL.length);
    }
  }, []);

  useEffect(() => {
    if (reduced || count >= FULL.length) return;
    const delay = count === 0 ? START_DELAY : count >= TAIL_START ? TAIL_DELAY : CHAR_DELAY;
    const timer = setTimeout(() => setCount((c) => c + 1), delay);
    return () => clearTimeout(timer);
  }, [count, reduced]);

  const done = count >= FULL.length;
  const lines = FULL.slice(0, count).split("\n");

  return (
    <h1 className="relative text-balance text-5xl font-semibold tracking-tight text-foreground sm:text-6xl">
      {/* Sizer invisível: reserva o espaço das duas linhas finais (incluindo a
          largura do cursor) para evitar layout shift e a quebra do cursor pra outra linha. */}
      <span aria-hidden className="invisible">
        {LINE_ONE}
        <br />
        {LINE_TWO}
        {TAIL}
        <span className="ml-1 inline-block w-[0.55ch]" />
      </span>

      {/* Texto digitado, sobreposto ao sizer. */}
      <span className="absolute inset-0">
        {lines.map((line, i) => (
          <span key={i}>
            {line}
            {i < lines.length - 1 ? <br /> : null}
          </span>
        ))}
        <motion.span
          aria-hidden
          className="ml-1 inline-block h-[0.8em] w-[0.55ch] translate-y-[0.02em] rounded-[1px] bg-foreground align-baseline"
          animate={done && !reduced ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
          transition={
            done && !reduced
              ? { duration: 1.05, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" }
              : undefined
          }
        />
      </span>
    </h1>
  );
}
