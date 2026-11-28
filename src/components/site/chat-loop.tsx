"use client";

/**
 * ui/conversation, brought to life: bubbles arrive one at a time with a typing
 * indicator, then the thread clears and replays while it is on screen.
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Conversation, ConversationBubble, ConversationContent } from "@/components/ui/conversation";
import { EASE_OUT } from "@/lib/ease";
import { useReducedMotionSafe } from "./motion";

// Every answer points at something actually shipped.
const THREAD = [
  { me: false, text: "Can you build a full e-commerce store?" },
  { me: true, text: "Yes. I shipped Kavengo end to end." },
  { me: false, text: "Filters, cart, checkout — all of it?" },
  { me: true, text: "Catalog, variants, wishlist and payments." },
  { me: false, text: "Is it live?" },
  { me: true, text: "kavengo.com — go poke around." },
];

const ROW = { duration: 0.32, ease: EASE_OUT };

function Typing({ me }: { me: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.12 } }}
      transition={ROW}
      className={`flex w-fit shrink-0 items-center gap-1 overflow-hidden rounded-2xl px-3.5 ${me ? "self-end bg-bubble-sent" : "bg-bubble-received"}`}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={`my-3 size-1.5 rounded-full ${me ? "bg-white" : "bg-bubble-received-foreground/60"}`}
          animate={{ y: [0, -3, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.13, ease: "easeInOut" }}
        />
      ))}
    </motion.div>
  );
}

export function ChatLoop({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotionSafe();
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (!inView || reduce) return;
    if (count >= THREAD.length) {
      const t = setTimeout(() => setCount(0), 3400);
      return () => clearTimeout(t);
    }
    const pause = setTimeout(() => setTyping(true), count === 0 ? 450 : 650);
    const send = setTimeout(() => {
      setTyping(false);
      setCount((c) => c + 1);
    }, 1500);
    return () => {
      clearTimeout(pause);
      clearTimeout(send);
    };
  }, [count, inView, reduce]);

  const shown = reduce ? THREAD : THREAD.slice(Math.max(0, count - 4), count);

  return (
    <div ref={ref} className={className}>
      <Conversation className="h-full justify-end">
        <AnimatePresence initial={false}>
          {shown.map((m) => (
            <motion.div
              key={m.text}
              // Rows grow in normal flow, so bubbles can never overlap mid-animation.
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={ROW}
              className={`flex shrink-0 overflow-hidden ${m.me ? "justify-end" : "justify-start"}`}
            >
              <ConversationBubble align={m.me ? "end" : "start"} variant={m.me ? "default" : "muted"}>
                <ConversationContent>{m.text}</ConversationContent>
              </ConversationBubble>
            </motion.div>
          ))}
          {typing && count < THREAD.length && <Typing key="typing" me={THREAD[count].me} />}
        </AnimatePresence>
      </Conversation>
    </div>
  );
}
