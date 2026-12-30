import { AnimatePresence, motion } from 'motion/react';
import type { BubbleSide } from '../../types/raven.types';

interface RavenSpeechBubbleProps {
  text: string | null;
  side: BubbleSide;
}

const ALIGN: Record<BubbleSide, string> = {
  left: 'right-[-22px] max-w-[260px]',
  center: 'left-1/2 -translate-x-1/2 max-w-[260px]',
  right: 'left-[-22px] max-w-[260px]',
  'beside-left': 'right-[46px] max-w-[220px] translate-y-12',
  'beside-right': 'left-[46px] max-w-[220px] translate-y-12',
};
const TAIL: Record<BubbleSide, string> = {
  left: 'right-4',
  center: 'left-1/2 -ml-1.5',
  right: 'left-4',
  'beside-left': 'hidden',
  'beside-right': 'hidden',
};

export function RavenSpeechBubble({ text, side }: RavenSpeechBubbleProps) {
  return (
    <div className={`pointer-events-none absolute bottom-0 w-max ${ALIGN[side]}`}>
      <AnimatePresence>
        {text && (
          <motion.p
            key={text}
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 30 }}
            className="pixel-frame relative font-pixel text-[20px] leading-[1.1]"
          >
            {text}
            <span className={`pixel-tail absolute top-full ${TAIL[side]}`} aria-hidden />
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
