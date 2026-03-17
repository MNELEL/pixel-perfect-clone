import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/button';
import { Gamepad2, Settings } from 'lucide-react';

export default function Index() {
  const t = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm space-y-8 text-center"
      >
        {/* Logo / Title */}
        <div className="space-y-3">
          <motion.div
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
            className="text-7xl"
          >
            🧠
          </motion.div>
          <h1 className="text-5xl font-black font-frank text-game-gradient">
            {t('game.title')}
          </h1>
          <p className="text-lg text-muted-foreground">
            {t('game.subtitle')}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button
            onClick={() => navigate('/play')}
            className="w-full game-gradient-gold font-bold text-xl h-16 gap-3 animate-pulse-glow"
          >
            <Gamepad2 className="h-6 w-6" />
            {t('game.lobby.joinButton')}
          </Button>

          <Button
            onClick={() => navigate('/admin')}
            variant="outline"
            className="w-full h-12 gap-2 border-border"
          >
            <Settings className="h-5 w-5" />
            {t('admin.createGame')}
          </Button>
        </div>

        {/* Decorative elements */}
        <div className="flex justify-center gap-2 text-3xl">
          <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0 }}>⚡</motion.span>
          <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}>🎯</motion.span>
          <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0.6 }}>🏆</motion.span>
          <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0.9 }}>💡</motion.span>
        </div>
      </motion.div>
    </div>
  );
}
