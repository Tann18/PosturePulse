import { useState, useCallback, useEffect, useRef } from 'react';
import { CameraFeed } from './components/CameraFeed';
import { usePostureDetection } from './hooks/usePostureDetection';
import { PostureIndicator } from './components/PostureIndicator';
import { CalibrationOverlay } from './components/CalibrationOverlay';
import { Dashboard } from './components/Dashboard';
import { Results } from '@mediapipe/pose';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { 
  ShieldCheck, 
  Settings, 
  Bell, 
  BellOff, 
  Play, 
  Square,
  Activity,
  User,
  LayoutDashboard,
  History,
  Bot
} from 'lucide-react';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/card';
import { Badge } from './components/ui/badge';

export default function App() {
  const [isActive, setIsActive] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [history, setHistory] = useState<{ timestamp: number; score: number }[]>([]);
  const lastToastTime = useRef<number>(0);

  const { 
    metrics, 
    calibrate, 
    startCalibration,
    isCalibrating, 
    calibrationProgress,
    calibration, 
    processLandmarks 
  } = usePostureDetection();

  const handleResults = useCallback((results: Results) => {
    if (results.poseLandmarks) {
      processLandmarks(results.poseLandmarks);
      if (isCalibrating) {
        calibrate(results.poseLandmarks);
      }
    }
  }, [processLandmarks, isCalibrating, calibrate]);

  // Notification logic
  useEffect(() => {
    if (isActive && calibration && notificationsEnabled) {
      const now = Date.now();
      if (metrics.score < 50 && now - lastToastTime.current > 30000) {
        toast.warning("Poor Posture Detected", {
          description: metrics.isSlouching ? "You're slouching. Sit up straight!" : "Watch out for tech neck!",
          duration: 5000,
        });
        lastToastTime.current = now;
      }
    }
  }, [metrics.score, isActive, calibration, notificationsEnabled]);

  // History tracking
  useEffect(() => {
    if (isActive && calibration) {
      const interval = setInterval(() => {
        setHistory(prev => [...prev, { timestamp: Date.now(), score: metrics.score }].slice(-1000));
      }, 5000); // Sample every 5 seconds
      return () => clearInterval(interval);
    }
  }, [isActive, calibration, metrics.score]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-primary/10">
      <Toaster position="top-right" />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">PosturePulse</h1>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vision Engine Active</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full"
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            >
              {notificationsEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5 text-slate-400" />}
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Settings className="w-5 h-5" />
            </Button>
            <div className="h-8 w-[1px] bg-slate-200 mx-2" />
            <div className="flex items-center gap-3 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm">
                <User className="w-4 h-4 text-slate-600" />
              </div>
              <span className="text-xs font-semibold text-slate-600">Tanmay</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column: Camera & Controls */}
          <div className="lg:w-2/3 space-y-6">
            <div className="relative group">
              <CameraFeed 
                active={isActive} 
                onResults={handleResults} 
              />
              
              {!isActive && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-[2px] rounded-3xl z-10">
                  <Button 
                    size="lg" 
                    onClick={() => setIsActive(true)}
                    className="rounded-full px-8 py-6 text-lg shadow-xl shadow-primary/30"
                  >
                    <Play className="mr-2 h-6 w-6 fill-current" />
                    Start Coaching
                  </Button>
                </div>
              )}

              {isActive && (!calibration || isCalibrating) && (
                <CalibrationOverlay 
                  onStart={startCalibration} 
                  isCalibrating={isCalibrating} 
                  progress={calibrationProgress}
                />
              )}
            </div>

            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-4">
                <Button 
                  variant={isActive ? "destructive" : "default"}
                  onClick={() => setIsActive(!isActive)}
                  className="rounded-xl px-6"
                >
                  {isActive ? (
                    <><Square className="mr-2 h-4 w-4 fill-current" /> Stop Session</>
                  ) : (
                    <><Play className="mr-2 h-4 w-4 fill-current" /> Resume Session</>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={startCalibration}
                  disabled={!isActive}
                  className="rounded-xl"
                >
                  Recalibrate
                </Button>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Session Time</p>
                  <p className="text-sm font-mono font-bold">00:42:15</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Alerts Today</p>
                  <p className="text-sm font-mono font-bold text-amber-600">12</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Status & Quick Actions */}
          <div className="lg:w-1/3 space-y-6">
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Live Status
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <PostureIndicator metrics={metrics} calibrated={!!calibration} />
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm bg-indigo-50/50 border-indigo-100">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                  <Bot className="w-4 h-4" />
                  Antigravity Agent
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-[11px] text-indigo-900/70 leading-relaxed">
                  I am your built-in Antigravity agent. You can talk to me in the IDE to:
                </p>
                <ul className="text-[10px] space-y-1.5 text-indigo-800/60 font-medium">
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-indigo-400" />
                    Fix performance issues (like lag)
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-indigo-400" />
                    Add new ergonomic features
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1 h-1 rounded-full bg-indigo-400" />
                    Style the UI to your liking
                  </li>
                </ul>
                <div className="pt-2">
                  <Badge variant="outline" className="bg-white text-[9px] border-indigo-200 text-indigo-500">
                    Check AGENTS.md for rules
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-400">Quick Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <span className="text-blue-600 font-bold text-xs">01</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Keep your monitor at eye level to prevent neck strain.
                  </p>
                </div>
                <div className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                    <span className="text-green-600 font-bold text-xs">02</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Take a 20-second break every 20 minutes to look at something 20 feet away.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Section: Dashboard */}
        <Tabs defaultValue="overview" className="w-full">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-slate-100 p-1 rounded-xl">
              <TabsTrigger value="overview" className="rounded-lg px-6 flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-lg px-6 flex items-center gap-2">
                <History className="w-4 h-4" />
                History
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="overview">
            <Dashboard history={history} />
          </TabsContent>
          
          <TabsContent value="history">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="p-12 text-center">
                <History className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900">Detailed History Coming Soon</h3>
                <p className="text-sm text-slate-500">We're building a comprehensive timeline of your posture health.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 mt-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">PosturePulse v1.0</span>
          </div>
          <p className="text-xs text-slate-400">
            Privacy First: All vision processing happens locally in your browser. No video data is ever uploaded.
          </p>
          <div className="flex items-center gap-6 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
