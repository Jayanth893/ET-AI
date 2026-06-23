import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Eye, 
  EyeOff, 
  Grid, 
  Tv, 
  ShieldAlert, 
  CheckCircle2, 
  Play, 
  Pause,
  AlertOctagon,
  ShieldCheck
} from 'lucide-react';

interface Camera {
  id: string;
  name: string;
  zone: string;
  resolution: string;
  fps: number;
  model: string;
  status: 'ONLINE' | 'OFFLINE' | 'WARNING';
}

interface DetectionEvent {
  id: string;
  time: string;
  type: 'No Helmet' | 'No Safety Vest' | 'No Gloves' | 'All Good';
  camera: string;
  zone: string;
  workerName: string;
  status: 'CRITICAL' | 'WARNING' | 'COMPLIANT';
}

interface CCTVVisionProps {
  isEmergencyActive: boolean;
  selectedZoneId: string | null;
  onAddAlarm?: (message: string, type: 'INFO' | 'WARNING' | 'CRITICAL', zone: string) => void;
}

export const CCTVVision: React.FC<CCTVVisionProps> = ({
  isEmergencyActive,
  selectedZoneId,
  onAddAlarm
}) => {
  // Main view state (grid 2x2 vs focused camera)
  const [viewMode, setViewMode] = useState<'grid' | 'focused'>('focused');
  const [selectedCamId, setSelectedCamId] = useState<string>('cam_01');
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Dynamic simulation overrides
  const [worker1Helmet, setWorker1Helmet] = useState<boolean>(true);
  const [worker2Vest, setWorker2Vest] = useState<boolean>(true);

  // Diagnostic Stats (Initial values from UI mock, fluctuating slightly)
  const [totalDetections, setTotalDetections] = useState<number>(24);
  const [violationsCount, setViolationsCount] = useState<number>(18);
  const [complianceRate, setComplianceRate] = useState<number>(75);
  const [activeCamerasCount] = useState<number>(12); // standard count

  // Bounding box colors
  const helmetColor = '#22C55E';    // Green
  const noHelmetColor = '#EF4444';  // Red
  const vestColor = '#0096FF';      // Blue
  const noVestColor = '#F97316';    // Orange

  // Cameras list
  const cameras: Camera[] = useMemo(() => [
    { id: 'cam_01', name: 'Camera 01 - Zone A Boiler Area', zone: 'Zone A', resolution: '1920x1080', fps: 30, model: 'YOLOv11-Thermal', status: selectedZoneId === 'zone_a' || isEmergencyActive ? 'WARNING' : 'ONLINE' },
    { id: 'cam_02', name: 'Camera 02 - Zone B Turbine Hall', zone: 'Zone B', resolution: '1920x1080', fps: 30, model: 'YOLOv11-PPE', status: selectedZoneId === 'zone_b' ? 'WARNING' : 'ONLINE' },
    { id: 'cam_03', name: 'Camera 03 - Zone C Warehouse', zone: 'Zone C', resolution: '1280x720', fps: 24, model: 'YOLOv11-PPE', status: selectedZoneId === 'zone_c' ? 'WARNING' : 'ONLINE' },
    { id: 'cam_04', name: 'Camera 04 - Zone D Control Room', zone: 'Zone D', resolution: '1920x1080', fps: 30, model: 'YOLOv11-Intruder', status: 'ONLINE' }
  ], [selectedZoneId, isEmergencyActive]);

  // Align focused camera state if selectedZoneId prop changes
  const [prevSelectedZoneId, setPrevSelectedZoneId] = useState<string | null>(null);
  if (selectedZoneId !== prevSelectedZoneId) {
    setPrevSelectedZoneId(selectedZoneId);
    if (selectedZoneId) {
      const match = cameras.find(c => c.id.endsWith(selectedZoneId.slice(-2)));
      if (match) {
        setSelectedCamId(match.id);
        setViewMode('focused');
      }
    }
  }

  // AI Detections Log Timeline
  const [detectionsLog, setDetectionsLog] = useState<DetectionEvent[]>([
    { id: 'det-01', time: '09:30 AM', type: 'No Helmet', camera: 'CAM-01', zone: 'Zone A', workerName: 'Elena Rostova', status: 'CRITICAL' },
    { id: 'det-02', time: '09:28 AM', type: 'No Safety Vest', camera: 'CAM-02', zone: 'Zone B', workerName: 'David Vance', status: 'WARNING' },
    { id: 'det-03', time: '09:25 AM', type: 'No Gloves', camera: 'CAM-02', zone: 'Zone B', workerName: 'David Vance', status: 'WARNING' },
    { id: 'det-04', time: '09:20 AM', type: 'All Good', camera: 'CAM-03', zone: 'Zone C', workerName: 'Sarah Jenkins', status: 'COMPLIANT' }
  ]);

  // Canvas Refs for 4 feeds
  const cam01Ref = useRef<HTMLCanvasElement>(null);
  const cam02Ref = useRef<HTMLCanvasElement>(null);
  const cam03Ref = useRef<HTMLCanvasElement>(null);
  const cam04Ref = useRef<HTMLCanvasElement>(null);

  const canvasRefs = useMemo(() => ({
    cam_01: cam01Ref,
    cam_02: cam02Ref,
    cam_03: cam03Ref,
    cam_04: cam04Ref
  }), [cam01Ref, cam02Ref, cam03Ref, cam04Ref]);

  const activeCam = cameras.find(c => c.id === selectedCamId) || cameras[0];

  // Helper to draw simulated worker video onto canvas
  const drawFeed = useCallback((
    canvas: HTMLCanvasElement, 
    camId: string, 
    frame: number, 
    worker1HelmetStatus: boolean, 
    worker2VestStatus: boolean
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 1. Draw camera guidelines grid
    ctx.strokeStyle = 'rgba(255,255,255,0.015)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // 2. Draw static noise & scanner
    ctx.fillStyle = 'rgba(255,255,255,0.01)';
    for (let i = 0; i < 20; i++) {
      const nx = Math.random() * canvas.width;
      const ny = Math.random() * canvas.height;
      ctx.fillRect(nx, ny, 1.5, 1.5);
    }

    const sy = (frame * 1.2) % canvas.height;
    ctx.strokeStyle = 'rgba(0, 150, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(canvas.width, sy);
    ctx.stroke();

    // 3. Render Worker 1 (Left position)
    const w1x = 100 + Math.sin(frame * 0.01) * 20;
    const w1y = 80 + Math.cos(frame * 0.01) * 5;
    
    // Draw body stick figure
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2.5;
    // Head circle
    ctx.beginPath(); ctx.arc(w1x + 20, w1y + 15, 8, 0, 2 * Math.PI); ctx.stroke();
    // Spine
    ctx.beginPath(); ctx.moveTo(w1x + 20, w1y + 23); ctx.lineTo(w1x + 20, w1y + 55); ctx.stroke();
    // Arms
    ctx.beginPath(); ctx.moveTo(w1x + 5, w1y + 32); ctx.lineTo(w1x + 35, w1y + 32); ctx.stroke();
    // Legs
    ctx.beginPath(); ctx.moveTo(w1x + 20, w1y + 55); ctx.lineTo(w1x + 10, w1y + 80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w1x + 20, w1y + 55); ctx.lineTo(w1x + 30, w1y + 80); ctx.stroke();

    // AI Bounding Boxes overlay for Worker 1
    if (showOverlay) {
      // Body Overall
      ctx.strokeStyle = worker1HelmetStatus ? helmetColor : noHelmetColor;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w1x, w1y, 40, 85);

      // Head (Helmet check)
      ctx.strokeStyle = worker1HelmetStatus ? helmetColor : noHelmetColor;
      ctx.strokeRect(w1x + 8, w1y + 4, 24, 22);
      ctx.fillStyle = worker1HelmetStatus ? helmetColor : noHelmetColor;
      ctx.font = '700 8px Consolas';
      ctx.fillText(worker1HelmetStatus ? 'HELMET' : 'NO HELMET', w1x + 10, w1y + 2);

      // Torso (Safety vest check)
      ctx.strokeStyle = vestColor; // Blue (always compliant for w1)
      ctx.strokeRect(w1x + 5, w1y + 24, 30, 32);
      ctx.fillStyle = vestColor;
      ctx.fillText('VEST', w1x + 8, w1y + 22);
    }

    // 4. Render Worker 2 (Right position)
    const w2x = 340 + Math.cos(frame * 0.008) * 15;
    const w2y = 90 + Math.sin(frame * 0.008) * 6;

    // Body stick figure
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(w2x + 20, w2y + 15, 8, 0, 2 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w2x + 20, w2y + 23); ctx.lineTo(w2x + 20, w2y + 55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w2x + 5, w2y + 32); ctx.lineTo(w2x + 35, w2y + 32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w2x + 20, w2y + 55); ctx.lineTo(w2x + 10, w2y + 80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w2x + 20, w2y + 55); ctx.lineTo(w2x + 30, w2y + 80); ctx.stroke();

    // AI Bounding Boxes overlay for Worker 2
    if (showOverlay) {
      // Body Overall
      ctx.strokeStyle = worker2VestStatus ? vestColor : noVestColor;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w2x, w2y, 40, 85);

      // Head (Helmet compliant always for w2)
      ctx.strokeStyle = helmetColor;
      ctx.strokeRect(w2x + 8, w2y + 4, 24, 22);
      ctx.fillStyle = helmetColor;
      ctx.font = '700 8px Consolas';
      ctx.fillText('HELMET', w2x + 10, w2y + 2);

      // Torso (Safety vest check)
      ctx.strokeStyle = worker2VestStatus ? vestColor : noVestColor;
      ctx.strokeRect(w2x + 5, w2y + 24, 30, 32);
      ctx.fillStyle = worker2VestStatus ? vestColor : noVestColor;
      ctx.fillText(worker2VestStatus ? 'VEST' : 'NO VEST', w2x + 8, w2y + 22);
    }

    // Camera Watermark Details
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = 'bold 9px Consolas';
    const activeCamObj = cameras.find(c => c.id === camId) || cameras[0];
    ctx.fillText(`${activeCamObj.name.split('-')[0]} - Z: ${activeCamObj.zone}`, 12, 18);
    ctx.fillText(`${activeCamObj.resolution} | ${activeCamObj.fps} FPS`, 12, 30);
    ctx.fillStyle = activeCamObj.status === 'WARNING' ? '#EF4444' : '#22C55E';
    ctx.fillText(activeCamObj.status === 'WARNING' ? 'ANOMALY DETECTED' : 'ONLINE ●', canvas.width - 95, 18);
  }, [showOverlay, helmetColor, noHelmetColor, vestColor, noVestColor, cameras]);

  // Render loop
  useEffect(() => {
    if (isPaused) return;
    let animationId: number;
    let frame = 0;

    const render = () => {
      frame++;
      
      if (viewMode === 'focused') {
        const activeCanvas = canvasRefs[selectedCamId as keyof typeof canvasRefs]?.current;
        if (activeCanvas) {
          drawFeed(activeCanvas, selectedCamId, frame, worker1Helmet, worker2Vest);
        }
      } else {
        // Grid view: render all 4 cameras simultaneously
        Object.keys(canvasRefs).forEach(camKey => {
          const cv = canvasRefs[camKey as keyof typeof canvasRefs]?.current;
          if (cv) {
            // Apply helmet/vest controls specifically to selected camera, or standard states to others
            const w1Helmet = camKey === 'cam_01' ? worker1Helmet : true;
            const w2Vest = camKey === 'cam_02' ? worker2Vest : true;
            drawFeed(cv, camKey, frame, w1Helmet, w2Vest);
          }
        });
      }

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [viewMode, selectedCamId, isPaused, worker1Helmet, worker2Vest, canvasRefs, drawFeed]);

  // Inject a manual violation log event
  const handleToggleHelmet = () => {
    const isW1Helmet = !worker1Helmet;
    setWorker1Helmet(isW1Helmet);

    if (!isW1Helmet) {
      const nextViolations = violationsCount + 1;
      const nextDetections = totalDetections + 1;
      setViolationsCount(nextViolations);
      setTotalDetections(nextDetections);
      setComplianceRate(Math.round(((nextDetections - nextViolations) / nextDetections) * 100));

      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      const newEvent: DetectionEvent = {
        id: `det-${Math.floor(Math.random()*1000)}`,
        time: timestamp,
        type: 'No Helmet',
        camera: 'CAM-01',
        zone: 'Zone A',
        workerName: 'Elena Rostova',
        status: 'CRITICAL'
      };

      setDetectionsLog(prev => [newEvent, ...prev]);
      if (onAddAlarm) {
        onAddAlarm('AI CV Warning: Helmet omission detected in Boiler Area (Worker: Elena Rostova)', 'CRITICAL', 'Zone A');
      }
    } else {
      const nextViolations = Math.max(0, violationsCount - 1);
      setViolationsCount(nextViolations);
      setComplianceRate(Math.round(((totalDetections - nextViolations) / totalDetections) * 100));
    }
  };

  const handleToggleVest = () => {
    const isW2Vest = !worker2Vest;
    setWorker2Vest(isW2Vest);

    if (!isW2Vest) {
      const nextViolations = violationsCount + 1;
      const nextDetections = totalDetections + 1;
      setViolationsCount(nextViolations);
      setTotalDetections(nextDetections);
      setComplianceRate(Math.round(((nextDetections - nextViolations) / nextDetections) * 100));

      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      const newEvent: DetectionEvent = {
        id: `det-${Math.floor(Math.random()*1000)}`,
        time: timestamp,
        type: 'No Safety Vest',
        camera: 'CAM-02',
        zone: 'Zone B',
        workerName: 'David Vance',
        status: 'WARNING'
      };

      setDetectionsLog(prev => [newEvent, ...prev]);
      if (onAddAlarm) {
        onAddAlarm('AI CV Warning: Safety Vest omission detected in Turbine Hall (Worker: David Vance)', 'WARNING', 'Zone B');
      }
    } else {
      const nextViolations = Math.max(0, violationsCount - 1);
      setViolationsCount(nextViolations);
      setComplianceRate(Math.round(((totalDetections - nextViolations) / totalDetections) * 100));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 1. Header SOC Diagnostics Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px'
      }} className="dashboard-grid">
        
        {/* Metric 1: Active Cameras */}
        <div className="kpi-card" style={{ color: '#0096FF' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', textTransform: 'uppercase' }}>Active Cameras</span>
            <Tv size={16} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{activeCamerasCount}/12</span>
            <span style={{ fontSize: '9px', color: 'var(--success)' }}>● ONLINE</span>
          </div>
        </div>

        {/* Metric 2: Compliance Rate */}
        <div className="kpi-card" style={{ color: '#22C55E' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', textTransform: 'uppercase' }}>Compliance Rate</span>
            <ShieldCheck size={16} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{complianceRate}%</span>
            <span style={{ fontSize: '9px', color: 'var(--success)' }}>Stable</span>
          </div>
        </div>

        {/* Metric 3: Total Detections */}
        <div className="kpi-card" style={{ color: '#6C5CE7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', textTransform: 'uppercase' }}>Total Detections</span>
            <CheckCircle2 size={16} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{totalDetections}</span>
            <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>Sweep Active</span>
          </div>
        </div>

        {/* Metric 4: Violation Count */}
        <div className="kpi-card" style={{ color: '#EF4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', textTransform: 'uppercase' }}>Violations Count</span>
            <ShieldAlert size={16} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{violationsCount}</span>
            <span style={{ fontSize: '9px', color: 'var(--danger)', fontWeight: 600 }}>Action Req</span>
          </div>
        </div>

      </div>

      {/* 2. Main Section Split (Grid/Focus View + Log) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '3fr 1fr',
        gap: '20px'
      }} className="dashboard-grid">
        
        {/* Left: Viewport Grid */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', minHeight: '480px' }}>
          
          {/* View Mode controls header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>
                {viewMode === 'focused' ? activeCam.name : '4 CAMERA GRID OVERVIEW'}
              </span>
              <div style={{ display: 'flex', gap: '4px', background: 'rgba(0,0,0,0.2)', padding: '2px', borderRadius: '6px' }}>
                <button
                  onClick={() => setViewMode('focused')}
                  style={{
                    background: viewMode === 'focused' ? 'rgba(0,150,255,0.15)' : 'transparent',
                    border: 'none', color: viewMode === 'focused' ? '#fff' : 'var(--text-gray)',
                    padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px'
                  }}
                >
                  <Tv size={10} /> Focus
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  style={{
                    background: viewMode === 'grid' ? 'rgba(0,150,255,0.15)' : 'transparent',
                    border: 'none', color: viewMode === 'grid' ? '#fff' : 'var(--text-gray)',
                    padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px'
                  }}
                >
                  <Grid size={10} /> Grid
                </button>
              </div>
            </div>

            {/* Layout controls */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button 
                onClick={() => setShowOverlay(!showOverlay)}
                className="glow-btn"
                style={{ padding: '4px 10px', fontSize: '10px', borderRadius: '6px' }}
              >
                {showOverlay ? <Eye size={12} /> : <EyeOff size={12} />}
                {showOverlay ? 'AI OVERLAYS' : 'NO OVERLAYS'}
              </button>

              <button 
                onClick={() => setIsPaused(!isPaused)}
                className="glow-btn purple"
                style={{ padding: '4px 10px', fontSize: '10px', borderRadius: '6px' }}
              >
                {isPaused ? <Play size={12} /> : <Pause size={12} />}
                {isPaused ? 'RESUME' : 'FREEZE'}
              </button>

              {viewMode === 'focused' && (
                <select
                  value={selectedCamId}
                  onChange={(e) => setSelectedCamId(e.target.value)}
                  style={{
                    background: 'var(--bg-main)', border: '1px solid var(--border-color)',
                    borderRadius: '6px', padding: '4px 8px', color: '#fff', fontSize: '11px', outline: 'none', cursor: 'pointer'
                  }}
                >
                  {cameras.map(c => <option key={c.id} value={c.id}>CAM-{c.id.slice(-2)}</option>)}
                </select>
              )}
            </div>
          </div>

          {/* Video canvas container */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {viewMode === 'focused' ? (
              <div style={{ width: '100%', height: '360px', borderRadius: '10px', border: '1px solid var(--border-color)', overflow: 'hidden', background: '#05070c' }}>
                <canvas 
                  ref={canvasRefs[selectedCamId as keyof typeof canvasRefs]}
                  width={640} height={360}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                width: '100%',
                height: '360px'
              }}>
                {cameras.map(c => (
                  <div 
                    key={c.id}
                    onClick={() => { setSelectedCamId(c.id); setViewMode('focused'); }}
                    style={{
                      borderRadius: '8px', border: '1px solid ' + (selectedCamId === c.id ? 'var(--primary-blue)' : 'var(--border-color)'),
                      overflow: 'hidden', background: '#05070c', cursor: 'pointer', position: 'relative'
                    }}
                  >
                    <canvas 
                      ref={canvasRefs[c.id as keyof typeof canvasRefs]}
                      width={320} height={180}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {c.status === 'WARNING' && (
                      <div style={{
                        position: 'absolute', inset: 0, border: '2px solid var(--danger)',
                        animation: 'borderPulseRed 1.5s infinite alternate',
                        pointerEvents: 'none'
                      }}></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bounding Box Color Coding Guide */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'rgba(0,0,0,0.15)', padding: '10px 16px', borderRadius: '8px'
          }}>
            <span style={{ fontSize: '10.5px', color: 'var(--text-gray)', fontWeight: 600 }}>AI DETECTION CLASSIFIER:</span>
            <div style={{ display: 'flex', gap: '14px', fontSize: '10px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '8px', height: '8px', background: helmetColor, borderRadius: '2px' }}></span> Helmet (Green)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '8px', height: '8px', background: noHelmetColor, borderRadius: '2px' }}></span> No Helmet (Red)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '8px', height: '8px', background: vestColor, borderRadius: '2px' }}></span> Safety Vest (Blue)
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '8px', height: '8px', background: noVestColor, borderRadius: '2px' }}></span> No Safety Vest (Orange)
              </span>
            </div>
          </div>

        </div>

        {/* Right Sidebar: Detections Timeline */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '480px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertOctagon size={14} color="var(--primary-purple)" />
            AI DETECTIONS LOG
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', flex: 1, maxHeight: '380px' }}>
            {detectionsLog.map((log) => {
              const isCritical = log.status === 'CRITICAL';
              const isWarning = log.status === 'WARNING';
              const tagColor = isCritical ? 'var(--danger)' : isWarning ? 'var(--warning)' : 'var(--success)';

              return (
                <div
                  key={log.id}
                  style={{
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.03)',
                    borderLeft: `3px solid ${tagColor}`,
                    padding: '10px',
                    borderRadius: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>{log.time}</span>
                    <span style={{ fontSize: '8px', padding: '1px 5px', borderRadius: '3px', background: `${tagColor}15`, color: tagColor, fontWeight: 700 }}>
                      {log.camera} | {log.zone}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#fff' }}>{log.type}</span>
                  <span style={{ fontSize: '9.5px', color: 'var(--text-gray)' }}>Personnel: {log.workerName}</span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* 3. Interactive Violation Injector Control Panel */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(108,92,231,0.08)',
            border: '1px solid rgba(108,92,231,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <ShieldAlert size={16} color="var(--primary-purple)" />
          </div>
          <div>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#fff', display: 'block' }}>Neural Network Simulation Control Override</span>
            <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Simulate safety omissions on active worker feeds to test the YOLOv11 model boundary drawing response.</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={handleToggleHelmet}
            className="glow-btn"
            style={{
              padding: '8px 16px', fontSize: '11px', fontWeight: 600,
              borderColor: !worker1Helmet ? 'var(--danger)' : 'var(--primary-blue)',
              background: !worker1Helmet ? 'rgba(239,68,68,0.1)' : 'rgba(0,150,255,0.05)'
            }}
          >
            {worker1Helmet ? 'INJECT: REMOVE HELMET (W-201)' : 'RESOLVE HELMET COMPLIANCE'}
          </button>

          <button
            onClick={handleToggleVest}
            className="glow-btn"
            style={{
              padding: '8px 16px', fontSize: '11px', fontWeight: 600,
              borderColor: !worker2Vest ? 'var(--danger)' : 'var(--primary-blue)',
              background: !worker2Vest ? 'rgba(239,68,68,0.1)' : 'rgba(0,150,255,0.05)'
            }}
          >
            {worker2Vest ? 'INJECT: REMOVE VEST (W-104)' : 'RESOLVE VEST COMPLIANCE'}
          </button>
        </div>
      </div>

    </div>
  );
};
