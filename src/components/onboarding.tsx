'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Scan, Users, Gift, ChevronRight, ChevronLeft } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

const slides = [
  {
    icon: Scan,
    title: "Scanner les produits",
    description: "Prenez en photo n'importe quel produit et notre IA identifie instantanément son nom et sa marque",
    color: "from-emerald-500 to-emerald-600",
    illustration: "📸",
  },
  {
    icon: Users,
    title: "Partager avec la communauté",
    description: "Aidez les habitants de Meknès à économiser en partageant les prix que vous trouvez dans les commerces",
    color: "from-blue-500 to-blue-600",
    illustration: "🤝",
  },
  {
    icon: Gift,
    title: "Gagner des récompenses",
    description: "Chaque prix partagé vous rapporte des points. Débloquez des badges et grimpez dans le classement",
    color: "from-amber-500 to-amber-600",
    illustration: "🏆",
  },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentSlide((prev) => {
      const next = prev + newDirection;
      if (next >= slides.length) {
        onComplete();
        return prev;
      }
      return Math.max(0, Math.min(next, slides.length - 1));
    });
  };

  const isLastSlide = currentSlide === slides.length - 1;
  const Icon = slides[currentSlide].icon;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Header avec bouton Skip */}
      <div className="flex justify-end p-4">
        <Button
          variant="ghost"
          onClick={onComplete}
          className="text-muted-foreground"
        >
          Passer
        </Button>
      </div>

      {/* Slides animés */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20 overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            onDragEnd={(e, { offset, velocity }) => {
              const swipe = swipePower(offset.x, velocity.x);

              if (swipe < -swipeConfidenceThreshold) {
                paginate(1);
              } else if (swipe > swipeConfidenceThreshold) {
                paginate(-1);
              }
            }}
            className="flex flex-col items-center text-center w-full"
          >
            {/* Illustration/Icon animé */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 20,
                delay: 0.1
              }}
              className={`w-32 h-32 rounded-full bg-gradient-to-br ${slides[currentSlide].color} flex items-center justify-center mb-8 shadow-2xl`}
            >
              <span className="text-6xl">{slides[currentSlide].illustration}</span>
            </motion.div>

            {/* Icon secondaire */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-4"
            >
              <Icon className="w-12 h-12 text-primary" />
            </motion.div>

            {/* Titre */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold mb-4 text-foreground font-headline"
            >
              {slides[currentSlide].title}
            </motion.h2>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg text-muted-foreground max-w-sm leading-relaxed"
            >
              {slides[currentSlide].description}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom section: Indicateurs + Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-6 space-y-4">
        {/* Indicateurs de progression */}
        <div className="flex justify-center gap-2 mb-4">
          {slides.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => {
                setDirection(index > currentSlide ? 1 : -1);
                setCurrentSlide(index);
              }}
              className={`h-2 rounded-full transition-all ${
                index === currentSlide
                  ? 'bg-primary w-8'
                  : 'bg-muted w-2'
              }`}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>

        {/* Boutons de navigation */}
        <div className="flex gap-3">
          {currentSlide > 0 && (
            <Button
              variant="outline"
              onClick={() => paginate(-1)}
              className="flex-1"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Précédent
            </Button>
          )}

          <Button
            onClick={() => isLastSlide ? onComplete() : paginate(1)}
            className="flex-1"
          >
            {isLastSlide ? 'Commencer' : 'Suivant'}
            {!isLastSlide && <ChevronRight className="w-5 h-5 ml-2" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
