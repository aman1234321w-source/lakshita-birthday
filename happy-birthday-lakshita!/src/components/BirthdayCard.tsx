import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles, RefreshCw, BookOpen, Star } from 'lucide-react';

const PREBUILT_WISHES = [
  "Wishing you a day filled with delicious cupcakes, warm cups of coffee, and lots of cozy laughter! 🧁☕",
  "To my favorite person! May you receive all the happiness, growth, and warm hugs you deserve this year. 💖✨",
  "Happy Birthday, Lakshita! May you continue to shine bright, smile wide, and inspire everyone around you! 🌟🎂",
  "May your year be as bright as your smile and as beautiful as your kind heart. Happy Birthday! 🌸🎉",
  "To endless laughing fits, late-night talks, and unconditional support. You are a treasure! 💫🦄",
  "Sending you oceans of love, giggles, and sweet wishes on your special day. Happy Birthday, Lakshita! 🌊💖"
];

export default function BirthdayCard() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentPrebuiltWish, setCurrentPrebuiltWish] = useState(PREBUILT_WISHES[0]);

  const handleSpinWish = () => {
    let nextWish = currentPrebuiltWish;
    while (nextWish === currentPrebuiltWish) {
      nextWish = PREBUILT_WISHES[Math.floor(Math.random() * PREBUILT_WISHES.length)];
    }
    setCurrentPrebuiltWish(nextWish);
  };

  return (
    <div id="celebration-envelope-area" className="w-full max-w-2xl mx-auto px-4 py-8 z-40 relative">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          /* Locked Envelope Stage */
          <motion.div
            key="envelope-closed"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="bg-white/20 backdrop-blur-2xl rounded-[40px] p-8 md:p-12 border border-white/40 shadow-[0_32px_64px_rgba(0,0,0,0.05)] text-center relative overflow-hidden flex flex-col items-center"
          >
            <div className="absolute top-[-40px] left-[-40px] w-24 h-24 bg-pink-100/30 rounded-full blur-xl pointer-events-none" />
            <div className="absolute bottom-[-40px] right-[-40px] w-32 h-32 bg-amber-100/30 rounded-full blur-xl pointer-events-none" />

            {/* Glowing heartbeat heart icon */}
            <motion.div
              animate={{ scale: [1, 1.12, 1] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              className="bg-white/40 border border-white/50 backdrop-blur-sm p-4 rounded-full text-pink-500 shadow-md mb-4 flex items-center justify-center cursor-pointer hover:bg-white/50"
              onClick={() => setIsOpen(true)}
            >
              <Heart className="h-10 w-10 fill-current" />
            </motion.div>

            <h3 className="font-bubbly text-2xl text-pink-700 font-bold mb-1">
              A Special Stamp for Lakshita ✉️
            </h3>
            <p className="text-slate-600 font-sans text-sm mb-6 max-w-sm">
              Your candles are blown! Tap inside to open a special foldable birthday letter customized for you!
            </p>

            <button
              onClick={() => setIsOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bubbly font-semibold rounded-2xl shadow-md hover:shadow-pink-100/30 hover:scale-105 active:scale-95 transition-all text-sm flex items-center space-x-2 cursor-pointer border border-white/10"
            >
              <BookOpen className="h-4 w-4" />
              <span>Unveil Birthday Letter ✨</span>
            </button>
          </motion.div>
        ) : (
          /* Opened Card Stage */
          <motion.div
            key="envelope-opened"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white/20 backdrop-blur-3xl rounded-[40px] shadow-[0_32px_64px_rgba(0,0,0,0.05)] border border-white/40 overflow-hidden flex flex-col min-h-[400px]"
          >
            {/* Header Area */}
            <div className="bg-white/25 backdrop-blur-md p-6 text-center border-b border-white/30 relative">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 left-4 text-xs bg-slate-800/10 hover:bg-slate-800/20 text-slate-800 px-3 py-1.5 rounded-full transition-colors cursor-pointer font-sans font-medium"
              >
                ← Back
              </button>
              <div className="flex justify-center space-x-1.5 mb-2 mt-2">
                <Sparkles className="h-5 w-5 text-pink-500 animate-pulse" />
                <h2 className="font-bubbly text-2xl font-bold tracking-wide text-slate-800">Lakshita's Capsule 🌸</h2>
                <Sparkles className="h-5 w-5 text-pink-500 animate-pulse" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>

            {/* Content area: direct letter showing */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[410px] no-scrollbar">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="text-center">
                  <span className="text-4xl">👑</span>
                  <h4 className="font-cursive text-3xl text-pink-600 mt-2 font-bold">Dear Lakshita,</h4>
                </div>

                <p className="font-cursive text-2xl text-slate-700 leading-relaxed text-center max-w-lg mx-auto">
                  "Today is the perfect day to remind you of how incredibly wonderful you are! Your kindness glows, your laugh heals, and your presence makes this world such a warm, comfortable place to live."
                </p>
                <p className="font-cursive text-2xl text-slate-700 leading-relaxed text-center max-w-lg mx-auto">
                  "May this year bring you closer to all your beautiful dreams, fill your soul with peace, and treat you with the same endless tenderness that you share with everyone else around you."
                </p>

                <div className="pt-4 border-t border-white/30 text-center max-w-xs mx-auto">
                  <span className="text-xs text-pink-500 font-sans tracking-widest font-semibold block uppercase">
                    With infinite admiration,
                  </span>
                  <span className="font-cursive text-2xl text-slate-800 font-bold block mt-1">your tubelight friend 😂</span>
                </div>

                {/* Fun Wish Spinner inside the Letter view to delight the user */}
                <div className="mt-8 bg-white/20 rounded-2xl p-4 border border-white/30 text-center shadow-inner">
                  <div className="flex items-center justify-center space-x-1.5 mb-2">
                    <Star className="h-4 w-4 text-amber-500 fill-current animate-pulse" />
                    <span className="text-xs font-bold text-pink-600 uppercase tracking-wider font-sans">Cute Wish Wheel</span>
                  </div>
                  <p className="text-sm font-sans italic text-slate-700 min-h-[48px] flex items-center justify-center px-4 leading-relaxed">
                    "{currentPrebuiltWish}"
                  </p>
                  <button
                    onClick={handleSpinWish}
                    className="mt-2.5 inline-flex items-center space-x-1 px-3.5 py-1.5 bg-white/60 text-pink-600 border border-white/60 text-xs font-semibold rounded-full hover:bg-white/80 transition-colors cursor-pointer backdrop-blur-sm"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Spin Another Wish</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
