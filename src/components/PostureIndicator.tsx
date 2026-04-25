import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PostureMetrics } from '../hooks/usePostureDetection';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { Progress } from './ui/progress';

interface PostureIndicatorProps {
  metrics: PostureMetrics;
  calibrated: boolean;
}

export const PostureIndicator: React.FC<PostureIndicatorProps> = ({ metrics, calibrated }) => {
  const getStatusColor = () => {
    if (!calibrated) return 'text-slate-400';
    if (metrics.score > 80) return 'text-green-500';
    if (metrics.score > 50) return 'text-amber-500';
    return 'text-destructive';
  };

  const getStatusBg = () => {
    if (!calibrated) return 'bg-slate-500/10';
    if (metrics.score > 80) return 'bg-green-500/10';
    if (metrics.score > 50) return 'bg-amber-500/10';
    return 'bg-destructive/10';
  };

  const getStatusIcon = () => {
    if (!calibrated) return <Info className="w-5 h-5" />;
    if (metrics.score > 80) return <CheckCircle2 className="w-5 h-5" />;
    return <AlertCircle className="w-5 h-5" />;
  };

  return (
    <div className="space-y-4">
      <div className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors duration-500 ${getStatusBg()} ${getStatusColor().replace('text', 'border')}`}>
        <div className={`p-2 rounded-full bg-white shadow-sm ${getStatusColor()}`}>
          {getStatusIcon()}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-semibold uppercase tracking-wider opacity-70">Posture Score</span>
            <span className="text-lg font-bold">{calibrated ? `${metrics.score}%` : '---'}</span>
          </div>
          <Progress value={calibrated ? metrics.score : 0} className="h-2" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {calibrated && (metrics.isSlouching || metrics.isForwardHead) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-2 gap-3"
          >
            {metrics.isSlouching && (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-900">Slouching Detected</p>
                  <p className="text-[10px] text-amber-700">Straighten your back</p>
                </div>
              </div>
            )}
            {metrics.isForwardHead && (
              <div className="bg-destructive/5 border border-destructive/20 p-3 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-destructive">Tech Neck</p>
                  <p className="text-[10px] text-destructive/80">Pull your chin back</p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
