import { useState, useRef, useEffect, useCallback } from 'react';
import { faceAPI } from '../services/api';
import { toast } from '../hooks/useToast';
import { Card, Btn, Badge, Spinner, OnlineDot, PageHeader } from '../components/UI';
import { Icons } from '../components/Icons';

export default function LiveScanner() {
  const [running, setRunning] = useState(false);
  const [recognized, setRecognized] = useState([]);
  const [log, setLog] = useState([]);
  const [unknown, setUnknown] = useState(0);
  const [faceCount, setFaceCount] = useState(0);
  const [camError, setCamError] = useState('');
  const [fps, setFps] = useState(0);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const sessionRef = useRef(null);
  const recognizedRef = useRef(new Set());
  const fpsRef = useRef(0);
  const fpsTimer = useRef(null);

  const startCamera = useCallback(async () => {
    setCamError('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: 'user',
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;

        await new Promise(resolve => {
          videoRef.current.onloadedmetadata = () => resolve();
        });

        await videoRef.current.play();
      }

      return true;
    } catch (err) {
      setCamError(err.message || 'Camera access denied');
      return false;
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());

    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const captureFrame = useCallback(() => {
    return new Promise(resolve => {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (!video || !canvas || video.readyState < 2) {
        resolve(null);
        return;
      }

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');

      ctx.drawImage(video, 0, 0);

      canvas.toBlob(
        blob => resolve(blob),
        'image/jpeg',
        0.78
      );
    });
  }, []);

  const markPresent = useCallback((det) => {
    if (recognizedRef.current.has(det.student_id)) {
      return;
    }

    recognizedRef.current.add(det.student_id);

    const entry = {
      id: det.student_id,
      name: det.name || 'Unknown',
      department: det.department || 'N/A',
      confidence: det.confidence || 0,
      time: new Date().toLocaleTimeString(),
    };

    setRecognized(prev => [entry, ...prev]);
    setLog(prev => [entry, ...prev].slice(0, 30));
  }, []);

  const runRealRecognition = useCallback((sessionId) => {
    intervalRef.current = setInterval(async () => {
      fpsRef.current++;

      const blob = await captureFrame();

      if (!blob) {
        return;
      }

      try {
        const res = await faceAPI.recognizeFrame(
          sessionId,
          blob
        );

        const detections = res.data.detections || [];

        setFaceCount(detections.length);

        detections.forEach(det => {
          if (det.student_id === 'UNKNOWN') {
            setUnknown(prev => prev + 1);
          } else {
            markPresent(det);
          }
        });
      } catch (err) {
        console.error('Recognition frame error:', err);
      }
    }, 280);
  }, [captureFrame, markPresent]);

  const startScanning = async () => {
    setRecognized([]);
    setLog([]);
    setUnknown(0);
    setFaceCount(0);

    recognizedRef.current = new Set();
    fpsRef.current = 0;

    const cameraOk = await startCamera();

    if (!cameraOk) {
      return;
    }

    await new Promise(r => setTimeout(r, 800));

    setRunning(true);

    fpsTimer.current = setInterval(() => {
      setFps(fpsRef.current);
      fpsRef.current = 0;
    }, 1000);

    try {
      const res = await faceAPI.startSession();

      sessionRef.current = res.data.session_id;

      toast.success('Live recognition started');

      runRealRecognition(res.data.session_id);
    } catch (err) {
      console.error(err);

      toast.error('Backend connection failed');

      stopScanning();
    }
  };

  const stopScanning = () => {
    clearInterval(intervalRef.current);
    clearInterval(fpsTimer.current);

    stopCamera();

    if (sessionRef.current) {
      faceAPI.endSession(sessionRef.current).catch(() => {});
    }

    sessionRef.current = null;

    setRunning(false);
    setFps(0);

    toast.info(
      `Session ended • ${recognized.length} students marked present`
    );
  };

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearInterval(fpsTimer.current);

      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="fade-in">
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />

      <PageHeader
        title="AI Recognition • Live Scanner"
        sub="Real-time face detection & Automatic attendance"
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '7fr 5fr',
          gap: 16,
        }}
      >
        <div>
          <Card glow>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                ⬡ Recognition Feed
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <OnlineDot
                  active={running}
                  label={running ? 'SCANNING' : 'OFFLINE'}
                />

                {running ? (
                  <Btn
                    onClick={stopScanning}
                    variant="danger"
                    size="sm"
                  >
                    ■ Stop
                  </Btn>
                ) : (
                  <Btn
                    onClick={startScanning}
                    variant="success"
                    size="sm"
                  >
                    <Icons.scan />
                    Start Scanner
                  </Btn>
                )}
              </div>
            </div>

            <div
              style={{
                position: 'relative',
                borderRadius: 12,
                overflow: 'hidden',
                background: '#000',
                height: 380,
                border: `1px solid ${
                  running
                    ? 'rgba(0,212,255,.5)'
                    : 'var(--border)'
                }`,
              }}
            >
              <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)',
                  display: running ? 'block' : 'none',
                }}
              />

              {!running && (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '80px 20px',
                    color: 'var(--text3)',
                  }}
                >
                  Click "Start Scanner" to begin live recognition
                </div>
              )}

              {running && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      background: 'rgba(0,0,0,0.7)',
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontFamily: 'var(--mono)',
                      color: 'var(--cyan)',
                    }}
                  >
                    LIVE
                  </div>

                  <div
                    style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      background: 'rgba(0,0,0,0.7)',
                      padding: '4px 10px',
                      borderRadius: 6,
                      fontSize: 11,
                      fontFamily: 'var(--mono)',
                      color: 'var(--green)',
                    }}
                  >
                    {fps} FPS
                  </div>
                </>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: 12,
                marginTop: 16,
              }}
            >
              {[
                {
                  label: 'Detected',
                  value: faceCount,
                  color: 'var(--cyan)',
                },
                {
                  label: 'Recognized',
                  value: recognized.length,
                  color: 'var(--green)',
                },
                {
                  label: 'Unknown',
                  value: unknown,
                  color: 'var(--red)',
                },
              ].map(item => (
                <div
                  key={item.label}
                  style={{
                    background: 'var(--bg3)',
                    borderRadius: 8,
                    padding: 12,
                    textAlign: 'center',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 800,
                      color: item.color,
                    }}
                  >
                    {item.value}
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text3)',
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div>
          <Card glow>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                ✓ Marked Present
              </div>

              <Badge type="green">
                {recognized.length}
              </Badge>
            </div>

            <div
              style={{
                maxHeight: 520,
                overflowY: 'auto',
              }}
            >
              {recognized.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '60px 20px',
                    color: 'var(--text3)',
                  }}
                >
                  No students marked yet.
                  <br />
                  Point camera at registered students.
                </div>
              ) : (
                recognized.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 0',
                      borderBottom:
                        '1px solid rgba(30,45,69,.4)',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        background: 'rgba(0,255,136,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: 'var(--green)',
                        fontSize: 13,
                      }}
                    >
                      {r.name?.slice(0, 2).toUpperCase()}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>
                        {r.name}
                      </div>

                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--text3)',
                          fontFamily: 'var(--mono)',
                        }}
                      >
                        {r.id} • {r.department}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          color: 'var(--green)',
                          fontSize: 13,
                        }}
                      >
                        {Number(r.confidence).toFixed(1)}%
                      </div>

                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--text3)',
                        }}
                      >
                        {r.time}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}