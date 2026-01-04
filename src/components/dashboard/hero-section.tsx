'use client';

import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, MapPin, Camera } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';

export function HeroSection() {
  const { user } = useUser();
  const displayName = user?.displayName?.split(' ')[0] || "ami";

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-background rounded-2xl p-6 mb-6">
      {/* Formes décoratives en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent/10 rounded-full blur-3xl"
        />
      </div>

      {/* Contenu */}
      <div className="relative z-10">
        {/* Greeting avec animation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Bonjour, {displayName} !
            </h2>
          </div>
          <p className="text-muted-foreground">
            Prêt à découvrir les meilleurs prix de Meknès ?
          </p>
        </motion.div>

        {/* Actions rapides */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6"
        >
          {/* Action 1: Ajouter un prix */}
          <Link href="/add-product" className="block">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-primary text-primary-foreground rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold mb-1 group-hover:translate-x-1 transition-transform">
                    Ajouter un prix
                  </h3>
                  <p className="text-xs opacity-90">
                    Partage et gagne des points
                  </p>
                </div>
                <Camera className="w-8 h-8 opacity-80" />
              </div>
            </motion.div>
          </Link>

          {/* Action 2: Voir la carte */}
          <Link href="/map" className="block">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-card border-2 border-primary/20 rounded-xl p-4 hover:border-primary/40 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold mb-1 text-foreground group-hover:translate-x-1 transition-transform">
                    Explorer la carte
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Trouve près de toi
                  </p>
                </div>
                <MapPin className="w-8 h-8 text-primary" />
              </div>
            </motion.div>
          </Link>

          {/* Action 3: Tendances */}
          <Link href="/dashboard?tab=popular" className="block">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-card border-2 border-amber-500/20 rounded-xl p-4 hover:border-amber-500/40 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold mb-1 text-foreground group-hover:translate-x-1 transition-transform">
                    Bons plans
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Les plus populaires
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-amber-500" />
              </div>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
