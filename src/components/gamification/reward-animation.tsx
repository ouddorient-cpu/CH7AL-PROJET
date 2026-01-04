'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Sparkles } from 'lucide-react';

interface RewardAnimationProps {
  show: boolean;
  points: number;
  message?: string;
  onComplete?: () => void;
}

export function RewardAnimation({
  show,
  points,
  message = 'Prix ajouté avec succès !',
  onComplete,
}: RewardAnimationProps) {
  const [confetti, setConfetti] = useState<Array<{ id: number; x: number; delay: number }>>([]);

  useEffect(() => {
    if (show) {
      // Générer des confettis
      const newConfetti = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.3,
      }));
      setConfetti(newConfetti);

      // Auto-fermeture après 3 secondes
      const timer = setTimeout(() => {
        onComplete?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={onComplete}
        >
          {/* Confetti */}
          {confetti.map((item) => (
            <motion.div
              key={item.id}
              initial={{ y: '-10%', x: `${item.x}%`, opacity: 1, scale: 1 }}
              animate={{
                y: '110vh',
                rotate: 360,
                opacity: 0,
                scale: 0,
              }}
              transition={{
                duration: 2,
                delay: item.delay,
                ease: 'easeIn',
              }}
              className="absolute top-0"
            >
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            </motion.div>
          ))}

          {/* Carte de récompense */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 20,
            }}
            className="bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-white p-8 rounded-2xl shadow-2xl max-w-sm mx-4 text-center"
          >
            {/* Icône animée */}
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                repeatDelay: 1,
              }}
              className="flex justify-center mb-4"
            >
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <Trophy className="w-12 h-12 text-yellow-300" />
              </div>
            </motion.div>

            {/* Message */}
            <h2 className="text-2xl font-bold mb-2">{message}</h2>

            {/* Points gagnés */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="inline-flex items-center gap-2 bg-white/20 px-6 py-3 rounded-full mb-4"
            >
              <Sparkles className="w-6 h-6 text-yellow-300" />
              <span className="text-3xl font-bold">+{points}</span>
              <span className="text-lg">points</span>
            </motion.div>

            {/* Message supplémentaire */}
            <p className="text-white/80 text-sm">
              Continue comme ça pour débloquer plus de badges ! 🎉
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Hook pour faciliter l'utilisation
export function useRewardAnimation() {
  const [showReward, setShowReward] = useState(false);
  const [rewardData, setRewardData] = useState({ points: 0, message: '' });

  const triggerReward = (points: number, message?: string) => {
    setRewardData({
      points,
      message: message || `Prix ajouté avec succès !`,
    });
    setShowReward(true);
  };

  const RewardComponent = () => (
    <RewardAnimation
      show={showReward}
      points={rewardData.points}
      message={rewardData.message}
      onComplete={() => setShowReward(false)}
    />
  );

  return { triggerReward, RewardComponent };
}
