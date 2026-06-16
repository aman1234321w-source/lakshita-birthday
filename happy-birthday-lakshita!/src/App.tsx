/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Gift, RotateCcw, Volume2, HelpCircle } from 'lucide-react';
import { Candle } from './types';

// Subcomponents
import ConfettiCanvas from './components/ConfettiCanvas';
import Balloons from './components/Balloons';
import SoundPlayer, { SoundPlayerRef } from './components/SoundPlayer';
import SparklesTrail from './components/SparklesTrail';
import BirthdayCard from './components/BirthdayCard';

// CONFIGURITY: You can easily swap the background music track here.
// Paste the file path or URL to your song "Happy Birthday to You Ji"!
const MUSIC_FILE_PATH = 'https://youtu.be/K2aJTT29ZdU?si=R8Tj0h-P61DOaMZE'; // "Happy Birthday to You Ji" song from Mimi Teddy

export default function App() {
  const soundPlayerRef = useRef<SoundPlayerRef>(null);
  const [candles, setCandles] = useState<Candle[]>([
    { id: 1, active: true, color: '#FFB7B2', height: 42, xOffset: -38 }, // pastel pink
    { id: 2, active: true, color: '#FFDAC1', height: 46, xOffset: -19 }, // pastel peach
    { id: 3, active: true, color: '#ECEEAF', height: 50, xOffset: 0 },   // pastel yellow
    { id: 4, active: true, color: '#B5EAD7', height: 46, xOffset: 19 },  // pastel mint
    { id: 5, active: true, color: '#C7CEEA', height: 42, xOffset: 38 },  // pastel lilac
  ]);

  const [hasBlown, setHasBlown] = useState(false);
  const [showMainPanel, setShowMainPanel] = useState(false);
  const [justBlownAnimation, setJustBlownAnimation] = useState(false);
  const [smokePuffs, setSmokePuffs] = useState<number[]>([]);

  // Calculate if all candles are extinguished
  const allBlownOut = candles.every((c) => !c.active);

  // Triggered when clicking the primary "Blow the candles" button
  const handleBlowAll = () => {
    if (hasBlown) return;

    // Trigger sweet blow out puff coordinates
    setSmokePuffs(candles.map((c) => c.id));
    setTimeout(() => setSmokePuffs([]), 1500);

    // Turn off all candle flames instantly with a transition
    setCandles((prev) => prev.map((c) => ({ ...c, active: false })));
    setHasBlown(true);
    setJustBlownAnimation(true);

    // Simultaneously start celebratory animations and play music on page transition
    setTimeout(() => {
      setShowMainPanel(true);
      setJustBlownAnimation(false);
      try {
        soundPlayerRef.current?.play();
      } catch (err) {
        console.warn('Music playback on transition failed:', err);
      }
    }, 850);
  };

  // Allows manual toggles of individual candles (relighting/extinguishing)
  const handleToggleCandle = (id: number) => {
    setCandles((prev) => {
      const nextCandles = prev.map((c) => {
        if (c.id === id) {
          const nextState = !c.active;
          // If being blown out individually, show smoke puff
          if (!nextState) {
            setSmokePuffs((prevPuffs) => [...prevPuffs, id]);
            setTimeout(() => {
              setSmokePuffs((prevPuffs) => prevPuffs.filter((p) => p !== id));
            }, 1200);
          }
          return { ...c, active: nextState };
        }
        return c;
      });

      return nextCandles;
    });
  };

  // Relight all candles so they can enjoy blowing them out again!
  const resetCandles = () => {
    setCandles((prev) => prev.map((c) => ({ ...c, active: true })));
    setHasBlown(false);
    setShowMainPanel(false);
    // Stop / pause background music on reset so they can blow again
    try {
      soundPlayerRef.current?.stop();
    } catch (e) {
      console.warn('Failed to stop music ref:', e);
    }
  };

  // Sync state if all candles are toggled off individually, trigger the blow sequence automatically
  useEffect(() => {
    if (allBlownOut && !hasBlown) {
      handleBlowAll();
    }
  }, [candles]);

  return (
    <div 
      style={{
        background: 'radial-gradient(circle at 0% 0%, #FFD1DC 0%, transparent 50%), radial-gradient(circle at 100% 100%, #C7CEEA 0%, transparent 50%), radial-gradient(circle at 100% 0%, #B5EAD7 0%, transparent 50%), radial-gradient(circle at 0% 100%, #FFDAC1 0%, transparent 50%), #F9F9F9'
      }}
      className="min-h-screen text-slate-800 relative overflow-x-hidden font-sans selection:bg-pink-100 flex flex-col justify-between"
    >
      {/* Background aesthetics: Dreamy colorful orbs and lines for Frosted Glass effect */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute w-72 h-96 bg-pink-300 rounded-full blur-[80px] top-10 left-20 opacity-30 animate-float" />
        <div className="absolute w-96 h-96 bg-blue-300 rounded-full blur-[100px] bottom-10 right-20 opacity-25 animate-float-delayed" />
        <div className="absolute w-80 h-80 bg-purple-300 rounded-full blur-[90px] top-1/4 right-1/4 opacity-20 animate-float" />
        <div className="absolute w-64 h-64 bg-amber-100 rounded-full blur-[70px] bottom-1/4 left-10 opacity-30 animate-float-delayed" />
        
        {/* Abstract decorative floating elements from the design template */}
        <div className="absolute top-16 left-12 w-16 h-20 bg-pink-400/25 rounded-full shadow-lg border-2 border-white/20 rotate-[-12deg] hidden sm:block" />
        <div className="absolute top-36 left-19 w-[1.5px] h-32 bg-white/30 hidden sm:block" />
        <div className="absolute top-48 right-24 w-20 h-24 bg-purple-400/20 rounded-full shadow-lg border-2 border-white/20 rotate-[8deg] hidden sm:block" />
        <div className="absolute top-72 right-34 w-[1.5px] h-40 bg-white/30 hidden sm:block" />
      </div>

      {/* Decorative Top Cute Bunting Garland */}
      <div className="w-full absolute top-0 left-0 z-10 flex justify-center overflow-hidden pointer-events-none opacity-85">
        <div className="flex space-x-2.5 sm:space-x-5 py-2">
          {['💖', '🌸', '✨', '🎂', '🥳', '🌸', '💖', '✨', '🎈', '🍭'].map((emoji, idx) => (
            <motion.div
              key={idx}
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1, type: 'spring' }}
              className="text-base sm:text-lg bg-white/40 border border-white/30 backdrop-blur-md px-2.5 py-1.5 rounded-b-2xl shadow-sm font-sans flex items-center justify-center animate-float-delayed"
              style={{ animationDelay: `${idx * 0.4}s` }}
            >
              {emoji}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Embedded Magic elements */}
      <SparklesTrail />
      <ConfettiCanvas active={hasBlown} />
      <Balloons active={hasBlown} />
      <SoundPlayer ref={soundPlayerRef} playTriggered={showMainPanel} audioUrl={MUSIC_FILE_PATH} />

      {/* Wrapper area */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-20 pb-8 flex flex-col justify-center items-center z-10 relative">
        <AnimatePresence mode="wait">
          {!showMainPanel ? (
            /* ================= FIRST SCREEN: INITIAL CAKE BLOW STATE ================= */
            <motion.div
              key="stage-blow"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.6 }}
              className="w-full max-w-xl mx-auto px-6 py-10 rounded-[40px] border border-white/40 bg-white/15 backdrop-blur-3xl shadow-[0_32px_64px_rgba(0,0,0,0.04)] flex flex-col items-center justify-center text-center py-6"
            >
              <div className="max-w-md mx-auto mb-6">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                >
                  <span className="bg-white/40 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-bold font-sans tracking-wider text-pink-600 border border-white/50 uppercase inline-flex items-center space-x-1.5 mb-3 shadow-sm">
                    <Sparkles className="h-3 w-3 animate-spin-slow text-pink-500" />
                    <span>A Sweet Wish Awaits</span>
                  </span>
                  <h1 className="font-bubbly text-4xl sm:text-5xl font-black text-slate-800 tracking-tight leading-tight">
                    Happy Birthday, <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 animate-text-shimmer bg-[length:200%_auto]">
                      Lakshita! 👑
                    </span>
                  </h1>
                  <p className="text-slate-600 text-sm mt-3 font-sans px-4 leading-relaxed">
                    Five beautifully glowing candles are waiting for you. Tap individual candles to blow them, or click the big cupcake below!
                  </p>
                </motion.div>
              </div>

              {/* THE VIBRANT BIRTHDAY CAKE CONTAINER */}
              <div id="cake-chamber" className="relative w-80 h-96 flex items-end justify-center mb-8 select-none">
                {/* Candle smoke puffs */}
                {candles.map((candle) => {
                  const isSmoking = smokePuffs.includes(candle.id);
                  return (
                    <AnimatePresence key={`smoke-${candle.id}`}>
                      {isSmoking && (
                        <motion.div
                          initial={{ opacity: 0.8, y: -candle.height - 24, scale: 0.5, x: candle.xOffset }}
                          animate={{ opacity: 0, y: -candle.height - 70, scale: 1.6, x: candle.xOffset + (Math.random() - 0.5) * 15 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 1.2, ease: 'easeOut' }}
                          className="absolute w-4 h-4 bg-slate-300/60 rounded-full blur-[2px] pointer-events-none z-40"
                        />
                      )}
                    </AnimatePresence>
                  );
                })}

                {/* Draw Candles on top tier */}
                {candles.map((candle, idx) => (
                  <div
                    key={candle.id}
                    onClick={() => handleToggleCandle(candle.id)}
                    style={{
                      left: `calc(50% + ${candle.xOffset}px)`,
                      bottom: '210px',
                    }}
                    className="absolute -translate-x-1/2 cursor-pointer flex flex-col items-center group z-30"
                    title="Click to blow or relight!"
                  >
                    {/* Glowing Candle Flame (flickers in CSS keyframes) */}
                    <AnimatePresence>
                      {candle.active && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className={`absolute bottom-full w-5 h-7 flex flex-col items-center origin-bottom mb-0.5 ${
                            idx % 3 === 0
                              ? 'animate-flicker'
                              : idx % 3 === 1
                              ? 'animate-flicker-slow'
                              : 'animate-flicker-fast'
                          }`}
                        >
                          {/* Inner white hot flame */}
                          <div className="absolute bottom-0 w-1.5 h-3 bg-white rounded-full z-30" />
                          {/* Middle yellow-gold heat */}
                          <div className="absolute bottom-0 w-3 h-5 bg-yellow-400 rounded-full z-20 opacity-90" />
                          {/* Outer orange flare */}
                          <div className="absolute bottom-0 w-4.5 h-6.5 bg-orange-500 rounded-full z-10 opacity-70 blur-[1px]" />
                          {/* Soft glowing crown cast */}
                          <div className="absolute bottom-0 w-8 h-8 rounded-full bg-amber-200/30 -translate-y-2.5 pointer-events-none blur-md" />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Dark Wick */}
                    <div className="w-0.5 h-2 bg-slate-800" />

                    {/* Cute striped candle stick body */}
                    <div
                      style={{
                        height: `${candle.height}px`,
                        backgroundColor: candle.color,
                      }}
                      className="w-3 rounded-b-full border-x border-slate-700/10 shadow-sm relative overflow-hidden flex flex-col justify-between items-center group-hover:brightness-105"
                    >
                      {/* Diagonal stripe stripes inside candle */}
                      <div className="absolute inset-0 opacity-25 bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,#fff_4px,#fff_8px)]" />
                    </div>
                  </div>
                ))}

                {/* THE 3D-STYLED TIERED CAKE VECTOR ACCENT */}
                <svg className="w-72 h-64 overflow-visible" viewBox="0 0 300 250" fill="none">
                  {/* Bottom shadow cast on table */}
                  <ellipse cx="150" cy="225" rx="140" ry="20" fill="rgba(240, 150, 150, 0.12)" />

                  {/* Ceramic white serving base plate */}
                  <ellipse cx="150" cy="216" rx="130" ry="15" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2.5" />
                  <path d="M20 216 V224 C20 230, 280 230, 280 224 V216 Z" fill="#ebf0f5" />
                  <ellipse cx="150" cy="224" rx="130" ry="12" fill="#e2e8f0" />

                  {/* ================= CAKE TIER 1 (BOTTOM PINK LAYER) ================= */}
                  {/* Cylinder fill */}
                  <path d="M40 156 V204 C40 218, 260 218, 260 204 V156 Z" fill="#FFB7B2" />
                  {/* Tier 3D ellipse top cap */}
                  <ellipse cx="150" cy="156" rx="110" ry="14" fill="#FFC9C6" />
                  {/* Cream decorative piping dots bottom */}
                  <g fill="white" opacity="0.9">
                    {[50, 75, 100, 125, 150, 175, 200, 225, 250].map((cx, i) => (
                      <circle key={i} cx={cx} cy={206 + (i%2 === 0 ? 1 : -1)} r="4.5" />
                    ))}
                  </g>
                  {/* Drip white frosting on pink cap */}
                  <path
                    d="M 40 156 Q 50 168 60 156 T 80 162 T 100 156 T 120 166 T 140 156 T 160 163 T 180 156 T 200 168 T 220 156 T 240 164 T 260 156 C 260 168, 40 168, 40 156 Z"
                    fill="white"
                    opacity="0.95"
                  />

                  {/* ================= CAKE TIER 2 (MIDDLE YELLOW LAYER) ================= */}
                  {/* Cylinder fill */}
                  <path d="M65 110 V150 C65 162, 235 162, 235 150 V110 Z" fill="#FFDAC1" />
                  {/* Tier 3D ellipse top cap */}
                  <ellipse cx="150" cy="110" rx="85" ry="11" fill="#FFEACE" />
                  {/* Pastel diagonal ribbons decorations */}
                  <path d="M 75 110 Q 110 135 130 154" stroke="#FFB7B2" strokeWidth="3" opacity="0.7" />
                  <path d="M 125 110 Q 155 135 175 154" stroke="#FFB7B2" strokeWidth="3" opacity="0.7" />
                  <path d="M 175 110 Q 200 132 215 153" stroke="#FFB7B2" strokeWidth="3" opacity="0.7" />
                  {/* Sprinkle stars */}
                  <g fill="#B5EAD7" opacity="0.85">
                    <circle cx="95" cy="132" r="3" />
                    <circle cx="165" cy="138" r="3" />
                    <circle cx="210" cy="128" r="3" />
                  </g>
                  <g fill="#C7CEEA" opacity="0.85">
                    <circle cx="115" cy="142" r="2.5" />
                    <circle cx="145" cy="128" r="2.5" />
                    <circle cx="185" cy="130" r="2.5" />
                  </g>

                  {/* ================= CAKE TIER 3 (TOP MINT GREEN LAYER) ================= */}
                  {/* Cylinder fill */}
                  <path d="M90 68 V104 C90 114, 210 114, 210 104 V68 Z" fill="#B5EAD7" />
                  {/* Tier 3D ellipse top cap */}
                  <ellipse cx="150" cy="68" rx="60" ry="8" fill="#CEF3E6" />
                  
                  {/* Whipped Cream loops and dollops */}
                  <g fill="white" opacity="0.95">
                    <ellipse cx="150" cy="68" rx="54" ry="6" fill="none" stroke="white" strokeWidth="5" />
                    <circle cx="96" cy="68" r="5" />
                    <circle cx="115" cy="72" r="5" />
                    <circle cx="135" cy="74" r="5.5" />
                    <circle cx="150" cy="74" r="6" />
                    <circle cx="165" cy="74" r="5.5" />
                    <circle cx="185" cy="72" r="5" />
                    <circle cx="204" cy="68" r="5" />
                  </g>

                  {/* Red Strawberry / Cherry sweet toppings */}
                  <g fill="#FF6B6B">
                    <circle cx="120" cy="64" r="4.5" />
                    <circle cx="150" cy="66" r="5" />
                    <circle cx="180" cy="64" r="4.5" />
                  </g>
                </svg>

                {/* Gentle flickering cake halo cast for ambiance */}
                {!allBlownOut && (
                  <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-amber-100/15 pointer-events-none blur-2xl animate-pulse" />
                )}
              </div>

              {/* PRIMARY INTERACTIVE TRIGGER BUTTON */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', delay: 0.4 }}
                className="relative"
              >
                {/* Visual tooltip helping user click */}
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-sans font-bold text-pink-500 bg-pink-50 px-2 py-0.5 rounded-md shadow-sm opacity-80 uppercase tracking-widest whitespace-nowrap animate-bounce">
                  Blow them! 👇
                </span>

                <button
                  onClick={handleBlowAll}
                  id="blow-button"
                  className="px-8 py-4.5 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 hover:from-pink-600 hover:via-rose-600 hover:to-amber-500 text-white font-bubbly font-bold text-lg rounded-2xl shadow-lg border-b-4 border-rose-700/20 active:border-b-0 active:translate-y-1 hover:scale-105 transition-all flex items-center space-x-2.5 z-40 relative cursor-pointer"
                >
                  <span>Blow the Candles! 🎂</span>
                </button>
              </motion.div>
            </motion.div>
          ) : (
            /* ================= SECOND SCREEN: THE CELEBRATION DISPENSARY ================= */
            <motion.div
              key="stage-celebration"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="w-full flex flex-col items-center justify-center space-y-4"
            >
              {/* Glorious Animated Header */}
              <div className="text-center space-y-2 max-w-lg mx-auto md:mb-2">
                <motion.div
                  initial={{ rotate: -5, scale: 0.8, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', duration: 1 }}
                  className="flex justify-center space-x-2"
                >
                  <span className="text-4xl animate-bounce">✨</span>
                  <h1 className="font-bubbly text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-pink-600 via-rose-500 to-amber-500 bg-[length:200%_auto] animate-text-shimmer leading-none pb-1">
                    Happy Birthday, Lakshita!
                  </h1>
                  <span className="text-4xl animate-bounce" style={{ animationDelay: '0.2s' }}>🎉</span>
                </motion.div>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-slate-500 text-sm font-sans mx-auto max-w-sm px-6"
                >
                  The candles are blown, of course! Feel free to play with the floating balloons or read your beautiful folding letter card below!
                </motion.p>
              </div>

              {/* INTERACTIVE CELEBRATION LETTERS AND GUESTBOOK CAPSULE */}
              <BirthdayCard />

              {/* FLOATING ACTION TOOLBAR AT BOTTOM */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex justify-center items-center space-x-4 pt-4"
              >
                {/* Reset button to let user relight candles and blow them again */}
                <button
                  onClick={resetCandles}
                  className="px-4.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors inline-flex items-center space-x-1.5 cursor-pointer shadow-sm"
                  title="Relight candles to blow again"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Relight Candles 🕯️</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="w-full text-center py-5 border-t border-slate-100 text-[10px] text-slate-400 font-sans tracking-wider z-10 relative">
        <span>MADE WITH INFINITE HEART FOR LAKSHITA ON HER SPECIAL DAY</span>
      </footer>
    </div>
  );
}
