import React, { useState } from 'react';
import { 
  ShieldAlert, 
  FileText, 
  CheckCircle,
  Plus,
  BarChart2
} from 'lucide-react';
import type { Alarm } from './CommandCenter';

interface IncidentReportsProps {
  alarms: Alarm[];
}

interface HistoricalIncident {
  id: string;
  date: string;
  category: 'PPE' | 'CHEMICAL' | 'THERMAL' | 'MECHANICAL';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  desc: string;
  status: 'CLOSED' | 'INVESTIGATING';
}

export const IncidentReports: React.FC<IncidentReportsProps> = ({ alarms }) => {
  const [incidents, setIncidents] = useState<HistoricalIncident[]>([
    { id: 'INC-904', date: '2026-06-22', category: 'PPE', severity: 'LOW', desc: 'Worker #104 detected without safety boots near Loading Dock C.', status: 'CLOSED' },
    { id: 'INC-903', date: '2026-06-20', category: 'CHEMICAL', severity: 'HIGH', desc: 'Zone B Silo pressure sensor reported transient leakage (42 ppm H2S). Auto-ventilation scrubbers engaged.', status: 'CLOSED' },
    { id: 'INC-902', date: '2026-06-18', category: 'THERMAL', severity: 'MEDIUM', desc: 'Induction coil temperature spike in Furnace B (102°C). Coils cooled via coolant back-flow override.', status: 'CLOSED' },
    { id: 'INC-901', date: '2026-06-14', category: 'MECHANICAL', severity: 'LOW', desc: 'Hydraulic conveyor motor belt vibration exceeded LCL fatigue limit (68 Hz). Replaced bearing assembly.', status: 'CLOSED' }
  ]);

  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newCategory, setNewCategory] = useState<HistoricalIncident['category']>('PPE');
  const [newSeverity, setNewSeverity] = useState<HistoricalIncident['severity']>('LOW');
  const [newDesc, setNewDesc] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    const newInc: HistoricalIncident = {
      id: `INC-${Math.floor(905 + Math.random() * 900)}`,
      date: dateStr,
      category: newCategory,
      severity: newSeverity,
      desc: newDesc,
      status: 'INVESTIGATING'
    };

    setIncidents(prev => [newInc, ...prev]);
    setShowAddForm(false);
    setNewDesc('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Analytics Summary Blocks */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px'
      }} className="dashboard-grid">
        
        <div className="glass-panel" style={{ padding: '16px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>TOTAL REPORTS</span>
          <span style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
            {incidents.length + alarms.length}
          </span>
          <span style={{ fontSize: '10px', color: 'var(--text-gray)', display: 'block', marginTop: '4px' }}>Historical & active combined</span>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>CRITICAL HAZARDS</span>
          <span style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--danger)' }}>
            {incidents.filter(i => i.severity === 'HIGH').length + alarms.filter(a => a.type === 'CRITICAL').length}
          </span>
          <span style={{ fontSize: '10px', color: 'var(--danger)', display: 'block', marginTop: '4px' }}>Requires immediate review</span>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>INVESTIGATING</span>
          <span style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--warning)' }}>
            {incidents.filter(i => i.status === 'INVESTIGATING').length + alarms.filter(a => !a.acknowledged).length}
          </span>
          <span style={{ fontSize: '10px', color: 'var(--warning)', display: 'block', marginTop: '4px' }}>Active incidents unresolved</span>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontWeight: 600, display: 'block', marginBottom: '4px' }}>RESOLVED / CLOSED</span>
          <span style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--success)' }}>
            {incidents.filter(i => i.status === 'CLOSED').length + alarms.filter(a => a.acknowledged).length}
          </span>
          <span style={{ fontSize: '10px', color: 'var(--success)', display: 'block', marginTop: '4px' }}>HSE audit compliant</span>
        </div>

      </div>

      {/* Main Grid: Incident Database and Chart */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px'
      }} className="dashboard-grid">
        
        {/* Incident Database Table */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
          <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} style={{ color: 'var(--primary-blue)' }} />
              INCIDENT RESOLUTION LOGS
            </h2>
            <button 
              onClick={() => setShowAddForm(true)}
              className="glow-btn"
              style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px' }}
            >
              <Plus size={12} />
              LOG OBSERVATION
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table className="control-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Severity</th>
                  <th>Details</th>
                  <th>Audit Status</th>
                </tr>
              </thead>
              <tbody>
                {/* Active unresolved alarms first */}
                {alarms.map(a => (
                  <tr key={a.id} style={{ background: 'rgba(239,68,68,0.02)' }}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--danger)' }}>{a.id}</td>
                    <td>Today</td>
                    <td style={{ fontWeight: 600, fontSize: '11px' }}>ALARM SENSOR</td>
                    <td>
                      <span className={`badge ${a.type === 'CRITICAL' ? 'danger' : 'warning'}`}>{a.type}</span>
                    </td>
                    <td style={{ fontSize: '12px' }}>{a.message}</td>
                    <td>
                      <span className="badge warning">
                        {a.acknowledged ? 'ACKNOWLEDGED' : 'ACTIVE'}
                      </span>
                    </td>
                  </tr>
                ))}
                
                {/* Historical records */}
                {incidents.map((inc) => (
                  <tr key={inc.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{inc.id}</td>
                    <td style={{ fontSize: '12px' }}>{inc.date}</td>
                    <td style={{ fontSize: '11px', fontWeight: 700 }}>{inc.category}</td>
                    <td>
                      <span className={`badge ${inc.severity === 'HIGH' ? 'danger' : inc.severity === 'MEDIUM' ? 'warning' : 'blue'}`}>
                        {inc.severity}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px' }}>{inc.desc}</td>
                    <td>
                      <span className={`badge ${inc.status === 'CLOSED' ? 'success' : 'warning'}`}>
                        {inc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Incident Analytics Chart & Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Custom SVG Bar Chart */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BarChart2 size={14} style={{ color: 'var(--primary-purple)' }} />
              INCIDENTS BY CLASSIFICATION
            </h3>

            {/* Custom SVG Bar rendering */}
            <div style={{ height: '140px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '10px' }}>
              {/* PPE bar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>5</span>
                <div style={{ width: '20px', height: '50px', background: 'var(--primary-blue)', borderRadius: '4px 4px 0 0', boxShadow: '0 0 10px rgba(0,150,255,0.2)' }} />
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>PPE</span>
              </div>
              {/* Chemical bar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>8</span>
                <div style={{ width: '20px', height: '80px', background: 'var(--warning)', borderRadius: '4px 4px 0 0', boxShadow: '0 0 10px rgba(245,158,11,0.2)' }} />
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>CHEM</span>
              </div>
              {/* Thermal bar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>12</span>
                <div style={{ width: '20px', height: '110px', background: 'var(--danger)', borderRadius: '4px 4px 0 0', boxShadow: '0 0 10px rgba(239,68,68,0.2)' }} />
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>HEAT</span>
              </div>
              {/* Mechanical bar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>4</span>
                <div style={{ width: '20px', height: '40px', background: 'var(--primary-purple)', borderRadius: '4px 4px 0 0', boxShadow: '0 0 10px rgba(108,92,231,0.2)' }} />
                <span style={{ fontSize: '9px', color: 'var(--text-gray)' }}>MECH</span>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', background: 'rgba(108, 92, 231, 0.05)', border: '1px solid rgba(108, 92, 231, 0.15)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--primary-purple)', marginBottom: '8px' }}>
              <CheckCircle size={14} /> HSE AUDIT NOTICE
            </span>
            <p style={{ fontSize: '11px', color: 'var(--text-gray)', lineHeight: '1.4' }}>
              All safety observations logged are cross-referenced with OSHA 1910.119 logs. Audits must be signed by the on-duty Plant Manager.
            </p>
          </div>
        </div>

      </div>

      {/* Manual Observation Modal Form */}
      {showAddForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            padding: '24px',
            width: '420px',
            background: 'var(--bg-sidebar)',
            border: '1px solid var(--primary-blue)'
          }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldAlert size={18} style={{ color: 'var(--primary-blue)' }} />
              LOG SAFETY OBSERVATION
            </h2>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Hazard Classification</label>
                <select 
                  value={newCategory} 
                  onChange={(e) => setNewCategory(e.target.value as HistoricalIncident['category'])}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    color: '#fff'
                  }}
                >
                  <option value="PPE">PPE Violations (Helmet, Harness, Vest)</option>
                  <option value="CHEMICAL">Chemical / Gas Anomaly</option>
                  <option value="THERMAL">Thermal Heat Bloom / Fire Hazard</option>
                  <option value="MECHANICAL">Mechanical / Turbine Fatigue</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Risk Severity Level</label>
                <select 
                  value={newSeverity} 
                  onChange={(e) => setNewSeverity(e.target.value as HistoricalIncident['severity'])}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    color: '#fff'
                  }}
                >
                  <option value="LOW">LOW (Observation only)</option>
                  <option value="MEDIUM">MEDIUM (Non-critical breach)</option>
                  <option value="HIGH">HIGH (Immediate hazard threat)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Observation Description</label>
                <textarea 
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  style={{
                    width: '100%',
                    height: '100px',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    color: '#fff',
                    fontSize: '13px',
                    resize: 'none'
                  }} 
                  placeholder="Describe the safety hazard observed..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAddForm(false)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: '6px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--border-color)',
                    color: '#fff',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="glow-btn"
                  style={{ flex: 1, padding: '8px', borderRadius: '6px', justifyContent: 'center' }}
                >
                  Submit Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
