'use client';

import { motion } from 'framer-motion';
import { Camera, MapPin, Users, Flame, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  icon: typeof Camera;
  progress: number;
  target: number;
  reward: number;
  color: string;
  completed: boolean;
}

const DAILY_CHALLENGES: Omit<Challenge, 'progress' | 'completed'>[] = [
  {
    id: 'add_prices',
    title: 'Ajoute 3 prix',
    description: 'Partage 3 prix aujourd\'hui',
    icon: Camera,
    target: 3,
    reward: 15,
    color: 'from-blue-500 to-blue-600',
  },
  {
    id: 'use_gps',
    title: 'Utilise la géolocalisation',
    description: 'Ajoute un prix avec ta position GPS',
    icon: MapPin,
    target: 1,
    reward: 10,
    color: 'from-green-500 to-green-600',
  },
  {
    id: 'help_community',
    title: 'Aide la communauté',
    description: 'Tes prix reçoivent 5 vues',
    icon: Users,
    target: 5,
    reward: 20,
    color: 'from-purple-500 to-purple-600',
  },
];

interface DailyChallengesProps {
  challenges?: Challenge[];
  streak?: number;
  className?: string;
}

export function DailyChallenges({
  challenges = DAILY_CHALLENGES.map(c => ({ ...c, progress: 0, completed: false })),
  streak = 0,
  className,
}: DailyChallengesProps) {
  const completedCount = challenges.filter(c => c.completed).length;
  const totalRewards = challenges.reduce((acc, c) => acc + (c.completed ? c.reward : 0), 0);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header avec streak */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Défis Quotidiens</h3>
          <p className="text-sm text-muted-foreground">
            {completedCount}/{challenges.length} complétés
          </p>
        </div>

        {streak > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-2 bg-gradient-to-br from-orange-500 to-red-500 text-white px-4 py-2 rounded-full shadow-lg"
          >
            <Flame className="w-5 h-5" />
            <div className="text-center">
              <p className="text-2xl font-bold leading-none">{streak}</p>
              <p className="text-xs leading-none">jours</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Total des récompenses */}
      {totalRewards > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-lg p-3"
        >
          <p className="text-sm text-center">
            <span className="font-bold text-amber-600">+{totalRewards} points</span> gagnés aujourd'hui ! 🎉
          </p>
        </motion.div>
      )}

      {/* Liste des défis */}
      <div className="space-y-3">
        {challenges.map((challenge, index) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            delay={index * 0.1}
          />
        ))}
      </div>
    </div>
  );
}

interface ChallengeCardProps {
  challenge: Challenge;
  delay?: number;
}

function ChallengeCard({ challenge, delay = 0 }: ChallengeCardProps) {
  const Icon = challenge.icon;
  const progressPercent = Math.min((challenge.progress / challenge.target) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
    >
      <Card
        className={cn(
          'p-4 relative overflow-hidden transition-all',
          challenge.completed
            ? 'bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30'
            : 'hover:shadow-md'
        )}
      >
        {/* Fond décoratif */}
        {challenge.completed && (
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent" />
        )}

        <div className="relative flex gap-4">
          {/* Icône */}
          <div
            className={cn(
              'flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center',
              challenge.completed
                ? 'bg-green-500 text-white'
                : `bg-gradient-to-br ${challenge.color} text-white`
            )}
          >
            {challenge.completed ? (
              <Check className="w-6 h-6" />
            ) : (
              <Icon className="w-6 h-6" />
            )}
          </div>

          {/* Contenu */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <h4 className="font-semibold text-sm leading-tight">
                  {challenge.title}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {challenge.description}
                </p>
              </div>

              <Badge
                variant={challenge.completed ? 'default' : 'secondary'}
                className={cn(
                  'flex-shrink-0',
                  challenge.completed && 'bg-green-500 hover:bg-green-600'
                )}
              >
                +{challenge.reward} pts
              </Badge>
            </div>

            {/* Barre de progression */}
            <div className="space-y-1">
              <Progress
                value={progressPercent}
                className={cn(
                  'h-2',
                  challenge.completed && 'bg-green-200'
                )}
              />
              <p className="text-xs text-muted-foreground">
                {challenge.progress}/{challenge.target}
                {challenge.completed && ' - Complété ! ✓'}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
