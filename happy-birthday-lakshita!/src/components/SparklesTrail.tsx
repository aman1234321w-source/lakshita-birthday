import React, { useEffect, useState, useRef } from 'react';
import { Sparkle } from '../types';

export default function SparklesTrail() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const sparkleIdRef = useRef<number>(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Limit frequency of sparkle generation to keep rendering butter-smooth
      if (Math.random() > 0.25) return;

      const id = ++sparkleIdRef.current;
      const colors = ['#FFBFB7', '#FFD8BE', '#ECEEAF', '#A8E3C3', '#B1CBE3', '#E1BEE7'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      const newSparkle: Sparkle = {
        id,
        x: e.clientX,
        y: e.clientY,
        color: randomColor,
        size: 8 + Math.random() * 12,
        angle: Math.random() * Math.PI * 2,
        velocity: 1 + Math.random() * 2,
        decay: 0.02 + Math.random() * 0.02,
        alpha: 1
      };

      setSparkles((prev) => [...prev, newSparkle].slice(-30)); // Keep max 30 sparkles
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      if (Math.random() > 0.25) return;

      const touch = e.touches[0];
      const id = ++sparkleIdRef.current;
      const colors = ['#FFBFB7', '#FFD8BE', '#ECEEAF', '#A8E3C3', '#B1CBE3', '#E1BEE7'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      const newSparkle: Sparkle = {
        id,
        x: touch.clientX,
        y: touch.clientY,
        color: randomColor,
        size: 8 + Math.random() * 12,
        angle: Math.random() * Math.PI * 2,
        velocity: 1 + Math.random() * 2,
        decay: 0.02 + Math.random() * 0.02,
        alpha: 1
      };

      setSparkles((prev) => [...prev, newSparkle].slice(-30));
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  // Update loop for physics and fade outs
  useEffect(() => {
    if (sparkles.length === 0) return;

    const timer = setInterval(() => {
      setSparkles((prev) =>
        prev
          .map((s) => ({
            ...s,
            x: s.x + Math.cos(s.angle) * s.velocity,
            y: s.y + Math.sin(s.angle) * s.velocity + 0.5, // gentle gravity fall
            alpha: s.alpha - s.decay,
            size: Math.max(0, s.size - 0.2)
          }))
          .filter((s) => s.alpha > 0 && s.size > 0)
      );
    }, 16);

    return () => clearInterval(timer);
  }, [sparkles.length]);

  return (
    <div id="sparkle-trail-container" className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {sparkles.map((s) => (
        <svg
          key={s.id}
          style={{
            position: 'absolute',
            left: s.x - s.size / 2,
            top: s.y - s.size / 2,
            width: s.size,
            height: s.size,
            opacity: s.alpha,
            transform: 'rotate(' + (s.id * 12) + 'deg)',
            pointerEvents: 'none'
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          {/* Twinkling star path */}
          <path
            d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z"
            fill={s.color}
          />
        </svg>
      ))}
    </div>
  );
}
