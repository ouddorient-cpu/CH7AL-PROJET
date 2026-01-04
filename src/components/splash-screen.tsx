'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Scan, Users, Gift } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer1 = setTimeout(() => setStep(1), 600);
    const timer2 = setTimeout(() => setStep(2), 1200);
    const timer3 = setTimeout(() => setStep(3), 1800);
    const timer4 = setTimeout(() => onComplete(), 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-primary via-primary/90 to-primary/80">
      {/* Logo animé */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 20,
          duration: 0.8
        }}
        className="mb-8"
      >
        <div className="relative">
          <motion.div
            animate={{
              boxShadow: [
                "0 0 0 0 rgba(255, 255, 255, 0.7)",
                "0 0 0 20px rgba(255, 255, 255, 0)",
              ]
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              repeatDelay: 0.5
            }}
            className="absolute inset-0 rounded-full"
          />
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl">
            <span className="text-4xl font-bold text-primary">Ch7al</span>
          </div>
        </div>
      </motion.div>

      {/* Nom de l'app */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="text-5xl font-bold text-white mb-4 font-headline tracking-tight"
      >
        Ch7al
      </motion.h1>

      {/* Slogan avec animations */}
      <div className="flex items-center gap-3 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{
            opacity: step >= 1 ? 1 : 0,
            x: step >= 1 ? 0 : -20
          }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2"
        >
          <Scan className="w-5 h-5 text-white" />
          <span className="text-white font-medium">Scanner</span>
        </motion.div>

        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: step >= 1 ? 1 : 0 }}
          className="text-white/70"
        >
          •
        </motion.span>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{
            opacity: step >= 2 ? 1 : 0,
            x: step >= 2 ? 0 : -20
          }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2"
        >
          <Users className="w-5 h-5 text-white" />
          <span className="text-white font-medium">Partager</span>
        </motion.div>

        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: step >= 2 ? 1 : 0 }}
          className="text-white/70"
        >
          •
        </motion.span>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{
            opacity: step >= 3 ? 1 : 0,
            x: step >= 3 ? 0 : -20
          }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2"
        >
          <Gift className="w-5 h-5 text-white" />
          <span className="text-white font-medium">Récompenser</span>
        </motion.div>
      </div>

      {/* Barre de progression */}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: "200px" }}
        transition={{ duration: 2.5, ease: "easeInOut" }}
        className="h-1 bg-white/30 rounded-full overflow-hidden"
      >
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{
            duration: 2.5,
            ease: "easeInOut",
            repeat: 0
          }}
          className="h-full w-full bg-white rounded-full"
        />
      </motion.div>

      {/* Tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="text-white/80 text-sm mt-8 text-center px-4"
      >
        Les meilleurs prix de Meknès, partagés par vous
      </motion.p>
    </div>
  );
}
