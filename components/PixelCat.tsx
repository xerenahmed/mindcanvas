import React, { useMemo, useState, useEffect } from 'react';
import { motion, useAnimationControls } from 'framer-motion';

interface PixelCatProps {
  x: number;
  y: number;
  variant?: number;
  flipped?: boolean;
}

// Color palettes for different cat variants
const catColors = [
  { body: '#f59e0b', dark: '#d97706', light: '#fbbf24' }, // Orange tabby
  { body: '#374151', dark: '#1f2937', light: '#6b7280' }, // Black/gray cat
  { body: '#e5e7eb', dark: '#9ca3af', light: '#f9fafb' }, // White cat
];

const PixelCat: React.FC<PixelCatProps> = ({ x, y, variant = 0, flipped: initialFlipped = false }) => {
  const colors = catColors[variant % catColors.length];
  const px = 6; // pixel size
  const controls = useAnimationControls();

  // Current position and facing direction
  const [position, setPosition] = useState({ x, y });
  const [facing, setFacing] = useState(initialFlipped ? -1 : 1);
  const [isWalking, setIsWalking] = useState(false);

  // Memoize delays
  const animationDelay = useMemo(() => Math.random() * 0.5, []);
  const blinkOffset = useMemo(() => Math.random() * 3, []);
  const wanderInterval = useMemo(() => 3000 + Math.random() * 5000, []); // 3-8 seconds

  // Wandering behavior
  useEffect(() => {
    const wander = () => {
      // Random chance to move (70%) or stay idle (30%)
      if (Math.random() > 0.3) {
        const moveX = (Math.random() - 0.5) * 200; // Move up to 100px in any direction
        const moveY = (Math.random() - 0.5) * 150;
        const newX = position.x + moveX;
        const newY = position.y + moveY;

        // Update facing direction based on movement
        if (moveX !== 0) {
          setFacing(moveX > 0 ? 1 : -1);
        }

        setIsWalking(true);
        setPosition({ x: newX, y: newY });

        // Animate to new position
        controls.start({
          left: newX,
          top: newY,
          transition: { duration: 2, ease: 'easeInOut' }
        }).then(() => setIsWalking(false));
      }
    };

    const interval = setInterval(wander, wanderInterval);
    return () => clearInterval(interval);
  }, [position, controls, wanderInterval]);

  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: position.x,
        top: position.y,
      }}
      initial={{ opacity: 0, scale: 0, left: x, top: y }}
      animate={controls}
      transition={{ delay: animationDelay, type: 'spring', stiffness: 200 }}
      onAnimationComplete={() => controls.set({ opacity: 1, scale: 1 })}
    >
      <motion.div
        animate={{ scaleX: facing }}
        transition={{ duration: 0.15 }}
      >
      <div className={`pixel-cat ${isWalking ? 'walking' : ''}`} style={{ width: px * 12, height: px * 12 }}>
        {/* Cat body */}
        <div
          className="cat-body"
          style={{
            position: 'absolute',
            width: px,
            height: px,
            background: 'transparent',
            boxShadow: `
              /* Ears */
              ${px * 2}px ${px * 0}px 0 ${colors.body},
              ${px * 3}px ${px * 1}px 0 ${colors.body},
              ${px * 8}px ${px * 0}px 0 ${colors.body},
              ${px * 7}px ${px * 1}px 0 ${colors.body},

              /* Head */
              ${px * 3}px ${px * 2}px 0 ${colors.body},
              ${px * 4}px ${px * 2}px 0 ${colors.body},
              ${px * 5}px ${px * 2}px 0 ${colors.body},
              ${px * 6}px ${px * 2}px 0 ${colors.body},
              ${px * 7}px ${px * 2}px 0 ${colors.body},
              ${px * 2}px ${px * 3}px 0 ${colors.body},
              ${px * 3}px ${px * 3}px 0 ${colors.light},
              ${px * 4}px ${px * 3}px 0 ${colors.body},
              ${px * 5}px ${px * 3}px 0 ${colors.body},
              ${px * 6}px ${px * 3}px 0 ${colors.body},
              ${px * 7}px ${px * 3}px 0 ${colors.light},
              ${px * 8}px ${px * 3}px 0 ${colors.body},
              ${px * 2}px ${px * 4}px 0 ${colors.body},
              ${px * 3}px ${px * 4}px 0 ${colors.body},
              ${px * 4}px ${px * 4}px 0 ${colors.body},
              ${px * 5}px ${px * 4}px 0 #fca5a5,
              ${px * 6}px ${px * 4}px 0 ${colors.body},
              ${px * 7}px ${px * 4}px 0 ${colors.body},
              ${px * 8}px ${px * 4}px 0 ${colors.body},

              /* Body */
              ${px * 3}px ${px * 5}px 0 ${colors.body},
              ${px * 4}px ${px * 5}px 0 ${colors.body},
              ${px * 5}px ${px * 5}px 0 ${colors.body},
              ${px * 6}px ${px * 5}px 0 ${colors.body},
              ${px * 7}px ${px * 5}px 0 ${colors.body},
              ${px * 2}px ${px * 6}px 0 ${colors.body},
              ${px * 3}px ${px * 6}px 0 ${colors.body},
              ${px * 4}px ${px * 6}px 0 ${colors.light},
              ${px * 5}px ${px * 6}px 0 ${colors.light},
              ${px * 6}px ${px * 6}px 0 ${colors.light},
              ${px * 7}px ${px * 6}px 0 ${colors.body},
              ${px * 8}px ${px * 6}px 0 ${colors.body},
              ${px * 2}px ${px * 7}px 0 ${colors.body},
              ${px * 3}px ${px * 7}px 0 ${colors.body},
              ${px * 4}px ${px * 7}px 0 ${colors.light},
              ${px * 5}px ${px * 7}px 0 ${colors.light},
              ${px * 6}px ${px * 7}px 0 ${colors.light},
              ${px * 7}px ${px * 7}px 0 ${colors.body},
              ${px * 8}px ${px * 7}px 0 ${colors.body},

              /* Feet */
              ${px * 2}px ${px * 8}px 0 ${colors.dark},
              ${px * 3}px ${px * 8}px 0 ${colors.dark},
              ${px * 7}px ${px * 8}px 0 ${colors.dark},
              ${px * 8}px ${px * 8}px 0 ${colors.dark}
            `,
          }}
        />

        {/* Eyes */}
        <div
          className="cat-eyes"
          style={{
            position: 'absolute',
            width: px,
            height: px,
            background: 'transparent',
            boxShadow: `
              ${px * 4}px ${px * 3}px 0 #1f2937,
              ${px * 6}px ${px * 3}px 0 #1f2937
            `,
            animationDelay: `${blinkOffset}s`,
          }}
        />

        {/* Tail */}
        <div
          className="cat-tail"
          style={{
            position: 'absolute',
            width: px,
            height: px,
            background: 'transparent',
            transformOrigin: `${px * 9}px ${px * 7}px`,
            boxShadow: `
              ${px * 9}px ${px * 6}px 0 ${colors.body},
              ${px * 10}px ${px * 5}px 0 ${colors.body},
              ${px * 10}px ${px * 4}px 0 ${colors.body},
              ${px * 11}px ${px * 3}px 0 ${colors.body}
            `,
          }}
        />
      </div>
      </motion.div>
    </motion.div>
  );
};

export default PixelCat;
