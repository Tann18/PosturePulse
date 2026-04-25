import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Target, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { Progress } from './ui/progress';

interface CalibrationOverlayProps {
  onStart: () => void;
  isCalibrating: boolean;
  progress: number;
}

export const CalibrationOverlay: React.FC<CalibrationOverlayProps> = ({ onStart, isCalibrating, progress }) => {
  const [countdown, setCountdown] = useState<number | null>(null);

  const startCountdown = () => {
    setCountdown(3);
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      onStart();
      setCountdown(null);
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onStart]);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-sm p-8 text-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full border border-slate-100"
      >
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Target className="w-8 h-8 text-primary" />
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">
          {isCalibrating ? 'Capturing Baseline...' : 'Calibration Required'}
        </h2>
        <p className="text-slate-500 mb-8 text-sm leading-relaxed">
          {isCalibrating 
            ? 'Hold still! We are analyzing your posture across multiple frames for maximum precision.'
            : 'Sit up straight with your ears aligned over your shoulders. Look directly at the camera to set your healthy baseline.'}
        </p>

        {isCalibrating ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-primary uppercase tracking-widest">
              <span className="flex items-center gap-2">
                <Sparkles className="w-3 h-3 animate-pulse" />
                Analyzing Frames
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-3 rounded-full" />
          </div>
        ) : countdown !== null ? (
          <div className="text-6xl font-black text-primary animate-bounce mb-4">
            {countdown}
          </div>
        ) : (
          <Button 
            size="lg" 
            className="w-full rounded-xl py-6 text-lg font-semibold shadow-lg shadow-primary/20"
            onClick={startCountdown}
          >
            I am Ready
          </Button>
        )}
        
        {!isCalibrating && (
          <div className="mt-6 flex items-center justify-center gap-4 text-[10px] font-medium text-slate-400 uppercase tracking-widest">
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              Back Straight
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-green-500" />
              Chin Tucked
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
