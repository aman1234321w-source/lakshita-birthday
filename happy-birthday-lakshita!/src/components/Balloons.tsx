import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Balloon } from '../types';

interface BalloonsProps {
  active: boolean;
}

const BALLOON_EMOJIS = ['💖', '🧁', '⭐', '🥳', '🧁', '🍒', '🍭', '🌸', '✨'];
const BALLOON_COLORS = [
  'bg-rose-300 shadow-rose-200 border-rose-400',
  'bg-amber-300 shadow-amber-200 border-amber-400',
  'bg-sky-300 shadow-sky-200 border-sky-400',
  'bg-purple-300 shadow-purple-200 border-purple-400',
  'bg-emerald-300 shadow-emerald-200 border-emerald-400',
  'bg-pink-300 shadow-pink-200 border-pink-400'
];

export default function Balloons({ active }: BalloonsProps) {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const balloonIdCounterRef = useRef<number>(0);

  // Synthesize a beautiful popping sound on-the-fly
  const playPopSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      
      // Pitch goes from high frequency down and up rapidly to mimic a plastic "pop"
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (e) {
      // AudioContext fails gracefully if browser restricts it
      console.warn('Audio synthesis pop failed', e);
    }
  };

  useEffect(() => {
    if (!active) {
      setBalloons([]);
      return;
    }

    // Spawn balloons continuously
    const spawnBalloon = () => {
      const id = ++balloonIdCounterRef.current;
      const x = 5 + Math.random() * 90; // random X position percentage
      const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
      const speed = 7 + Math.random() * 8; // float duration in seconds
      const size = 50 + Math.random() * 30; // balloon size
      const swayFreq = 1 + Math.random() * 2; // wiggles per cycle
      const swayAmp = 15 + Math.random() * 25; // wiggle horizontal pixels
      const emoji = BALLOON_EMOJIS[Math.floor(Math.random() * BALLOON_EMOJIS.length)];

      const newBalloon: Balloon = {
        id,
        x,
        color,
        speed,
        size,
        swayFreq,
        swayAmp,
        popped: false,
        emoji
      };

      setBalloons((prev) => [...prev, newBalloon]);

      // Automatically clean up balloon metadata once floated off screen
      setTimeout(() => {
        setBalloons((prev) => prev.filter((b) => b.id !== id));
      }, speed * 1000 + 1000);
    };

    // Initial load burst
    for (let i = 0; i < 8; i++) {
      setTimeout(spawnBalloon, i * 400);
    }

    // Persistent interval
    const interval = setInterval(spawnBalloon, 1200);

    return () => clearInterval(interval);
  }, [active]);

  const handlePop = (id: number) => {
    playPopSound();
    
    setBalloons((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          return { ...b, popped: true };
        }
        return b;
      })
    );

    // Filter out popped balloon shortly after play
    setTimeout(() => {
      setBalloons((prev) => prev.filter((b) => b.id !== id));
    }, 400);
  };

  return (
    <div id="balloons-stage" className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
      <AnimatePresence>
        {balloons.map((b) => {
          if (b.popped) {
            // Burst Particle effect
            return (
              <motion.div
                key={`pop-${b.id}`}
                initial={{ scale: 1, opacity: 1 }}
                animate={{ scale: 1.8, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ left: `${b.x}%`, bottom: '40vh' }} // Approx height
                className="absolute flex items-center justify-center pointer-events-none"
              >
                <span className="text-xl">✨🎉💥</span>
              </motion.div>
            );
          }

          return (
            <motion.div
              key={b.id}
              initial={{ y: '100vh', opacity: 0 }}
              animate={{
                y: '-120vh',
                opacity: [0, 1, 1, 0]
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: b.speed,
                ease: 'linear'
              }}
              style={{
                left: `${b.x}%`,
                width: b.size,
                height: b.size * 1.25,
                position: 'absolute'
              }}
              className="pointer-events-auto cursor-pointer group flex flex-col items-center"
            >
              <motion.div
                animate={{
                  x: [0, b.swayAmp, -b.swayAmp, 0],
                  rotate: [-3, 3, -3, 0]
                }}
                transition={{
                  repeat: Infinity,
                  duration: 4,
                  ease: 'easeInOut'
                }}
                onClick={() => handlePop(b.id)}
                className={`relative w-full h-full rounded-full border-2 shadow-lg flex flex-col items-center justify-center transition-transform hover:scale-110 active:scale-95 ${b.color}`}
              >
                {/* Light highlight reflection on balloon top-left */}
                <div className="absolute top-2 left-3 w-4 h-6 bg-white/40 rounded-full rotate-[-30deg]" />

                {/* Inner Cute Emoji */}
                <span className="text-lg select-none">{b.emoji}</span>

                {/* Knot tie at bottom */}
                <div className="absolute -bottom-1 w-3 h-2 rounded-t-sm bg-inherit border-b border-black/10" />

                {/* Balloon string */}
                <svg
                  className="absolute top-full left-1/2 -translate-x-1/2 overflow-visible"
                  width="10"
                  height="40"
                  viewBox="0 0 10 40"
                  fill="none"
                >
                  <path
                    d="M5 0 Q2 10 5 20 T5 40"
                    stroke="rgba(0,0,0,0.15)"
                    strokeWidth="1.5"
                    fill="none"
                  />
                </svg>
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
