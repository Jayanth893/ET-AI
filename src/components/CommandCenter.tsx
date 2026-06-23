import React, { useEffect, useRef } from 'react';
import { 
  Users, 
  FileText, 
  AlertOctagon, 
  ShieldAlert, 
  CheckCircle2, 
  Activity, 
  Wind, 
  Flame, 
  AlertTriangle,
  Play,
  RotateCcw
} from 'lucide-react';

export interface SensorData {
  temperature: number;
  gasLevel: number;
  vibration: number;
  pressure: number;
}

export interface Zone {
  id: string;
  name: string;
  riskLevel: 'NOMINAL' | 'WARNING' | 'CRITICAL';
  riskScore: number;
  description: string;
  activeWorkersCount: number;
  sensors: SensorData;
}

export interface Alarm {
  id: string;
  timestamp: string;
  zone: string;
  type: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  acknowledged: boolean;
}

interface CommandCenterProps {
  riskScore: number;
  riskStatus: 'NOMINAL' | 'WARNING' | 'CRITICAL';
  zones: Zone[];
  selectedZoneId: string | null;
  setSelectedZoneId: (id: string | null) => void;
  alarms: Alarm[];
  onAcknowledgeAlarm: (id: string) => void;
  onAcknowledgeAll: () => void;
  isEmergencyActive: boolean;
  onTriggerEmergency: () => void;
  onMuteEmergency: () => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  riskScore,
  riskStatus,
  zones,
  selectedZoneId,
  setSelectedZoneId,
  alarms,
  onAcknowledgeAlarm,
  onAcknowledgeAll,
  isEmergencyActive,
  onTriggerEmergency,
  onMuteEmergency
}) => {
  const selectedZone = zones.find(z => z.id === selectedZoneId) || null;

  // CCTV Live Preview Canvas Simulation
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let frame = 0;

    const render = () => {
      frame++;
      
      // Clear
      ctx.fillStyle = '#05070c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw camera grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.015)';
      ctx.lineWidth = 1;
      const gridSize = 20;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw simulated camera static noise (subtle)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      for (let i = 0; i < 40; i++) {
        const nx = Math.random() * canvas.width;
        const ny = Math.random() * canvas.height;
        ctx.fillRect(nx, ny, 1.5, 1.5);
      }

      // Draw active scanner line
      const sy = (frame * 1.5) % canvas.height;
      ctx.strokeStyle = 'rgba(0, 150, 255, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(canvas.width, sy);
      ctx.stroke();

      // Draw mock AI computer vision bounding boxes
      ctx.lineWidth = 1.5;
      
      // Box 1 (Worker at furnace A)
      const bx1 = 30 + Math.sin(frame * 0.02) * 8;
      const by1 = 40 + Math.cos(frame * 0.02) * 4;
      ctx.strokeStyle = '#22C55E'; // green (Compliant)
      ctx.strokeRect(bx1, by1, 40, 65);
      ctx.fillStyle = '#22C55E';
      ctx.font = '8px Poppins';
      ctx.fillText('W-201: COMPLIANT', bx1, by1 - 4);

      // Box 2 (Worker with missing vest)
      const bx2 = 140 + Math.cos(frame * 0.01) * 6;
      const by2 = 60 + Math.sin(frame * 0.015) * 5;
      
      if (isEmergencyActive) {
        ctx.strokeStyle = '#EF4444'; // Red alarm state
        ctx.strokeRect(bx2, by2, 38, 60);
        ctx.fillStyle = '#EF4444';
        ctx.fillText('W-185: HAZARD EVAC', bx2, by2 - 4);
      } else {
        ctx.strokeStyle = '#EF4444'; // Red warning state
        ctx.strokeRect(bx2, by2, 38, 60);
        ctx.fillStyle = '#EF4444';
        ctx.fillText('W-185: NO VEST FLAG', bx2, by2 - 4);
      }

      // Draw crosshair overlay in center
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 12, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 18, canvas.height / 2);
      ctx.lineTo(canvas.width / 2 + 18, canvas.height / 2);
      ctx.moveTo(canvas.width / 2, canvas.height / 2 - 18);
      ctx.lineTo(canvas.width / 2, canvas.height / 2 + 18);
      ctx.stroke();

      // Camera label details
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '700 8px Consolas';
      ctx.fillText('CCTV-01: CORE FURNACE ALPHA', 8, 14);
      ctx.fillStyle = '#EF4444';
      ctx.fillText('REC ●', canvas.width - 40, 14);

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [isEmergencyActive]);

  // Color mappings
  const getRiskColor = (status: 'NOMINAL' | 'WARNING' | 'CRITICAL') => {
    if (status === 'CRITICAL') return '#EF4444';
    if (status === 'WARNING') return '#F59E0B';
    return '#22C55E';
  };

  // 1. KPI Configuration Values
  const totalWorkers = 120;
  const activePermits = 15;
  const highRiskZonesCount = zones.filter(z => z.riskLevel !== 'NOMINAL').length || 3;
  const ppeViolationsCount = workersViolationCount();
  // Map safety score inversely to overall risk score
  const safetyScore = Math.max(50, Math.min(99, 100 - riskScore)); 

  function workersViolationCount() {
    let count = 0;
    if (isEmergencyActive) count += 3;
    if (zones.some(z => z.sensors.temperature > 85)) count += 2;
    return count || 8;
  }

  // Circular gauge setup
  const radius = 60;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Calculate stroke offset - cap value between 0 and 100
  const visualRiskVal = isEmergencyActive ? 94 : Math.round(riskScore);
  const visualRiskStatus = isEmergencyActive ? 'CRITICAL' : riskStatus;
  const strokeDashoffset = circumference - (visualRiskVal / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* SECTION 1: Top KPI Cards Row */}
      <div className="kpi-container">
        
        {/* Card 1: Total Workers */}
        <div className="kpi-card" style={{ color: '#6C5CE7' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Total Workers</span>
            <Users size={16} style={{ color: '#6C5CE7' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{totalWorkers}</span>
            <span style={{ fontSize: '10px', color: 'var(--success)' }}>● Live</span>
          </div>
        </div>

        {/* Card 2: Active Permits */}
        <div className="kpi-card" style={{ color: '#0096FF' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Active Permits</span>
            <FileText size={16} style={{ color: '#0096FF' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{activePermits}</span>
            <span style={{ fontSize: '10px', color: 'var(--text-gray)' }}>Clearing</span>
          </div>
        </div>

        {/* Card 3: High Risk Zones */}
        <div className="kpi-card" style={{ color: '#F59E0B' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>High Risk Zones</span>
            <AlertOctagon size={16} style={{ color: '#F59E0B' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{highRiskZonesCount}</span>
            <span style={{ fontSize: '10px', color: '#F59E0B' }}>Active Alert</span>
          </div>
        </div>

        {/* Card 4: PPE Violations */}
        <div className="kpi-card" style={{ color: '#EF4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>PPE Violations</span>
            <ShieldAlert size={16} style={{ color: '#EF4444' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{ppeViolationsCount}</span>
            <span style={{ fontSize: '10px', color: '#EF4444', fontWeight: 600 }}>Unresolved</span>
          </div>
        </div>

        {/* Card 5: Safety Score */}
        <div className="kpi-card" style={{ color: '#22C55E' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Safety Score</span>
            <CheckCircle2 size={16} style={{ color: '#22C55E' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{safetyScore}%</span>
            <span style={{ fontSize: '10px', color: 'var(--success)' }}>Optimal</span>
          </div>
        </div>

      </div>

      {/* SECTION 2: Main Split Section (Risk Gauge & Interactive Blueprint) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '20px'
      }} className="dashboard-grid">

        {/* Circular Risk Gauge Card */}
        <div className={`glass-panel ${visualRiskStatus === 'CRITICAL' ? 'danger-alert' : visualRiskStatus === 'WARNING' ? 'warning-alert' : ''}`} style={{
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '420px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Plant Risk Score</span>
              <span className={`badge ${visualRiskStatus === 'CRITICAL' ? 'danger' : visualRiskStatus === 'WARNING' ? 'warning' : 'success'}`}>
                {visualRiskStatus}
              </span>
            </div>
            
            <p style={{ fontSize: '11px', color: 'var(--text-gray)', lineHeight: 1.4, marginBottom: '24px' }}>
              Real-time accident and hazard coefficient calculated dynamically from active IoT sensor streams.
            </p>

            {/* Circular Gauge */}
            <div style={{ display: 'flex', justifyContent: 'center', position: 'relative', margin: '15px 0' }}>
              
              {/* Futuristic rotating radar sweep circle */}
              <div 
                className={visualRiskStatus === 'CRITICAL' ? 'danger-glow-pulse' : ''}
                style={{
                  position: 'relative',
                  width: `${radius * 2}px`,
                  height: `${radius * 2}px`
                }}
              >
                <svg height={radius * 2} width={radius * 2} style={{ transform: 'rotate(-90deg)' }}>
                  
                  {/* Color Stop Gradients */}
                  <defs>
                    <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#22C55E" />
                      <stop offset="50%" stopColor="#F59E0B" />
                      <stop offset="85%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#EF4444" />
                    </linearGradient>
                  </defs>

                  {/* Background Track */}
                  <circle
                    stroke="rgba(255, 255, 255, 0.03)"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                  />

                  {/* Dynamic Progress Arc */}
                  <circle
                    stroke="url(#riskGradient)"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                    strokeLinecap="round"
                  />

                  {/* Animated Radar Sweep Line */}
                  <line 
                    className="radar-sweep"
                    x1={radius} 
                    y1={radius} 
                    x2={radius + normalizedRadius} 
                    y2={radius} 
                    stroke="rgba(0, 150, 255, 0.3)" 
                    strokeWidth="1.5" 
                  />

                  {/* Tiny blips on borders */}
                  <circle cx={radius} cy={radius - normalizedRadius} r="1.5" fill="#EF4444" />
                </svg>

                {/* Score labels */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#fff', lineHeight: 1 }}>
                    {visualRiskVal}%
                  </span>
                  <span style={{ fontSize: '9px', color: 'var(--text-gray)', letterSpacing: '0.8px', textTransform: 'uppercase', marginTop: '4px' }}>
                    Risk Level
                  </span>
                </div>

              </div>

            </div>

          </div>

          {/* Risk Factors breakdown */}
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontWeight: 700, letterSpacing: '0.5px' }}>THREAT CLASSIFICATIONS</span>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-gray)' }}>
                <Activity size={10} style={{ color: 'var(--primary-blue)' }} /> Telemetry Overloads
              </span>
              <span style={{ fontWeight: 600, color: zones.some(z => z.sensors.temperature > 85) ? 'var(--danger)' : 'var(--success)' }}>
                {zones.some(z => z.sensors.temperature > 85) ? 'WARNING' : 'NORMAL'}
              </span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-gray)' }}>
                <Flame size={10} style={{ color: 'var(--warning)' }} /> Lockout Audits
              </span>
              <span style={{ fontWeight: 600, color: alarms.some(a => a.message.includes('permit') && !a.acknowledged) ? 'var(--warning)' : 'var(--success)' }}>
                {alarms.some(a => a.message.includes('permit') && !a.acknowledged) ? 'PENDING' : 'SECURE'}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-gray)' }}>
                <Wind size={10} style={{ color: '#0096FF' }} /> Gas Plumes
              </span>
              <span style={{ fontWeight: 600, color: zones.some(z => z.sensors.gasLevel > 35) ? 'var(--danger)' : 'var(--success)' }}>
                {zones.some(z => z.sensors.gasLevel > 35) ? 'CRITICAL' : 'NOMINAL'}
              </span>
            </div>
          </div>

        </div>

        {/* Schematic Blueprint card */}
        <div className="glass-panel" style={{
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '420px'
        }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff' }}>INTERACTIVE SCHEMATIC BLUEPRINT</h2>
              <p style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Holographic model. Click a plant sector to inspect details.</p>
            </div>
            <div style={{ fontSize: '10px', display: 'flex', gap: '10px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span className="status-dot green" style={{ width: '6px', height: '6px' }}></span> Nominal</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span className="status-dot orange" style={{ width: '6px', height: '6px' }}></span> Warning</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span className="status-dot red" style={{ width: '6px', height: '6px' }}></span> Critical</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '16px', flex: 1 }}>
            
            {/* SVG Visualizer */}
            <div style={{
              background: 'rgba(5, 7, 12, 0.4)',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div className="camera-feed-scanline" style={{ opacity: 0.5 }}></div>
              <div className="camera-feed-grid"></div>

              <svg width="100%" height="100%" viewBox="0 0 400 300" style={{ maxWidth: '100%', maxHeight: '100%' }}>
                <path d="M 100,80 L 300,80 L 300,220 L 100,220 Z" fill="none" stroke="rgba(0,150,255,0.08)" strokeWidth="3" />
                <path d="M 200,80 L 200,220" fill="none" stroke="rgba(0,150,255,0.08)" strokeWidth="1" strokeDasharray="3,3" />

                {/* ZONE A: Reactor Furnaces (Top-Left) */}
                <g onClick={() => setSelectedZoneId('zone_a')} style={{ cursor: 'pointer' }}>
                  <rect 
                    x="20" y="20" width="160" height="100" rx="8" 
                    fill={selectedZoneId === 'zone_a' ? 'rgba(108, 92, 231, 0.12)' : 'rgba(15,23,42,0.6)'} 
                    stroke={selectedZoneId === 'zone_a' ? 'var(--primary-purple)' : getRiskColor(zones.find(z => z.id === 'zone_a')?.riskLevel || 'NOMINAL')} 
                    strokeWidth={selectedZoneId === 'zone_a' ? 2 : 1}
                  />
                  <text x="30" y="42" fill="#fff" fontSize="11" fontWeight="700">REACTOR A</text>
                  <circle cx="160" cy="38" r="3.5" fill={getRiskColor(zones.find(z => z.id === 'zone_a')?.riskLevel || 'NOMINAL')} className="status-dot active" />
                  <circle cx="50" cy="80" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 1.5s infinite' }} />
                  <circle cx="80" cy="90" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 2s infinite' }} />
                </g>

                {/* ZONE B: Chemical Storage (Top-Right) */}
                <g onClick={() => setSelectedZoneId('zone_b')} style={{ cursor: 'pointer' }}>
                  <rect 
                    x="210" y="20" width="170" height="100" rx="8"
                    fill={selectedZoneId === 'zone_b' ? 'rgba(108, 92, 231, 0.12)' : 'rgba(15,23,42,0.6)'}
                    stroke={selectedZoneId === 'zone_b' ? 'var(--primary-purple)' : getRiskColor(zones.find(z => z.id === 'zone_b')?.riskLevel || 'NOMINAL')}
                    strokeWidth={selectedZoneId === 'zone_b' ? 2 : 1}
                  />
                  <text x="220" y="42" fill="#fff" fontSize="11" fontWeight="700">CHEM STORAGE B</text>
                  <circle cx="360" cy="38" r="3.5" fill={getRiskColor(zones.find(z => z.id === 'zone_b')?.riskLevel || 'NOMINAL')} />
                  <circle cx="260" cy="80" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 1.2s infinite' }} />
                </g>

                {/* ZONE C: Logistics & Loading (Bottom-Left) */}
                <g onClick={() => setSelectedZoneId('zone_c')} style={{ cursor: 'pointer' }}>
                  <rect 
                    x="20" y="150" width="160" height="120" rx="8"
                    fill={selectedZoneId === 'zone_c' ? 'rgba(108, 92, 231, 0.12)' : 'rgba(15,23,42,0.6)'}
                    stroke={selectedZoneId === 'zone_c' ? 'var(--primary-purple)' : getRiskColor(zones.find(z => z.id === 'zone_c')?.riskLevel || 'NOMINAL')}
                    strokeWidth={selectedZoneId === 'zone_c' ? 2 : 1}
                  />
                  <text x="30" y="172" fill="#fff" fontSize="11" fontWeight="700">LOGISTICS C</text>
                  <circle cx="160" cy="168" r="3.5" fill={getRiskColor(zones.find(z => z.id === 'zone_c')?.riskLevel || 'NOMINAL')} />
                  <circle cx="80" cy="210" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 1.8s infinite' }} />
                  <circle cx="110" cy="230" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 2.2s infinite' }} />
                </g>

                {/* ZONE D: Control Room & Power (Bottom-Right) */}
                <g onClick={() => setSelectedZoneId('zone_d')} style={{ cursor: 'pointer' }}>
                  <rect 
                    x="210" y="150" width="170" height="120" rx="8"
                    fill={selectedZoneId === 'zone_d' ? 'rgba(108, 92, 231, 0.12)' : 'rgba(15,23,42,0.6)'}
                    stroke={selectedZoneId === 'zone_d' ? 'var(--primary-purple)' : getRiskColor(zones.find(z => z.id === 'zone_d')?.riskLevel || 'NOMINAL')}
                    strokeWidth={selectedZoneId === 'zone_d' ? 2 : 1}
                  />
                  <text x="220" y="172" fill="#fff" fontSize="11" fontWeight="700">CONTROL ROOM D</text>
                  <circle cx="360" cy="168" r="3.5" fill={getRiskColor(zones.find(z => z.id === 'zone_d')?.riskLevel || 'NOMINAL')} />
                  <circle cx="280" cy="200" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 1s infinite' }} />
                  <circle cx="310" cy="210" r="2.5" fill="var(--primary-blue)" style={{ animation: 'pulseDot 2s infinite' }} />
                </g>
              </svg>

            </div>

            {/* Sidebar Details Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyItems: 'space-between', gap: '8px' }}>
              {selectedZone ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }}>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>{selectedZone.name}</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-gray)', display: 'block', marginTop: '2px', lineHeight: 1.3 }}>{selectedZone.description}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', background: 'rgba(0,0,0,0.15)', padding: '10px', borderRadius: '8px', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-gray)' }}>Zone Risk:</span>
                      <span style={{ fontWeight: 600, color: getRiskColor(selectedZone.riskLevel) }}>{selectedZone.riskScore}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-gray)' }}>Temp:</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{selectedZone.sensors.temperature}°C</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-gray)' }}>Gas H2S:</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{selectedZone.sensors.gasLevel} ppm</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-gray)' }}>Vibration:</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{selectedZone.sensors.vibration} Hz</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-gray)' }}>Pressure:</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{selectedZone.sensors.pressure} psi</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-gray)', textAlign: 'center', padding: '12px' }}>
                  <span style={{ fontSize: '11px', lineHeight: 1.4 }}>Select a zone on the blueprint layout to inspect live telemetry.</span>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* SECTION 3: Below Grid (Alerts, Timeline, Trend Chart, CCTV Canvas) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px'
      }} className="dashboard-grid">
        
        {/* 1. Critical Alerts Panel */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', minHeight: '260px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '12px', display: 'block' }}>Critical Alerts</span>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', flex: 1 }}>
            
            {/* Render actual unacknowledged critical or warning alarms dynamically */}
            {alarms.filter(a => !a.acknowledged && (a.type === 'CRITICAL' || a.type === 'WARNING')).length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-gray)', fontSize: '11px', textAlign: 'center', padding: '12px' }}>
                <CheckCircle2 size={22} color="var(--success)" style={{ marginBottom: '6px', opacity: 0.8 }} />
                <span>No active critical hazards. All systems nominal.</span>
              </div>
            ) : (
              alarms
                .filter(a => !a.acknowledged && (a.type === 'CRITICAL' || a.type === 'WARNING'))
                .slice(0, 3)
                .map(alarm => (
                  <div
                    key={alarm.id}
                    style={{
                      background: alarm.type === 'CRITICAL' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                      border: alarm.type === 'CRITICAL' ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(245, 158, 11, 0.2)',
                      borderRadius: '8px',
                      padding: '10px',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start'
                    }}
                  >
                    {alarm.type === 'CRITICAL' ? (
                      <ShieldAlert size={14} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    ) : (
                      <AlertTriangle size={14} color="var(--warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                          {alarm.type === 'CRITICAL' ? 'Critical Hazard' : 'Warning Alert'}
                        </span>
                        <button
                          onClick={() => onAcknowledgeAlarm(alarm.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--primary-blue)',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          ACK
                        </button>
                      </div>
                      <span style={{ fontSize: '10.5px', color: 'var(--text-gray)', display: 'block', marginTop: '2px', lineHeight: 1.3 }}>{alarm.message}</span>
                    </div>
                  </div>
                ))
            )}

          </div>
        </div>

        {/* 2. Recent Activity Timeline */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', minHeight: '260px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '12px', display: 'block' }}>Activity Timeline</span>
          
          <div className="timeline-wrapper" style={{ overflowY: 'auto', flex: 1 }}>
            
            <div className="timeline-entry">
              <div className="timeline-bullet" style={{ color: 'var(--primary-blue)' }}></div>
              <div style={{ paddingLeft: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#fff', display: 'block' }}>Core Vitals Sweep</span>
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>10:53:12 | Wearable sensors nominal.</span>
              </div>
            </div>

            <div className="timeline-entry">
              <div className="timeline-bullet" style={{ color: 'var(--primary-purple)' }}></div>
              <div style={{ paddingLeft: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#fff', display: 'block' }}>Permit Validated</span>
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>10:52:05 | PER-202 Hot Clearance active.</span>
              </div>
            </div>

            <div className="timeline-entry">
              <div className="timeline-bullet" style={{ color: 'var(--danger)' }}></div>
              <div style={{ paddingLeft: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#fff', display: 'block' }}>PPE Flag Detected</span>
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>10:48:40 | CCTV-01 vest omission logged.</span>
              </div>
            </div>

          </div>
        </div>

        {/* 3. Risk Trend Graph */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', minHeight: '260px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '12px', display: 'block' }}>24h Risk Trend</span>
          
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* Custom glowing SVG area chart */}
            <svg width="100%" height="100%" viewBox="0 0 160 100" style={{ overflow: 'visible' }}>
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary-purple)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--primary-purple)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="20" x2="160" y2="20" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
              <line x1="0" y1="50" x2="160" y2="50" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
              <line x1="0" y1="80" x2="160" y2="80" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />

              {/* Glowing Area under path */}
              <path 
                d="M 0,80 Q 20,40 40,65 T 80,30 T 120,70 T 160,25 L 160,95 L 0,95 Z" 
                fill="url(#trendGradient)" 
              />

              {/* Glowing Trend Line */}
              <path 
                d="M 0,80 Q 20,40 40,65 T 80,30 T 120,70 T 160,25" 
                fill="none" 
                stroke="var(--primary-purple)" 
                strokeWidth="1.5"
                filter="drop-shadow(0 0 4px var(--primary-purple))"
              />

              {/* Live Blip indicator */}
              <circle cx="160" cy="25" r="2.5" fill="#fff" />
              <circle cx="160" cy="25" r="5" fill="none" stroke="#fff" strokeWidth="1" style={{ animation: 'pulseDot 1.5s infinite' }} />
            </svg>

            {/* Float labels */}
            <span style={{ position: 'absolute', top: 0, left: 0, fontSize: '9px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>94%</span>
            <span style={{ position: 'absolute', bottom: 0, left: 0, fontSize: '9px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>12%</span>
          </div>
        </div>

        {/* 4. Live CCTV Preview */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', minHeight: '260px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '12px', display: 'block' }}>Live CCTV Preview</span>
          
          <div style={{ flex: 1, borderRadius: '8px', border: '1px solid var(--border-color)', overflow: 'hidden', background: '#05070c', display: 'flex', position: 'relative' }}>
            <canvas 
              ref={canvasRef} 
              width={240} 
              height={140} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '8px',
              padding: '2px 6px',
              background: 'rgba(0,0,0,0.6)',
              borderRadius: '4px',
              fontSize: '8px',
              color: 'var(--success)',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)'
            }}>
              CAM-01 FEED STABLE
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 4: Evacuation drill console quick actions */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            background: isEmergencyActive ? 'rgba(239,68,68,0.1)' : 'rgba(108,92,231,0.08)',
            border: isEmergencyActive ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(108,92,231,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <AlertTriangle size={16} color={isEmergencyActive ? 'var(--danger)' : 'var(--primary-purple)'} className={isEmergencyActive ? 'danger-glow-pulse' : ''} />
          </div>
          <div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#fff', display: 'block' }}>Enterprise Incident Siren Console</span>
            <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Initiate evacuation drills, mute system alarms, or reset the plant schematic sensors.</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onTriggerEmergency}
            className={`glow-btn danger`}
            style={{
              padding: '8px 16px',
              fontSize: '11px',
              fontWeight: 700,
              boxShadow: isEmergencyActive ? '0 0 10px var(--danger)' : 'none'
            }}
          >
            <Play size={12} />
            SIREN FIRE
          </button>
          
          {isEmergencyActive && (
            <button
              onClick={onMuteEmergency}
              className="glow-btn"
              style={{
                padding: '8px 16px',
                fontSize: '11px',
                borderColor: 'var(--text-gray)',
                background: 'rgba(255,255,255,0.03)'
              }}
            >
              <RotateCcw size={12} />
              RESET ALARMS
            </button>
          )}

          <button
            onClick={onAcknowledgeAll}
            className="glow-btn purple"
            style={{
              padding: '8px 16px',
              fontSize: '11px',
              fontWeight: 600
            }}
          >
            GLOBAL ACK
          </button>
        </div>
      </div>

    </div>
  );
};
