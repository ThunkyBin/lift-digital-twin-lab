import { motion } from 'framer-motion';

interface AnimatedWireProps {
  /** Array of [x,y] points defining the wire path */
  points: [number, number][];
  /** Wire color */
  color?: string;
  /** Wire thickness */
  strokeWidth?: number;
  /** Whether current is flowing */
  isActive?: boolean;
  /** Flow direction: 1 = forward, -1 = reverse */
  direction?: 1 | -1;
  /** Number of animated dots */
  dotCount?: number;
  /** Animation duration in seconds */
  duration?: number;
}

const AnimatedWire = ({
  points,
  color = 'hsl(var(--primary))',
  strokeWidth = 1.5,
  isActive = false,
  direction = 1,
  dotCount = 3,
  duration = 2,
}: AnimatedWireProps) => {
  if (points.length < 2) return null;

  // Build SVG path
  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
    .join(' ');

  const pathId = `wire-${points.map(p => `${p[0]}-${p[1]}`).join('-')}`;

  return (
    <g>
      {/* Static wire */}
      <path d={pathD} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />

      {/* Animated flow dots */}
      {isActive && (
        <>
          <path id={pathId} d={pathD} fill="none" stroke="none" />
          {Array.from({ length: dotCount }).map((_, i) => {
            const offset = direction === 1 ? (i / dotCount) : (1 - i / dotCount);
            return (
              <motion.circle
                key={i}
                r={2.5}
                fill={color}
                opacity={0.9}
                initial={{ offsetDistance: `${offset * 100}%` }}
                animate={{ offsetDistance: direction === 1 ? ['0%', '100%'] : ['100%', '0%'] }}
                transition={{
                  duration,
                  repeat: Infinity,
                  ease: 'linear',
                  delay: (i / dotCount) * duration,
                }}
                style={{
                  offsetPath: `path("${pathD}")`,
                  offsetRotate: '0deg',
                }}
              />
            );
          })}
          {/* Small directional arrows at midpoints */}
          {points.length >= 2 && points.slice(0, -1).map((p, i) => {
            const next = points[i + 1];
            const mx = (p[0] + next[0]) / 2;
            const my = (p[1] + next[1]) / 2;
            const dx = next[0] - p[0];
            const dy = next[1] - p[1];
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len < 20) return null;
            const angle = Math.atan2(dy, dx) * (180 / Math.PI) + (direction === -1 ? 180 : 0);
            return (
              <motion.g
                key={`arrow-${i}`}
                transform={`translate(${mx}, ${my}) rotate(${angle})`}
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
              >
                <polygon points="0,-3 6,0 0,3" fill={color} opacity={0.7} />
              </motion.g>
            );
          })}
        </>
      )}
    </g>
  );
};

export default AnimatedWire;
