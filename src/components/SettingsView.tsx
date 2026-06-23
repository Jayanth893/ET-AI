import React from 'react';
import { 
  Settings, 
  Volume2, 
  Database, 
  Bell, 
  Play, 
  Pause
} from 'lucide-react';

interface SettingsViewProps {
  tempThreshold: number;
  gasThreshold: number;
  vibeThreshold: number;
  pressThreshold: number;
  setTempThreshold: (val: number) => void;
  setGasThreshold: (val: number) => void;
  setVibeThreshold: (val: number) => void;
  setPressThreshold: (val: number) => void;
  isDrillActive: boolean;
  onDrillToggle: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  tempThreshold,
  gasThreshold,
  vibeThreshold,
  pressThreshold,
  setTempThreshold,
  setGasThreshold,
  setVibeThreshold,
  setPressThreshold,
  isDrillActive,
  onDrillToggle
}) => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }} className="dashboard-grid">
      
      {/* Primary Configurations */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Settings size={18} style={{ color: 'var(--primary-purple)' }} />
          SYSTEM CALIBRATION SETTINGS
        </h2>

        {/* Telemetry threshold inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-gray)' }}>SENSOR UCL ALARM THRESHOLDS</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Zone A Temperature Limit (°C)</label>
              <input 
                type="number"
                value={tempThreshold}
                onChange={(e) => setTempThreshold(parseInt(e.target.value) || 90)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Zone B H2S Gas Limit (ppm)</label>
              <input 
                type="number"
                value={gasThreshold}
                onChange={(e) => setGasThreshold(parseInt(e.target.value) || 35)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Zone C Vibration Limit (Hz)</label>
              <input 
                type="number"
                value={vibeThreshold}
                onChange={(e) => setVibeThreshold(parseInt(e.target.value) || 65)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Zone D Pressure Limit (psi)</label>
              <input 
                type="number"
                value={pressThreshold}
                onChange={(e) => setPressThreshold(parseInt(e.target.value) || 110)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>
          </div>
        </div>

        {/* Simulated failures panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-gray)' }}>INCIDENT DRILL TESTING</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
            Start a simulated drill to test the alarm logs, map highlights, CV overlays, and playbooks.
          </p>

          <button
            onClick={onDrillToggle}
            className={`glow-btn ${isDrillActive ? 'danger' : 'purple'}`}
            style={{ padding: '12px', justifyContent: 'center', width: '240px', gap: '8px' }}
          >
            {isDrillActive ? <Pause size={16} /> : <Play size={16} />}
            {isDrillActive ? 'TERMINATE SAFETY DRILL' : 'LAUNCH SIMULATION DRILL'}
          </button>
        </div>
      </div>

      {/* Integration details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* API Connection Panel */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Database size={14} style={{ color: 'var(--primary-blue)' }} />
            DATALINK CHANNELS
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', color: 'var(--text-gray)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
              <span>DCS Feed:</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>CONNECTED</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '4px' }}>
              <span>Wear-tech Gateway:</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>100% ONLINE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>CCTV RTSP Node:</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>ONLINE</span>
            </div>
          </div>
        </div>

        {/* Alerts / Sirens volume Panel */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Bell size={14} style={{ color: 'var(--warning)' }} />
            AUDIBLE HOOTERS
          </h3>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Volume2 size={16} style={{ color: 'var(--warning)' }} />
            <input 
              type="range" 
              min="0" 
              max="100" 
              defaultValue="75"
              style={{ flex: 1, accentColor: 'var(--warning)' }} 
            />
          </div>
          <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>Calibrated siren volume: 75 dB (Compliant with plant safety limits).</span>
        </div>

      </div>

    </div>
  );
};
