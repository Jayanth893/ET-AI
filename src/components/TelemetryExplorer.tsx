import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Thermometer, 
  Wind, 
  Activity, 
  Settings2,
  BellRing
} from 'lucide-react';
import type { Zone } from './CommandCenter';

interface TelemetryExplorerProps {
  zones: Zone[];
  tempThreshold: number;
  gasThreshold: number;
  vibeThreshold: number;
  pressThreshold: number;
  setTempThreshold: (val: number) => void;
  setGasThreshold: (val: number) => void;
  setVibeThreshold: (val: number) => void;
  setPressThreshold: (val: number) => void;
}

interface ChartPoint {
  time: string;
  value: number;
}

export const TelemetryExplorer: React.FC<TelemetryExplorerProps> = ({
  zones,
  tempThreshold,
  gasThreshold,
  vibeThreshold,
  pressThreshold,
  setTempThreshold,
  setGasThreshold,
  setVibeThreshold,
  setPressThreshold
}) => {
  const [selectedMetric, setSelectedMetric] = useState<'temperature' | 'gasLevel' | 'vibration' | 'pressure'>('temperature');
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [historicalData, setHistoricalData] = useState<Record<string, ChartPoint[]>>(() => {
    const generateInitHistory = (base: number, variance: number): ChartPoint[] => {
      const points: ChartPoint[] = [];
      const now = new Date();
      for (let i = 19; i >= 0; i--) {
        const timePoint = new Date(now.getTime() - i * 5000);
        const timeStr = timePoint.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        points.push({
          time: timeStr,
          value: parseFloat((base + (Math.random() - 0.5) * variance).toFixed(1))
        });
      }
      return points;
    };

    return {
      temperature: generateInitHistory(65, 15),
      gasLevel: generateInitHistory(18, 8),
      vibration: generateInitHistory(42, 10),
      pressure: generateInitHistory(88, 12)
    };
  });

  // Sync historical data with live simulation updates
  useEffect(() => {
    const timer = setInterval(() => {
      setHistoricalData(prev => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        
        // Calculate average values from zones for 'all', or get specific zone values
        const getVal = (metric: 'temperature' | 'gasLevel' | 'vibration' | 'pressure') => {
          if (selectedZone === 'all') {
            const sum = zones.reduce((acc, z) => acc + z.sensors[metric], 0);
            return parseFloat((sum / zones.length).toFixed(1));
          } else {
            const zone = zones.find(z => z.id === selectedZone);
            return zone ? zone.sensors[metric] : 0;
          }
        };

        return {
          temperature: [...prev.temperature.slice(1), { time: timeStr, value: getVal('temperature') }],
          gasLevel: [...prev.gasLevel.slice(1), { time: timeStr, value: getVal('gasLevel') }],
          vibration: [...prev.vibration.slice(1), { time: timeStr, value: getVal('vibration') }],
          pressure: [...prev.pressure.slice(1), { time: timeStr, value: getVal('pressure') }]
        };
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [zones, selectedZone]);

  const activeHistory = historicalData[selectedMetric] || [];

  // Helper values for active metric
  const getMetricInfo = () => {
    switch (selectedMetric) {
      case 'temperature':
        return {
          title: 'Reactor Core Temperature',
          unit: '°C',
          icon: Thermometer,
          color: 'var(--danger)',
          threshold: tempThreshold,
          setThreshold: setTempThreshold,
          min: 40,
          max: 120,
          desc: 'Primary core heat. Exceeding threshold triggers coolant backup.'
        };
      case 'gasLevel':
        return {
          title: 'H2S Gas Concentration',
          unit: 'ppm',
          icon: Wind,
          color: 'var(--warning)',
          threshold: gasThreshold,
          setThreshold: setGasThreshold,
          min: 5,
          max: 50,
          desc: 'Toxic gas presence. Exceeding triggers sector evacuation alarm.'
        };
      case 'vibration':
        return {
          title: 'Turbine Vibration Frequency',
          unit: 'Hz',
          icon: Activity,
          color: 'var(--primary-purple)',
          threshold: vibeThreshold,
          setThreshold: setVibeThreshold,
          min: 20,
          max: 80,
          desc: 'Bearing vibration telemetry. Exceeding triggers auto shutdown lock.'
        };
      default:
        return {
          title: 'Hydraulic System Pressure',
          unit: 'psi',
          icon: TrendingUp,
          color: 'var(--primary-blue)',
          threshold: pressThreshold,
          setThreshold: setPressThreshold,
          min: 60,
          max: 150,
          desc: 'Pipe pressure metrics. Exceeding indicates pipe leak risk.'
        };
    }
  };

  const metricInfo = getMetricInfo();

  // Mini sparkline components
  const renderSparkline = (data: ChartPoint[], stroke: string) => {
    if (data.length === 0) return null;
    const width = 120;
    const height = 30;
    const minVal = Math.min(...data.map(p => p.value)) * 0.95;
    const maxVal = Math.max(...data.map(p => p.value)) * 1.05;
    const range = maxVal - minVal || 1;

    const points = data.map((p, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((p.value - minVal) / range) * height;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width={width} height={height}>
        <polyline fill="none" stroke={stroke} strokeWidth="1.5" points={points} />
      </svg>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Sparkline cards grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px'
      }} className="dashboard-grid">
        
        {/* Core Temperature widget */}
        <div 
          onClick={() => setSelectedMetric('temperature')}
          className="glass-panel interactive"
          style={{
            padding: '16px',
            cursor: 'pointer',
            borderWidth: selectedMetric === 'temperature' ? '1.5px' : '1px',
            borderColor: selectedMetric === 'temperature' ? 'var(--danger)' : 'var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, letterSpacing: '0.5px' }}>TEMPERATURE</span>
            <Thermometer size={14} style={{ color: 'var(--danger)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <span style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {historicalData.temperature[historicalData.temperature.length - 1]?.value || 0}°C
              </span>
              <span style={{ fontSize: '10px', color: 'var(--success)', display: 'block' }}>UCL Limit: {tempThreshold}°C</span>
            </div>
            {renderSparkline(historicalData.temperature, 'var(--danger)')}
          </div>
        </div>

        {/* Gas Levels widget */}
        <div 
          onClick={() => setSelectedMetric('gasLevel')}
          className="glass-panel interactive"
          style={{
            padding: '16px',
            cursor: 'pointer',
            borderWidth: selectedMetric === 'gasLevel' ? '1.5px' : '1px',
            borderColor: selectedMetric === 'gasLevel' ? 'var(--warning)' : 'var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, letterSpacing: '0.5px' }}>GAS LEVELS</span>
            <Wind size={14} style={{ color: 'var(--warning)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <span style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {historicalData.gasLevel[historicalData.gasLevel.length - 1]?.value || 0} ppm
              </span>
              <span style={{ fontSize: '10px', color: 'var(--success)', display: 'block' }}>UCL Limit: {gasThreshold} ppm</span>
            </div>
            {renderSparkline(historicalData.gasLevel, 'var(--warning)')}
          </div>
        </div>

        {/* Turbine Vibration widget */}
        <div 
          onClick={() => setSelectedMetric('vibration')}
          className="glass-panel interactive"
          style={{
            padding: '16px',
            cursor: 'pointer',
            borderWidth: selectedMetric === 'vibration' ? '1.5px' : '1px',
            borderColor: selectedMetric === 'vibration' ? 'var(--primary-purple)' : 'var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, letterSpacing: '0.5px' }}>VIBRATION</span>
            <Activity size={14} style={{ color: 'var(--primary-purple)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <span style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {historicalData.vibration[historicalData.vibration.length - 1]?.value || 0} Hz
              </span>
              <span style={{ fontSize: '10px', color: 'var(--success)', display: 'block' }}>UCL Limit: {vibeThreshold} Hz</span>
            </div>
            {renderSparkline(historicalData.vibration, 'var(--primary-purple)')}
          </div>
        </div>

        {/* Hydraulic Pressure widget */}
        <div 
          onClick={() => setSelectedMetric('pressure')}
          className="glass-panel interactive"
          style={{
            padding: '16px',
            cursor: 'pointer',
            borderWidth: selectedMetric === 'pressure' ? '1.5px' : '1px',
            borderColor: selectedMetric === 'pressure' ? 'var(--primary-blue)' : 'var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, letterSpacing: '0.5px' }}>PRESSURE</span>
            <TrendingUp size={14} style={{ color: 'var(--primary-blue)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <span style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                {historicalData.pressure[historicalData.pressure.length - 1]?.value || 0} psi
              </span>
              <span style={{ fontSize: '10px', color: 'var(--success)', display: 'block' }}>UCL Limit: {pressThreshold} psi</span>
            </div>
            {renderSparkline(historicalData.pressure, 'var(--primary-blue)')}
          </div>
        </div>

      </div>

      {/* Main Graph panel and Config sidebar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '3fr 1fr',
        gap: '20px'
      }} className="dashboard-grid">
        
        {/* Glowing Main SVG Line Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '420px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', textTransform: 'uppercase' }}>
                {metricInfo.title} Time Series
              </h2>
              <p style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Historical values updated every 3s. Double glow rendering represents radar density.</p>
            </div>

            {/* Zone filter controls */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setSelectedZone('all')}
                style={{
                  background: selectedZone === 'all' ? 'rgba(0,150,255,0.1)' : 'transparent',
                  color: selectedZone === 'all' ? 'var(--primary-blue)' : 'var(--text-gray)',
                  border: '1px solid ' + (selectedZone === 'all' ? 'var(--primary-blue)' : 'var(--border-color)'),
                  padding: '4px 10px', fontSize: '11px', borderRadius: '4px', cursor: 'pointer'
                }}
              >
                Global Avg
              </button>
              {zones.map(z => (
                <button
                  key={z.id}
                  onClick={() => setSelectedZone(z.id)}
                  style={{
                    background: selectedZone === z.id ? 'rgba(0,150,255,0.1)' : 'transparent',
                    color: selectedZone === z.id ? 'var(--primary-blue)' : 'var(--text-gray)',
                    border: '1px solid ' + (selectedZone === z.id ? 'var(--primary-blue)' : 'var(--border-color)'),
                    padding: '4px 10px', fontSize: '11px', borderRadius: '4px', cursor: 'pointer'
                  }}
                >
                  {z.name.split(':')[0]}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative' }}>
            {/* Draw glowing graph */}
            <InteractiveChart 
              data={activeHistory} 
              metricColor={metricInfo.color} 
              threshold={metricInfo.threshold} 
              unit={metricInfo.unit}
            />
          </div>
        </div>

        {/* Configuration Limits Sidebar */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings2 size={16} style={{ color: 'var(--primary-purple)' }} />
            THRESHOLD LIMITS
          </h2>
          <p style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
            Configure the Upper Control Limit (UCL) for industrial sensors. Exceeding triggers alarm states.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, justifyContent: 'center' }}>
            {/* Temp Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Temperature Limit:</span>
                <span style={{ fontWeight: 600, color: 'var(--danger)' }}>{tempThreshold}°C</span>
              </div>
              <input 
                type="range" 
                min="70" 
                max="110" 
                value={tempThreshold}
                onChange={(e) => setTempThreshold(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--danger)' }} 
              />
            </div>

            {/* Gas Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>H2S Gas Limit:</span>
                <span style={{ fontWeight: 600, color: 'var(--warning)' }}>{gasThreshold} ppm</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="45" 
                value={gasThreshold}
                onChange={(e) => setGasThreshold(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--warning)' }} 
              />
            </div>

            {/* Vibration Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Turbine Vibe Limit:</span>
                <span style={{ fontWeight: 600, color: 'var(--primary-purple)' }}>{vibeThreshold} Hz</span>
              </div>
              <input 
                type="range" 
                min="45" 
                max="75" 
                value={vibeThreshold}
                onChange={(e) => setVibeThreshold(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary-purple)' }} 
              />
            </div>

            {/* Pressure Slider */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-gray)' }}>Hydraulic Press Limit:</span>
                <span style={{ fontWeight: 600, color: 'var(--primary-blue)' }}>{pressThreshold} psi</span>
              </div>
              <input 
                type="range" 
                min="90" 
                max="135" 
                value={pressThreshold}
                onChange={(e) => setPressThreshold(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary-blue)' }} 
              />
            </div>
          </div>

          <div style={{
            background: 'rgba(108, 92, 231, 0.05)',
            border: '1px solid rgba(108, 92, 231, 0.15)',
            padding: '12px',
            borderRadius: '8px',
            fontSize: '11px',
            color: 'var(--text-gray)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <BellRing size={16} style={{ color: 'var(--primary-purple)', flexShrink: 0 }} />
            <span>AI automatically recommends limits using 30-day baseline operations metrics. Modify only during override protocols.</span>
          </div>
        </div>

      </div>

    </div>
  );
};

// Custom interactive SVG chart with hover trackers and neon glow
interface InteractiveChartProps {
  data: ChartPoint[];
  metricColor: string;
  threshold: number;
  unit: string;
}

const InteractiveChart: React.FC<InteractiveChartProps> = ({ data, metricColor, threshold, unit }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (data.length === 0) return null;

  const width = 800;
  const height = 300;
  const paddingX = 40;
  const paddingY = 30;

  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  // Find min/max values
  const values = data.map(p => p.value);
  const minVal = Math.min(...values, threshold) * 0.9;
  const maxVal = Math.max(...values, threshold) * 1.1;
  const range = maxVal - minVal || 1;

  // Scale coordinates helper
  const getCoords = (idx: number, val: number) => {
    const x = paddingX + (idx / (data.length - 1)) * chartW;
    const y = paddingY + chartH - ((val - minVal) / range) * chartH;
    return { x, y };
  };

  // Build line path
  const linePoints = data.map((p, idx) => {
    const { x, y } = getCoords(idx, p.value);
    return `${x},${y}`;
  });

  const pathD = `M ${linePoints.join(' L ')}`;

  // Build area path
  const startCoords = getCoords(0, minVal);
  const endCoords = getCoords(data.length - 1, minVal);
  const areaD = `${pathD} L ${endCoords.x},${endCoords.y} L ${startCoords.x},${startCoords.y} Z`;

  // Threshold Y coordinate
  const thresholdY = getCoords(0, threshold).y;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <svg 
        width="100%" 
        height="100%" 
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: 'visible' }}
        onMouseLeave={() => setHoverIndex(null)}
      >
        <defs>
          {/* Custom neon blur filter */}
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          
          {/* Area gradient */}
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={metricColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={metricColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* 1. Draw Grid lines */}
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const val = minVal + ratio * range;
          const y = paddingY + chartH - ratio * chartH;
          return (
            <g key={idx}>
              <line x1={paddingX} y1={y} x2={width - paddingX} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
              <text x={paddingX - 10} y={y + 4} fill="var(--text-gray)" fontSize="10" fontFamily="var(--font-mono)" textAnchor="end">
                {Math.round(val)}
              </text>
            </g>
          );
        })}

        {/* 2. Threshold Limit line (UCL) */}
        <line 
          x1={paddingX} y1={thresholdY} x2={width - paddingX} y2={thresholdY} 
          stroke="var(--danger)" strokeWidth="1.5" strokeDasharray="6,3"
        />
        <text 
          x={width - paddingX + 5} y={thresholdY + 3} 
          fill="var(--danger)" fontSize="9" fontWeight="700" fontFamily="var(--font-mono)"
        >
          UCL: {threshold}
        </text>

        {/* 3. Draw Area & Line Paths */}
        <path d={areaD} fill="url(#areaGradient)" />
        
        <path 
          d={pathD} 
          fill="none" 
          stroke={metricColor} 
          strokeWidth="2.5" 
          filter="url(#neonGlow)"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 4. Mouse Interactive tracking areas */}
        {data.map((p, idx) => {
          const { x, y } = getCoords(idx, p.value);
          const isAboveUcl = p.value > threshold;
          
          return (
            <g key={idx}>
              {/* Hotspots for hover */}
              <circle 
                cx={x} cy={y} r="12" 
                fill="transparent" 
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() => setHoverIndex(idx)}
              />

              {/* Glowing anchor dots */}
              <circle 
                cx={x} cy={y} r={hoverIndex === idx ? "5" : "3"} 
                fill={isAboveUcl ? 'var(--danger)' : metricColor}
                stroke="#fff"
                strokeWidth={hoverIndex === idx ? 1.5 : 0}
                style={{ pointerEvents: 'none', transition: 'all 0.1s ease' }}
              />
            </g>
          );
        })}

        {/* 5. Draw Tooltip and vertical scanner line on hover */}
        {hoverIndex !== null && (
          <g>
            {/* Vertical scanline */}
            <line 
              x1={getCoords(hoverIndex, 0).x} y1={paddingY} 
              x2={getCoords(hoverIndex, 0).x} y2={height - paddingY} 
              stroke="rgba(0,150,255,0.3)" strokeWidth="1"
              pointerEvents="none"
            />

            {/* Hover Tooltip card overlay */}
            {(() => {
              const point = data[hoverIndex];
              const { x, y } = getCoords(hoverIndex, point.value);
              const cardW = 100;
              const cardH = 50;
              
              // Align tooltip box to prevent edge clipping
              const boxX = x + cardW > width - paddingX ? x - cardW - 10 : x + 10;
              const boxY = y - cardH / 2;

              const isExceeded = point.value > threshold;

              return (
                <g pointerEvents="none">
                  {/* Tooltip Card background */}
                  <rect 
                    x={boxX} y={boxY} width={cardW} height={cardH} rx="6" 
                    fill="#111827" stroke={isExceeded ? 'var(--danger)' : 'var(--border-color)'} 
                    strokeWidth="1.5" 
                  />
                  {/* Tooltip text */}
                  <text x={boxX + 10} y={boxY + 18} fill="var(--text-gray)" fontSize="9" fontWeight="600">
                    TIME: {point.time}
                  </text>
                  <text x={boxX + 10} y={boxY + 32} fill={isExceeded ? 'var(--danger)' : '#fff'} fontSize="11" fontWeight="800" fontFamily="var(--font-mono)">
                    VAL: {point.value} {unit}
                  </text>
                  {isExceeded && (
                    <text x={boxX + 10} y={boxY + 42} fill="var(--danger)" fontSize="8" fontWeight="800">
                      UCL EXCEEDED
                    </text>
                  )}
                </g>
              );
            })()}
          </g>
        )}

        {/* X Axis Time Labels */}
        {data.map((p, idx) => {
          // Render only 4-5 labels along X axis to prevent crowding
          if (idx % 4 !== 0) return null;
          const { x } = getCoords(idx, 0);
          return (
            <text key={idx} x={x} y={height - paddingY + 18} fill="var(--text-gray)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="middle">
              {p.time}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
