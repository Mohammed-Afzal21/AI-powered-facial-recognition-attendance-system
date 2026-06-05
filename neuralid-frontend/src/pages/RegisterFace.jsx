import { useState, useEffect, useRef, useCallback } from 'react';
import { studentsAPI, faceAPI } from '../services/api';
import { toast } from '../hooks/useToast';
import {
  Card,
  Btn,
  Spinner,
  OnlineDot,
  PageHeader,
  ProgressBar,
} from '../components/UI';

const TARGET = 5;

export default function RegisterFace() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState('');
  const [phase, setPhase] = useState('idle');
  const [count, setCount] = useState(0);
  const [camError, setCamError] = useState('');
  const [loadingStudents, setLoadingStudents] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const sessionRef = useRef('');
  const hasCompletedRef = useRef(false);
  const countRef = useRef(0);
  const isMountedRef = useRef(true);

  const loadStudents = useCallback(async () => {
    try {
      setLoadingStudents(true);

      const r = await studentsAPI.list();

      if (isMountedRef.current) {
        setStudents(r.data || []);
      }
    } catch (e) {
      toast.error('Failed to load students');
    } finally {
      if (isMountedRef.current) {
        setLoadingStudents(false);
      }
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const clearCaptureInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const cleanupAll = useCallback(async () => {
    clearCaptureInterval();
    stopCamera();

    if (sessionRef.current) {
      try {
        await faceAPI.cancelRegistration(sessionRef.current);
      } catch (e) {
        console.error('Cancel registration failed', e);
      }
    }

    sessionRef.current = '';
    hasCompletedRef.current = false;
    countRef.current = 0;
    window.uploadingFrame = false;
  }, [clearCaptureInterval, stopCamera]);

  useEffect(() => {
    isMountedRef.current = true;

    loadStudents();

    return () => {
      isMountedRef.current = false;

      clearCaptureInterval();
      stopCamera();

      sessionRef.current = '';
      hasCompletedRef.current = false;
      countRef.current = 0;
      window.uploadingFrame = false;
    };
  }, [loadStudents, clearCaptureInterval, stopCamera]);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  const startCamera = useCallback(async () => {
    try {
      setCamError('');

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: 'user',
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      return true;
    } catch (err) {
      console.error(err);

      setCamError('Camera access denied');
      toast.error('Camera access denied');

      return false;
    }
  }, []);

  const captureFrame = useCallback(() => {
    return new Promise((resolve) => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState < 2) {
        resolve(null);
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');

      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => resolve(blob),
        'image/jpeg',
        0.6
      );
    });
  }, []);

  const cancel = useCallback(async () => {
    await cleanupAll();

    if (isMountedRef.current) {
      setPhase('idle');
      setCount(0);
    }
  }, [cleanupAll]);

  const finalizeRegistration = useCallback(async () => {
    try {
      const res = await faceAPI.finishRegistration(
        sessionRef.current
      );

      if (res?.data?.status === 'success') {
        if (isMountedRef.current) {
          setPhase('done');

          toast.success(
            `Registration complete for ${selected}`
          );
        }

        await loadStudents();
      } else {
        throw new Error(
          res?.data?.message || 'Finalize failed'
        );
      }
    } catch (e) {
      console.error(e);

      const errorMessage =
        e?.response?.data?.detail ||
        e?.response?.data?.message ||
        e?.message ||
        'Failed to finalize registration';

      if (isMountedRef.current) {
        setPhase('idle');
        toast.error(errorMessage);
      }
    } finally {
      sessionRef.current = '';
    }
  }, [selected, loadStudents]);

  const startCapture = async () => {
    if (!selected) {
      toast.warn('Please select a student first');
      return;
    }

    hasCompletedRef.current = false;
    countRef.current = 0;
    window.uploadingFrame = false;

    setCount(0);
    setPhase('capturing');

    const ok = await startCamera();

    if (!ok) {
      setPhase('idle');
      return;
    }

    await new Promise((r) => setTimeout(r, 500));

    try {
      const res = await faceAPI.startRegistration(
        selected
      );

      sessionRef.current = res?.data?.session_id;

      if (!sessionRef.current) {
        throw new Error('Session ID not received');
      }
    } catch (err) {
      console.error(err);

      toast.error(
        err?.response?.data?.detail ||
          'Failed to start session'
      );

      await cancel();

      return;
    }

    intervalRef.current = setInterval(async () => {
      if (hasCompletedRef.current) return;

      if (window.uploadingFrame) return;

      const blob = await captureFrame();

      if (!blob || !sessionRef.current) return;

      try {
        window.uploadingFrame = true;

        const r = await faceAPI.sendFrame(
          sessionRef.current,
          blob
        );

        const newCount =
          r?.data?.count ?? countRef.current;

        countRef.current = newCount;

        if (isMountedRef.current) {
          setCount(newCount);
        }

        if (
          newCount >= TARGET &&
          !hasCompletedRef.current
        ) {
          hasCompletedRef.current = true;

          clearCaptureInterval();
          stopCamera();

          if (isMountedRef.current) {
            setPhase('processing');
          }

          await finalizeRegistration();
        }
      } catch (e) {
        console.error('Upload failed', e);
      } finally {
        window.uploadingFrame = false;
      }
    }, 250);
  };

  const reset = async () => {
    await cleanupAll();

    if (isMountedRef.current) {
      setSelected('');
      setPhase('idle');
      setCount(0);
      setCamError('');
    }
  };

  return (
    <div className="fade-in">
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />

      <PageHeader
        title="Face Registration"
        sub="Capture 30 samples"
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 20,
        }}
      >
        <Card glow>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <div style={{ fontWeight: 700 }}>
              ⬡ Camera Feed
            </div>

            <OnlineDot
              active={phase === 'capturing'}
              label={phase.toUpperCase()}
            />
          </div>

          <div
            style={{
              position: 'relative',
              borderRadius: 12,
              overflow: 'hidden',
              background: '#000',
              aspectRatio: '4/3',
              marginBottom: 16,
              border: `1px solid ${
                phase === 'done'
                  ? 'var(--green)'
                  : 'var(--border)'
              }`,
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scaleX(-1)',
                display:
                  phase === 'capturing' ||
                  phase === 'processing'
                    ? 'block'
                    : 'none',
              }}
            />

            {phase === 'idle' && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '60px 0',
                  color: '#aaa',
                }}
              >
                Camera idle
              </div>
            )}

            {phase === 'processing' && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0,0,0,0.8)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Spinner size={40} />

                <div
                  style={{
                    marginTop: 12,
                    color: 'var(--cyan)',
                  }}
                >
                  Finalizing...
                </div>
              </div>
            )}

            {phase === 'done' && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '60px 0',
                }}
              >
                <div
                  style={{
                    fontSize: 80,
                    color: 'var(--green)',
                  }}
                >
                  ✓
                </div>

                <div
                  style={{
                    color: 'var(--green)',
                    fontWeight: 700,
                  }}
                >
                  SUCCESSFUL
                </div>
              </div>
            )}
          </div>

          {phase === 'capturing' && (
            <div style={{ marginBottom: 16 }}>
              <ProgressBar
                value={Math.round(
                  (count / TARGET) * 100
                )}
                color="var(--cyan)"
              />

              <div
                style={{
                  marginTop: 8,
                  fontSize: 14,
                }}
              >
                {count} / {TARGET}
              </div>
            </div>
          )}

          {camError && (
            <div
              style={{
                marginBottom: 12,
                color: 'tomato',
              }}
            >
              {camError}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              gap: 10,
            }}
          >
            <Btn
              onClick={
                phase === 'done'
                  ? reset
                  : startCapture
              }
              variant="primary"
              style={{ flex: 1 }}
              disabled={
                (!selected && phase !== 'done') ||
                loadingStudents ||
                phase === 'processing'
              }
            >
              {phase === 'done'
                ? 'Register Another'
                : 'Start Capture'}
            </Btn>

            {phase !== 'idle' &&
              phase !== 'done' && (
                <Btn
                  onClick={cancel}
                  variant="ghost"
                >
                  Cancel
                </Btn>
              )}
          </div>
        </Card>

        <Card>
          <div
            style={{
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            ◉ Select Student
          </div>

          <select
            value={selected}
            onChange={(e) =>
              setSelected(e.target.value)
            }
            disabled={
              phase !== 'idle' ||
              loadingStudents
            }
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 8,
              background: 'var(--bg3)',
              color: '#fff',
            }}
          >
            <option value="">— Choose —</option>

            {students.map((s) => (
              <option
                key={s.student_id}
                value={s.student_id}
              >
                {s.name} ({s.student_id}){' '}
                {s.enrolled
                  ? '• Registered'
                  : ''}
              </option>
            ))}
          </select>

          <div
            style={{
              marginTop: 12,
              display: 'flex',
              gap: 10,
            }}
          >
            <Btn
              onClick={loadStudents}
              variant="ghost"
              disabled={loadingStudents}
            >
              {loadingStudents
                ? 'Loading...'
                : 'Refresh Students'}
            </Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}