import React, { useState, useEffect } from 'react';
import { 
  Wind, 
  Thermometer,
  Users,
  FileCheck,
  Crosshair,
  Compass
} from 'lucide-react';
import type { Zone } from './CommandCenter';
import type { WorkerData, Permit } from './PermitsWorkers';

// Local types in case they aren't exported
interface LocalWorker {
  id: string;
  name: string;
  heartRate: number;
  bodyTemp: number;
  zone: string;
  ppeStatus: 'COMPLIANT' | 'VIOLATION';
  connection: 'ONLINE' | 'OFFLINE';
}

interface LocalPermit {
  id: string;
  type: string;
  zone: string;
  supervisor: string;
  expiresAt: string;
  status: 'VALID' | 'EXPIRED' | 'SUSPENDED';
}

interface SafetyHeatmapProps {
  zones: Zone[];
  isEmergencyActive: boolean;
  workers?: WorkerData[];
  permits?: Permit[];
}

export const SafetyHeatmap: React.FC<SafetyHeatmapProps> = ({ 
  zones, 
  isEmergencyActive,
  workers = [],
  permits = []
}) => {
  // Layer visibility controls
  const [showWorkers, setShowWorkers] = useState(true);
  const [showPermits, setShowPermits] = useState(true);
  const [showHazards, setShowHazards] = useState(true);
  const [showRiskBloom, setShowRiskBloom] = useState(true);

  // Selected zone in heatmap view
  const [selectedHeatzoneId, setSelectedHeatzoneId] = useState<string>('boiler');

  // Wind details for gas dispersion model
  const [windAngle, setWindAngle] = useState<number>(65); // degrees
  const [windSpeed, setWindSpeed] = useState<number>(14); // km/h

  // Hover states for tooltips
  const [hoveredWorker, setHoveredWorker] = useState<WorkerData | null>(null);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Mock initial permits and workers in case they are not supplied by parent
  const fallbackWorkers: LocalWorker[] = [
    { id: 'W-201', name: 'Marcus Chen', heartRate: 72, bodyTemp: 36.8, zone: 'Boiler Area', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-104', name: 'David Vance', heartRate: 85, bodyTemp: 37.1, zone: 'Turbine Hall', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-302', name: 'Sarah Jenkins', heartRate: 76, bodyTemp: 36.6, zone: 'Warehouse', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-210', name: 'Alex Mercer', heartRate: 68, bodyTemp: 36.7, zone: 'Control Room', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-185', name: 'Elena Rostova', heartRate: 98, bodyTemp: 37.5, zone: 'Boiler Area', ppeStatus: 'COMPLIANT', connection: 'ONLINE' }
  ];

  const fallbackPermits: LocalPermit[] = [
    { id: 'PER-202', type: 'HOT WORK', zone: 'Boiler Area', supervisor: 'A. Harrison', expiresAt: '16:30', status: 'VALID' },
    { id: 'PER-415', type: 'ELECTRICAL', zone: 'Control Room', supervisor: 'C. Finch', expiresAt: '18:00', status: 'VALID' }
  ];

  // Wind vector loop
  useEffect(() => {
    const timer = setInterval(() => {
      setWindAngle(prev => {
        const delta = (Math.random() - 0.5) * 12;
        return parseFloat((prev + delta).toFixed(1));
      });
      setWindSpeed(prev => {
        const delta = (Math.random() - 0.5) * 3;
        const speed = prev + delta;
        return speed < 4 ? 4 : speed > 28 ? 28 : parseFloat(speed.toFixed(1));
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Translate parent zone names to 5-zone model names
  const translateZoneName = (pZoneName: string) => {
    const name = pZoneName.toLowerCase();
    if (name.includes('zone a') || name.includes('reactor') || name.includes('boiler')) return 'Boiler Area';
    if (name.includes('zone b') || name.includes('chem') || name.includes('turbine')) return 'Turbine Hall';
    if (name.includes('zone c') || name.includes('logistics') || name.includes('warehouse')) return 'Warehouse';
    if (name.includes('zone d') || name.includes('control')) return 'Control Room';
    return 'Utility Area';
  };

  // Safe cast parent data to local zone models
  const getDynamicZoneRisk = (heatzoneId: string) => {
    let parentId = 'zone_d'; // default Control Room
    if (heatzoneId === 'boiler') parentId = 'zone_a';
    if (heatzoneId === 'turbine') parentId = 'zone_b';
    if (heatzoneId === 'warehouse') parentId = 'zone_c';
    if (heatzoneId === 'utility') parentId = 'zone_b'; // share gas leak state

    const parentZone = zones.find(z => z.id === parentId);
    if (!parentZone) return { score: 10, status: 'NOMINAL', temp: 25, gas: 2, vibe: 5, press: 14 };

    let score = parentZone.riskScore;
    if (heatzoneId === 'utility') score = Math.round(parentZone.riskScore * 0.8); // slight offset

    let status: 'NOMINAL' | 'WARNING' | 'CRITICAL';
    if (score > 65) status = 'CRITICAL';
    else if (score > 35) status = 'WARNING';
    else status = 'NOMINAL';

    return {
      score,
      status,
      temp: parentZone.sensors.temperature,
      gas: parentZone.sensors.gasLevel,
      vibe: parentZone.sensors.vibration,
      press: parentZone.sensors.pressure
    };
  };

  // Redesign 5 zones configuration
  const heatzones = [
    { 
      id: 'boiler', 
      name: 'Boiler Area', 
      desc: 'High pressure steam generator core & cooling valve manifold', 
      x: 30, y: 30, w: 180, h: 110,
      workerAnchorPoints: [{ x: 80, y: 70 }, { x: 130, y: 90 }]
    },
    { 
      id: 'turbine', 
      name: 'Turbine Hall', 
      desc: 'High velocity propulsion generator shafts & steam loops', 
      x: 230, y: 30, w: 230, h: 110,
      workerAnchorPoints: [{ x: 310, y: 60 }, { x: 380, y: 95 }]
    },
    { 
      id: 'control', 
      name: 'Control Room', 
      desc: 'Holographic monitoring computer grid & terminal banks', 
      x: 30, y: 160, w: 180, h: 150,
      workerAnchorPoints: [{ x: 90, y: 220 }, { x: 130, y: 250 }]
    },
    { 
      id: 'warehouse', 
      name: 'Warehouse', 
      desc: 'Storage racks, loading bays, cargo lifts & crane grids', 
      x: 230, y: 200, w: 230, h: 110,
      workerAnchorPoints: [{ x: 300, y: 250 }, { x: 360, y: 270 }]
    },
    { 
      id: 'utility', 
      name: 'Utility Area', 
      desc: 'Chemical distribution channels & auxiliary pumps', 
      x: 230, y: 160, w: 230, h: 30,
      workerAnchorPoints: [{ x: 260, y: 175 }, { x: 400, y: 175 }]
    }
  ];

  // Helper color map
  const getRiskColor = (score: number) => {
    if (score > 75 || isEmergencyActive) return '#EF4444'; // Critical
    if (score > 45) return '#F59E0B'; // High Risk
    if (score > 25) return '#FACC15'; // Medium Risk
    return '#22C55E'; // Low Risk
  };

  const getRiskStatusLabel = (score: number) => {
    if (score > 75 || isEmergencyActive) return 'CRITICAL RISK';
    if (score > 45) return 'HIGH RISK';
    if (score > 25) return 'MEDIUM RISK';
    return 'LOW RISK';
  };

  // Map parent workers to local zones
  const mappedWorkers = workers.length > 0 ? workers.map(w => ({
    ...w,
    zone: translateZoneName(w.zone)
  })) : fallbackWorkers as WorkerData[];

  const mappedPermits = permits.length > 0 ? permits.map(p => ({
    ...p,
    zone: translateZoneName(p.zone)
  })) : fallbackPermits as Permit[];

  const selectedZoneData = heatzones.find(hz => hz.id === selectedHeatzoneId) || heatzones[0];
  const selectedZoneRisk = getDynamicZoneRisk(selectedZoneData.id);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '20px' }} className="dashboard-grid">
      
      {/* 1. Holographic Heatmap Canvas */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '520px' }}>
        
        {/* Header Block */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Compass size={18} style={{ color: 'var(--primary-purple)' }} />
              TACTICAL SAFETY HEATMAP
            </h2>
            <p style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
              Military-grade facility blueprint displaying thermal runaways, gas plumes, permits, and active worker wearable coordinates.
            </p>
          </div>

          {/* Interactive Layer Checkboxes */}
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', cursor: 'pointer', color: showWorkers ? '#fff' : 'var(--text-gray)' }}>
              <input 
                type="checkbox" 
                checked={showWorkers} 
                onChange={(e) => setShowWorkers(e.target.checked)} 
                style={{ accentColor: 'var(--primary-purple)' }}
              />
              Workers
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', cursor: 'pointer', color: showPermits ? '#fff' : 'var(--text-gray)' }}>
              <input 
                type="checkbox" 
                checked={showPermits} 
                onChange={(e) => setShowPermits(e.target.checked)}
                style={{ accentColor: 'var(--primary-purple)' }}
              />
              Permits
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', cursor: 'pointer', color: showHazards ? '#fff' : 'var(--text-gray)' }}>
              <input 
                type="checkbox" 
                checked={showHazards} 
                onChange={(e) => setShowHazards(e.target.checked)}
                style={{ accentColor: 'var(--primary-purple)' }}
              />
              Hazards
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', cursor: 'pointer', color: showRiskBloom ? '#fff' : 'var(--text-gray)' }}>
              <input 
                type="checkbox" 
                checked={showRiskBloom} 
                onChange={(e) => setShowRiskBloom(e.target.checked)}
                style={{ accentColor: 'var(--primary-purple)' }}
              />
              Risk Bloom
            </label>

          </div>
        </div>

        {/* Blueprint Radar View */}
        <div style={{
          flex: 1,
          background: '#05070d',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}>
          {/* Radar grids */}
          <div className="camera-feed-scanline" style={{ opacity: 0.3 }}></div>
          <div className="camera-feed-grid"></div>

          {/* Compass Dial Indicator (Military overlay) */}
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            border: '1px solid rgba(255,255,255,0.03)',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '7px',
            color: 'var(--text-gray)'
          }}>
            <Crosshair size={14} style={{ color: 'rgba(255,255,255,0.08)' }} />
          </div>

          <div style={{ position: 'absolute', top: '12px', right: '12px', fontSize: '8px', fontFamily: 'var(--font-mono)', color: 'var(--text-gray)' }}>
            LAT: 34° 01' 58" N<br />
            LNG: 118° 14' 37" W
          </div>

          {/* Main Visual SVG Map */}
          <svg width="100%" height="100%" viewBox="0 0 500 350" style={{ maxWidth: '100%', maxHeight: '100%', overflow: 'visible' }}>
            
            {/* Definitions for gradients and patterns */}
            <defs>
              {/* Pattern for Active Permit boundaries */}
              <pattern id="permitHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(0,150,255,0.15)" strokeWidth="1.5" />
              </pattern>

              {/* Plume gradients */}
              <linearGradient id="boilerHeatGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.45" />
                <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.15" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="turbineVibeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FACC15" stopOpacity="0.35" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </linearGradient>

              {/* Utility Plume direction */}
              <linearGradient id="utilityGasGrad" x1="0" y1="0" x2={Math.cos(windAngle * Math.PI / 180)} y2={Math.sin(windAngle * Math.PI / 180)}>
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.5" />
                <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.2" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Radar diagnostic rings */}
            <circle cx="250" cy="175" r="160" fill="none" stroke="rgba(255,255,255,0.015)" strokeWidth="1" strokeDasharray="3,3" />
            <circle cx="250" cy="175" r="90" fill="none" stroke="rgba(255,255,255,0.015)" strokeWidth="1" strokeDasharray="3,3" />

            {/* 1. Risk Bloom (Thermal / Gradient fills) */}
            {showRiskBloom && heatzones.map(hz => {
              const r = getDynamicZoneRisk(hz.id);
              return (
                <rect 
                  key={`bloom-${hz.id}`}
                  x={hz.x} y={hz.y} width={hz.w} height={hz.h} rx="8"
                  fill={getRiskColor(r.score)}
                  opacity="0.04"
                  pointerEvents="none"
                />
              );
            })}

            {/* 2. active Permit crosshatching patterns */}
            {showPermits && heatzones.map(hz => {
              const hasActivePermit = mappedPermits.some(p => p.zone === hz.name && p.status === 'VALID');
              if (!hasActivePermit) return null;
              return (
                <rect 
                  key={`permit-${hz.id}`}
                  x={hz.x + 4} y={hz.y + 4} width={hz.w - 8} height={hz.h - 8} rx="6"
                  fill="url(#permitHatch)"
                  stroke="rgba(0,150,255,0.3)"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                  pointerEvents="none"
                />
              );
            })}

            {/* 3. Hazard Zones (Glows / Plumes) */}
            {showHazards && (
              <g>
                {/* Boiler Area Heat Bloom */}
                <circle cx="120" cy="85" r="60" fill="url(#boilerHeatGrad)" pointerEvents="none" />

                {/* Turbine Hall Vibration Ripple */}
                <circle cx="345" cy="85" r="50" fill="url(#turbineVibeGrad)" pointerEvents="none" />
                <circle cx="345" cy="85" r="45" fill="none" stroke="rgba(250,204,21,0.2)" strokeWidth="1.5" style={{ animation: 'pulseDot 1.8s infinite' }} pointerEvents="none" />

                {/* Utility Area gas Plume directed by wind vector */}
                <path 
                  d={`M 310,175 Q ${310 + Math.cos(windAngle * Math.PI / 180) * 80},${175 + Math.sin(windAngle * Math.PI / 180) * 80} ${310 + Math.cos(windAngle * Math.PI / 180) * 140},${175 + Math.sin(windAngle * Math.PI / 180) * 140}`}
                  fill="none"
                  stroke="url(#utilityGasGrad)"
                  strokeWidth={16 + (windSpeed * 0.8)}
                  strokeLinecap="round"
                  style={{ transition: 'all 1.5s ease', opacity: 0.7 }}
                  pointerEvents="none"
                />
              </g>
            )}

            {/* 4. Structural outlines for the 5 zones */}
            {heatzones.map(hz => {
              const r = getDynamicZoneRisk(hz.id);
              const isSelected = selectedHeatzoneId === hz.id;
              return (
                <g 
                  key={hz.id}
                  onClick={() => setSelectedHeatzoneId(hz.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Outer boundary */}
                  <rect 
                    x={hz.x} y={hz.y} width={hz.w} height={hz.h} rx="8"
                    fill="transparent"
                    stroke={isSelected ? 'var(--primary-purple)' : 'rgba(255,255,255,0.06)'}
                    strokeWidth={isSelected ? 2 : 1}
                  />

                  {/* Tiny diagnostic corner notches */}
                  <path d={`M ${hz.x} ${hz.y+12} L ${hz.x} ${hz.y} L ${hz.x+12} ${hz.y}`} fill="none" stroke={getRiskColor(r.score)} strokeWidth="1.5" />
                  <path d={`M ${hz.x+hz.w-12} ${hz.y} L ${hz.x+hz.w} ${hz.y} L ${hz.x+hz.w} ${hz.y+12}`} fill="none" stroke={getRiskColor(r.score)} strokeWidth="1.5" />

                  {/* Zone text labels */}
                  <text 
                    x={hz.x + 12} y={hz.y + 22} 
                    fill="#fff" fontSize="10" fontWeight="700" 
                    letterSpacing="0.8px" style={{ textTransform: 'uppercase' }}
                  >
                    {hz.name}
                  </text>

                  {/* Zone Risk percentage pill */}
                  <rect 
                    x={hz.x + hz.w - 48} y={hz.y + 10} width="36" height="15" rx="3"
                    fill="rgba(0,0,0,0.4)"
                    stroke={getRiskColor(r.score)}
                    strokeWidth="0.5"
                  />
                  <text 
                    x={hz.x + hz.w - 30} y={hz.y + 21} 
                    fill={getRiskColor(r.score)} fontSize="8" fontWeight="800"
                    textAnchor="middle" fontFamily="var(--font-mono)"
                  >
                    {r.score}%
                  </text>
                </g>
              );
            })}

            {/* 5. Worker Locations dots & interaction */}
            {showWorkers && mappedWorkers.map((worker, index) => {
              // Find matching zone coordinate anchor points
              const hz = heatzones.find(h => h.name === worker.zone);
              if (!hz) return null;
              
              // Select coordinate based on index to spread worker positions
              const anchor = hz.workerAnchorPoints[index % hz.workerAnchorPoints.length] || { x: hz.x + hz.w / 2, y: hz.y + hz.h / 2 };

              const isViolating = worker.ppeStatus === 'VIOLATION';
              const dotColor = isViolating ? 'var(--danger)' : 'var(--primary-blue)';

              return (
                <g 
                  key={worker.id}
                  onMouseEnter={() => {
                    setHoveredWorker(worker);
                    setHoverCoords({ x: anchor.x - 70, y: anchor.y - 75 });
                  }}
                  onMouseLeave={() => setHoveredWorker(null)}
                  style={{ cursor: 'help' }}
                >
                  {/* Glowing pulse ring */}
                  <circle 
                    cx={anchor.x} cy={anchor.y} r="8" 
                    fill="none" stroke={dotColor} strokeWidth="1" 
                    style={{ animation: 'pulseDot 1.5s infinite', opacity: 0.6 }} 
                  />
                  {/* Solid core indicator */}
                  <circle cx={anchor.x} cy={anchor.y} r="3" fill={dotColor} />

                  {/* Initials label tag */}
                  <text 
                    x={anchor.x} y={anchor.y - 6} 
                    fill="var(--text-gray)" fontSize="7" fontWeight="600" 
                    textAnchor="middle" fontFamily="var(--font-mono)"
                  >
                    {worker.name.split(' ').map(n=>n[0]).join('')}
                  </text>
                </g>
              );
            })}

            {/* Hover Tooltip Rendered inside SVG structure to guarantee viewport alignment */}
            {hoveredWorker && (
              <g transform={`translate(${hoverCoords.x}, ${hoverCoords.y})`}>
                <rect 
                  width="140" height="65" rx="6" 
                  fill="#0F172A" stroke="var(--primary-purple)" strokeWidth="1"
                  filter="drop-shadow(0 4px 10px rgba(0,0,0,0.5))"
                />
                <text x="10" y="16" fill="#fff" fontSize="9.5" fontWeight="700">{hoveredWorker.name}</text>
                <text x="10" y="28" fill="var(--text-gray)" fontSize="8">ID: {hoveredWorker.id} | {hoveredWorker.zone}</text>
                <text x="10" y="42" fill="var(--text-gray)" fontSize="8">Vitals: {hoveredWorker.heartRate} bpm | {hoveredWorker.bodyTemp}°C</text>
                <text 
                  x="10" y="54" 
                  fill={hoveredWorker.ppeStatus === 'VIOLATION' ? 'var(--danger)' : 'var(--success)'} 
                  fontSize="8" fontWeight="700"
                >
                  PPE: {hoveredWorker.ppeStatus}
                </text>
              </g>
            )}

          </svg>
        </div>

      </div>

      {/* 2. Dispersion & Atmospheric Telemetry Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Atmospherics panel */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Wind size={16} style={{ color: 'var(--primary-blue)' }} />
            RADAR CONTROL
          </h2>
          <p style={{ fontSize: '11px', color: 'var(--text-gray)', lineHeight: 1.3 }}>
            Simulation variables tracking micro-climate atmospheric changes inside smelting chambers.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(0,0,0,0.2)', padding: '14px', borderRadius: '10px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Wind Angle:</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: '#fff' }}>{windAngle}°</span>
              </div>
              <input 
                type="range" min="0" max="360" 
                value={Math.round(windAngle)}
                onChange={(e) => setWindAngle(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary-blue)', height: '4px' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Wind Speed:</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)', color: '#fff' }}>{windSpeed} km/h</span>
              </div>
              <input 
                type="range" min="2" max="40" 
                value={Math.round(windSpeed)}
                onChange={(e) => setWindSpeed(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary-blue)', height: '4px' }}
              />
            </div>
          </div>
        </div>

        {/* Selected zone diagnostic readout */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Thermometer size={16} style={{ color: 'var(--warning)' }} />
            ZONE ANALYTICS
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff', display: 'block' }}>{selectedZoneData.name}</span>
              <span style={{ fontSize: '10.5px', color: 'var(--text-gray)', display: 'block', marginTop: '2px', lineHeight: 1.3 }}>{selectedZoneData.desc}</span>
            </div>

            <div style={{
              background: getRiskColor(selectedZoneRisk.score) + '15',
              border: '1px solid ' + getRiskColor(selectedZoneRisk.score) + '30',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginTop: '6px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Risk Rating:</span>
                <span style={{ fontWeight: 800, color: getRiskColor(selectedZoneRisk.score) }}>{selectedZoneRisk.score}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Status Level:</span>
                <span style={{ fontWeight: 700, color: getRiskColor(selectedZoneRisk.score) }}>{getRiskStatusLabel(selectedZoneRisk.score)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', marginTop: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Ambient Temp:</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{selectedZoneRisk.temp}°C</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>H2S gas:</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{selectedZoneRisk.gas} ppm</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Vibrations:</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{selectedZoneRisk.vibe} Hz</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-gray)' }}>Pressure:</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{selectedZoneRisk.press} psi</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontWeight: 700, letterSpacing: '0.5px' }}>OFFICER COMPLIANCE AUDITS</span>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
                <FileCheck size={12} color="var(--success)" />
                <span>Active Permits: <b>{mappedPermits.filter(p => p.zone === selectedZoneData.name && p.status === 'VALID').length}</b></span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
                <Users size={12} color="var(--primary-blue)" />
                <span>Workers Tracked: <b>{mappedWorkers.filter(w => w.zone === selectedZoneData.name).length}</b></span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
