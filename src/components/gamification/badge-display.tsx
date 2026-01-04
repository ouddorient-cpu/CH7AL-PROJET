'use client';

import { motion } from 'framer-motion';
import { Trophy, Star, Crown, Zap, Award, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

export type BadgeType = 'novice' | 'actif' | 'expert' | 'legende' | 'premier_prix' | 'contributeur';

interface BadgeConfig {
  icon: typeof Trophy;
  color: string;
  gradient: string;
  label: string;
  description: string;
  minPoints: number;
}

const BADGES: Record<BadgeType, BadgeConfig> = {
  novice: {
    icon: Star,
    color: 'text-slate-500',
    gradient: 'from-slate-400 to-slate-600',
    label: 'Novice',
    description: 'Bienvenue dans Ch7al !',
    minPoints: 0,
  },
  actif: {
    icon: Zap,
    color: 'text-blue-500',
    gradient: 'from-blue-400 to-blue-600',
    label: 'Contributeur Actif',
    description: '50+ points gagnés',
    minPoints: 50,
  },
  expert: {
    icon: Award,
    color: 'text-amber-500',
    gradient: 'from-amber-400 to-amber-600',
    label: 'Expert',
    description: '200+ points gagnés',
    minPoints: 200,
  },
  legende: {
    icon: Crown,
    color: 'text-purple-500',
    gradient: 'from-purple-400 to-purple-600',
    label: 'Légende',
    description: '500+ points gagnés',
    minPoints: 500,
  },
  premier_prix: {
    icon: Target,
    color: 'text-green-500',
    gradient: 'from-green-400 to-green-600',
    label: 'Premier Prix',
    description: 'Premier prix partagé',
    minPoints: 0,
  },
  contributeur: {
    icon: Trophy,
    color: 'text-orange-500',
    gradient: 'from-orange-400 to-orange-600',
    label: 'Top Contributeur',
    description: 'Dans le top 10',
    minPoints: 0,
  },
};

interface BadgeDisplayProps {
  type: BadgeType;
  earned?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export function BadgeDisplay({
  type,
  earned = false,
  size = 'md',
  showLabel = true,
  animated = true,
  className,
}: BadgeDisplayProps) {
  const badge = BADGES[type];
  const Icon = badge.icon;

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <motion.div
        initial={animated ? { scale: 0, rotate: -180 } : false}
        animate={animated ? { scale: 1, rotate: 0 } : false}
        whileHover={earned ? { scale: 1.1, rotate: 5 } : {}}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 20,
        }}
        className={cn(
          'relative rounded-full flex items-center justify-center',
          sizeClasses[size],
          earned
            ? `bg-gradient-to-br ${badge.gradient} shadow-lg`
            : 'bg-muted border-2 border-dashed border-muted-foreground/20'
        )}
      >
        {earned && animated && (
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={cn(
              'absolute inset-0 rounded-full bg-gradient-to-br',
              badge.gradient
            )}
          />
        )}

        <Icon
          className={cn(
            iconSizes[size],
            earned ? 'text-white' : 'text-muted-foreground/40'
          )}
        />
      </motion.div>

      {showLabel && (
        <div className="text-center">
          <p
            className={cn(
              'font-semibold text-sm',
              earned ? badge.color : 'text-muted-foreground/60'
            )}
          >
            {badge.label}
          </p>
          {size !== 'sm' && (
            <p className="text-xs text-muted-foreground">
              {badge.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface BadgeGridProps {
  userPoints: number;
  earnedBadges?: BadgeType[];
  className?: string;
}

export function BadgeGrid({ userPoints, earnedBadges = [], className }: BadgeGridProps) {
  const getBadgeStatus = (type: BadgeType): boolean => {
    if (earnedBadges.includes(type)) return true;
    const badge = BADGES[type];
    return userPoints >= badge.minPoints;
  };

  return (
    <div className={cn('grid grid-cols-3 gap-4', className)}>
      {(Object.keys(BADGES) as BadgeType[]).map((type) => (
        <BadgeDisplay
          key={type}
          type={type}
          earned={getBadgeStatus(type)}
          size="md"
          showLabel={true}
          animated={true}
        />
      ))}
    </div>
  );
}

export function getCurrentBadge(points: number): BadgeType {
  if (points >= 500) return 'legende';
  if (points >= 200) return 'expert';
  if (points >= 50) return 'actif';
  return 'novice';
}
