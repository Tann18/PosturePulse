import React, { useEffect, useRef, useState } from 'react';
import { Pose, Results } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { POSE_CONNECTIONS } from '@mediapipe/pose';
import { Card } from './ui/card';
import { Loader2, Camera as CameraIcon, CameraOff } from 'lucide-react';

interface CameraFeedProps {
  onResults: (results: Results) => void;
  active: boolean;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ onResults, active }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cameraRef = useRef<Camera | null>(null);
  const poseRef = useRef<Pose | null>(null);

  const onResultsRef = useRef(onResults);
  useEffect(() => {
    onResultsRef.current = onResults;
  }, [onResults]);

  useEffect(() => {
    if (!active) {
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      return;
    }

    const pose = new Pose({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
      },
    });

    pose.setOptions({
      modelComplexity: 0, // 0 is faster, 1 is balanced, 2 is heavy
      smoothLandmarks: true,
      enableSegmentation: false,
      smoothSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    pose.onResults((results) => {
      onResultsRef.current(results);
      
      if (canvasRef.current && videoRef.current) {
        const canvasCtx = canvasRef.current.getContext('2d');
        if (!canvasCtx) return;

        canvasCtx.save();
        canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        
        // Draw the video frame
        canvasCtx.drawImage(
          results.image, 0, 0, canvasRef.current.width, canvasRef.current.height
        );

        // Draw landmarks for visual feedback
        if (results.poseLandmarks) {
          // Only draw upper body connectors to save cycles
          const upperBodyConnections = POSE_CONNECTIONS.filter(([a, b]) => a <= 12 && b <= 12);
          drawConnectors(canvasCtx, results.poseLandmarks, upperBodyConnections,
            { color: '#00FF00', lineWidth: 2 });
          
          // Only draw essential landmarks
          const essentialLandmarks = [0, 7, 8, 11, 12];
          const filteredLandmarks = results.poseLandmarks.filter((_, i) => essentialLandmarks.includes(i));
          drawLandmarks(canvasCtx, filteredLandmarks,
            { color: '#FF0000', lineWidth: 1, radius: 3 });
        }
        canvasCtx.restore();
      }
    });

    poseRef.current = pose;

    if (videoRef.current) {
      let lastFrameTime = 0;
      const FRAME_THROTTLE = 100; // ms between frames (approx 10 FPS)

      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          const now = Date.now();
          if (now - lastFrameTime < FRAME_THROTTLE) return;
          lastFrameTime = now;

          if (videoRef.current && poseRef.current) {
            await poseRef.current.send({ image: videoRef.current });
          }
        },
        width: 480, // Reduced resolution for processing
        height: 360,
      });
      
      camera.start()
        .then(() => {
          setIsLoading(false);
          cameraRef.current = camera;
        })
        .catch((err) => {
          console.error("Camera error:", err);
          setError("Could not access camera. Please check permissions.");
          setIsLoading(false);
        });
    }

    return () => {
      if (cameraRef.current) cameraRef.current.stop();
      if (poseRef.current) poseRef.current.close();
    };
  }, [active]);

  return (
    <Card className="relative overflow-hidden aspect-video bg-slate-900 border-slate-800 shadow-2xl">
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 z-10 text-white">
          <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
          <p className="text-sm font-medium animate-pulse">Initializing Vision Engine...</p>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 z-10 text-white p-6 text-center">
          <CameraOff className="w-12 h-12 mb-4 text-destructive" />
          <p className="text-lg font-semibold mb-2">Camera Access Denied</p>
          <p className="text-sm text-slate-400">{error}</p>
        </div>
      )}

      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
      />
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover mirror"
        width={640}
        height={480}
      />
      
      <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
        <div className={`w-2 h-2 rounded-full ${active ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
        <span className="text-[10px] font-mono uppercase tracking-wider text-white/80">
          {active ? 'Live Feed' : 'Camera Off'}
        </span>
      </div>
    </Card>
  );
};
