import { useState, useCallback, useRef, useEffect } from 'react';

export interface PostureMetrics {
  neckAngle: number;
  shoulderSlump: number;
  headForward: number;
  isSlouching: boolean;
  isForwardHead: boolean;
  score: number; // 0-100
}

export interface CalibrationData {
  baseNeckAngle: number;
  baseShoulderY: number;
  baseNoseZ: number;
}

export const usePostureDetection = () => {
  const [metrics, setMetrics] = useState<PostureMetrics>({
    neckAngle: 0,
    shoulderSlump: 0,
    headForward: 0,
    isSlouching: false,
    isForwardHead: false,
    score: 100,
  });

  const [calibration, setCalibration] = useState<CalibrationData | null>(null);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const calibrationFramesRef = useRef<CalibrationData[]>([]);
  const CALIBRATION_SAMPLES = 10;
  
  // Rolling average to prevent jitter
  const historyRef = useRef<PostureMetrics[]>([]);
  const MAX_HISTORY = 15;

  const startCalibration = useCallback(() => {
    setIsCalibrating(true);
    setCalibrationProgress(0);
    setCalibration(null);
    calibrationFramesRef.current = [];
  }, []);

  const calibrate = useCallback((currentLandmarks: any) => {
    if (!currentLandmarks || !isCalibrating) return;
    
    const nose = currentLandmarks[0];
    const leftShoulder = currentLandmarks[11];
    const rightShoulder = currentLandmarks[12];
    const leftEar = currentLandmarks[7];
    const rightEar = currentLandmarks[8];

    const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const avgEarY = (leftEar.y + rightEar.y) / 2;
    const baseNeckAngle = Math.atan2(avgShoulderY - avgEarY, Math.abs(leftShoulder.x - rightShoulder.x)) * (180 / Math.PI);

    calibrationFramesRef.current.push({
      baseNeckAngle,
      baseShoulderY: avgShoulderY,
      baseNoseZ: nose.z,
    });

    const progress = (calibrationFramesRef.current.length / CALIBRATION_SAMPLES) * 100;
    setCalibrationProgress(progress);

    if (calibrationFramesRef.current.length >= CALIBRATION_SAMPLES) {
      // Average the samples
      const avgCalibration = calibrationFramesRef.current.reduce((acc, frame) => ({
        baseNeckAngle: acc.baseNeckAngle + frame.baseNeckAngle / CALIBRATION_SAMPLES,
        baseShoulderY: acc.baseShoulderY + frame.baseShoulderY / CALIBRATION_SAMPLES,
        baseNoseZ: acc.baseNoseZ + frame.baseNoseZ / CALIBRATION_SAMPLES,
      }), { baseNeckAngle: 0, baseShoulderY: 0, baseNoseZ: 0 });

      setCalibration(avgCalibration);
      setIsCalibrating(false);
      setCalibrationProgress(0);
    }
  }, [isCalibrating]);

  const processLandmarks = useCallback((landmarks: any) => {
    if (!landmarks || !calibration) return;

    const nose = landmarks[0];
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftEar = landmarks[7];
    const rightEar = landmarks[8];

    // 1. Neck Angle (relative to shoulders)
    const avgShoulderY = (leftShoulder.y + rightShoulder.y) / 2;
    const avgEarY = (leftEar.y + rightEar.y) / 2;
    const currentNeckAngle = Math.atan2(avgShoulderY - avgEarY, Math.abs(leftShoulder.x - rightShoulder.x)) * (180 / Math.PI);
    
    // 2. Shoulder Slump (vertical movement)
    const shoulderSlump = avgShoulderY - calibration.baseShoulderY;

    // 3. Head Forward (Z-axis depth)
    const headForward = nose.z - calibration.baseNoseZ;

    // Thresholds (normalized 0-1 range approx)
    const isSlouching = shoulderSlump > 0.05 || (calibration.baseNeckAngle - currentNeckAngle) > 10;
    const isForwardHead = headForward < -0.05; // Negative Z is closer to camera

    // Calculate score
    let score = 100;
    if (isSlouching) score -= 40;
    if (isForwardHead) score -= 40;
    score = Math.max(0, score);

    const newMetrics: PostureMetrics = {
      neckAngle: currentNeckAngle,
      shoulderSlump,
      headForward,
      isSlouching,
      isForwardHead,
      score,
    };

    historyRef.current.push(newMetrics);
    if (historyRef.current.length > MAX_HISTORY) historyRef.current.shift();

    // Average metrics
    const avgScore = historyRef.current.reduce((acc, m) => acc + m.score, 0) / historyRef.current.length;
    
    setMetrics({
      ...newMetrics,
      score: Math.round(avgScore),
    });
  }, [calibration]);

  return {
    metrics,
    calibrate,
    startCalibration,
    isCalibrating,
    calibrationProgress,
    calibration,
    processLandmarks,
  };
};
