import React, { useEffect, useRef } from 'react';

interface ConfettiParticle {
  x: number;
  y: number;
  size: number;
  color: string;
  shape: 'circle' | 'square' | 'triangle' | 'heart';
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

interface ConfettiProps {
  active: boolean;
}

const PASTEL_COLORS = [
  '#FFB7B2', // pastel pink
  '#FFDAC1', // pastel yellow
  '#E2F0CB', // pastel lime
  '#B5EAD7', // pastel mint/blue
  '#C7CEEA', // pastel lavender/purple
  '#FFC6FF', // cute pink magenta
  '#BDB2FF', // soft indigo
  '#9BF6FF', // ice blue
  '#FDFFB6'  // bright warm yellow
];

const SHAPES: ('circle' | 'square' | 'triangle' | 'heart')[] = ['circle', 'square', 'triangle', 'heart'];

export default function ConfettiCanvas({ active }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle Resize perfectly using ResizeObserver on window or parent container
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Spawn a burst of particles
    const spawnBurst = (count: number) => {
      const list: ConfettiParticle[] = [];
      for (let i = 0; i < count; i++) {
        // Explode from bottom-center, left-edge, and right-edge for high energy
        const source = Math.random();
        let startX = canvas.width / 2;
        let startY = canvas.height * 0.85;
        let baseAngle = -Math.PI / 2; // Straight up

        if (source < 0.3) {
          startX = canvas.width * 0.15;
          startY = canvas.height * 0.75;
          baseAngle = -Math.PI / 4; // Up and right
        } else if (source < 0.6) {
          startX = canvas.width * 0.85;
          startY = canvas.height * 0.75;
          baseAngle = -3 * Math.PI / 4; // Up and left
        }

        const angle = baseAngle + (Math.random() - 0.5) * 0.9;
        const speed = 8 + Math.random() * 12;

        list.push({
          x: startX,
          y: startY,
          size: 6 + Math.random() * 8,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
          speedX: Math.cos(angle) * speed,
          speedY: Math.sin(angle) * speed,
          rotation: Math.random() * 360,
          rotationSpeed: -4 + Math.random() * 8,
          opacity: 1
        });
      }
      particlesRef.current = [...particlesRef.current, ...list];
    };

    // Continuous soft emission
    const spawnDrift = () => {
      if (particlesRef.current.length > 250) return;
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: -20,
        size: 5 + Math.random() * 6,
        color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
        shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
        speedX: -1.5 + Math.random() * 3,
        speedY: 2 + Math.random() * 3,
        rotation: Math.random() * 360,
        rotationSpeed: -2 + Math.random() * 4,
        opacity: 0.8 + Math.random() * 0.2
      });
    };

    if (active) {
      spawnBurst(180);
    }

    const drawHeart = (c: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      c.beginPath();
      const topCurveHeight = size * 0.3;
      c.moveTo(x, y + topCurveHeight);
      // top left curve
      c.bezierCurveTo(
        x - size / 2, y - topCurveHeight,
        x - size, y + topCurveHeight,
        x, y + size
      );
      // top right curve
      c.bezierCurveTo(
        x + size, y + topCurveHeight,
        x + size / 2, y - topCurveHeight,
        x, y + topCurveHeight
      );
      c.closePath();
      c.fill();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Draw particle
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'square') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.shape === 'triangle') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'heart') {
          drawHeart(ctx, 0, -p.size / 2, p.size);
        }

        ctx.restore();

        // Update physics
        p.x += p.speedX;
        p.y += p.speedY;
        p.speedY += 0.22; // Gravity
        p.speedX *= 0.985; // Air drag
        p.rotation += p.rotationSpeed;

        // Fade out as it falls far down or ages
        if (p.y > canvas.height * 0.8) {
          p.opacity -= 0.015;
        }

        // Clip or remove out-of-bounds particles
        if (p.y > canvas.height + 20 || p.opacity <= 0 || p.x < -20 || p.x > canvas.width + 20) {
          particles.splice(i, 1);
        }
      }

      // If active, occasionally spawn drifting falling flakes
      if (active && Math.random() < 0.1) {
        spawnDrift();
      }

      requestRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [active]);

  return (
    <canvas
      id="confetti-canvas"
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-30"
    />
  );
}
