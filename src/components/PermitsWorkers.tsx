import React, { useState } from 'react';
import { 
  FileText, 
  Users, 
  ShieldAlert, 
  Heart, 
  Thermometer, 
  FileMinus,
  CheckCircle,
  Plus
} from 'lucide-react';

export interface WorkerData {
  id: string;
  name: string;
  heartRate: number;
  bodyTemp: number;
  zone: string;
  ppeStatus: 'COMPLIANT' | 'VIOLATION';
  connection: 'ONLINE' | 'OFFLINE';
}

export interface Permit {
  id: string;
  type: 'HOT WORK' | 'CONFINED SPACE' | 'ELECTRICAL' | 'HIGH ALTITUDE';
  zone: string;
  supervisor: string;
  expiresAt: string;
  status: 'VALID' | 'EXPIRED' | 'SUSPENDED';
}

interface PermitsWorkersProps {
  workers: WorkerData[];
  permits: Permit[];
  onRevokePermit: (id: string) => void;
  onApprovePermit: (permit: Permit) => void;
  onAddPermit: (permit: Permit) => void;
}

export const PermitsWorkers: React.FC<PermitsWorkersProps> = ({
  workers,
  permits,
  onRevokePermit,
  onAddPermit
}) => {
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newPermitType, setNewPermitType] = useState<Permit['type']>('HOT WORK');
  const [newPermitZone, setNewPermitZone] = useState<string>('Zone A');
  const [newPermitSupervisor, setNewPermitSupervisor] = useState<string>('S. Henderson');

  // Cross-reference logic to detect compliance violations:
  // e.g., a worker is in a zone but there is no valid permit for that zone or worker has PPE violation
  const detectViolations = () => {
    const violationsList: { worker: WorkerData; reason: string; priority: 'WARNING' | 'CRITICAL' }[] = [];
    
    workers.forEach(w => {
      // 1. PPE violations
      if (w.ppeStatus === 'VIOLATION') {
        violationsList.push({
          worker: w,
          reason: `Missing safety vest or helmet in ${w.zone}`,
          priority: 'WARNING'
        });
      }

      // 2. High-risk zone permit violations
      // Zone A (Reactor) requires HOT WORK permit
      if (w.zone === 'Zone A') {
        const hasHotWorkPermit = permits.some(p => p.zone === 'Zone A' && p.type === 'HOT WORK' && p.status === 'VALID');
        if (!hasHotWorkPermit) {
          violationsList.push({
            worker: w,
            reason: `Active in Reactor (Zone A) without valid HOT WORK permit`,
            priority: 'CRITICAL'
          });
        }
      }

      // Zone B (Chem Storage) requires CONFINED SPACE permit
      if (w.zone === 'Zone B') {
        const hasConfinedPermit = permits.some(p => p.zone === 'Zone B' && p.type === 'CONFINED SPACE' && p.status === 'VALID');
        if (!hasConfinedPermit) {
          violationsList.push({
            worker: w,
            reason: `Active in Storage (Zone B) without valid CONFINED SPACE permit`,
            priority: 'CRITICAL'
          });
        }
      }

      // 3. Health anomaly check (wearable vitals)
      if (w.heartRate > 100) {
        violationsList.push({
          worker: w,
          reason: `Elevated heart rate (${w.heartRate} BPM) indicates high fatigue or heat exhaustion`,
          priority: 'WARNING'
        });
      }
    });

    return violationsList;
  };

  const currentViolations = detectViolations();

  const handleCreatePermit = (e: React.FormEvent) => {
    e.preventDefault();
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 4); // valid for 4 hours
    const expiryStr = expiry.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) + ' (UTC)';

    const newPermit: Permit = {
      id: `PER-${Math.floor(100 + Math.random() * 900)}`,
      type: newPermitType,
      zone: newPermitZone,
      supervisor: newPermitSupervisor,
      expiresAt: expiryStr,
      status: 'VALID'
    };

    onAddPermit(newPermit);
    setShowAddModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Top Banner: Smart Safety Compliance Engine */}
      <div className={`glass-panel ${currentViolations.some(v => v.priority === 'CRITICAL') ? 'danger-alert' : currentViolations.length > 0 ? 'warning-alert' : ''}`} style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={18} style={{ color: currentViolations.length > 0 ? 'var(--danger)' : 'var(--success)' }} />
            SMART SAFETY COMPLIANCE ENGINE
          </h2>
          <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>
            REAL-TIME CHECKER
          </span>
        </div>

        {currentViolations.length === 0 ? (
          <div style={{ color: 'var(--success)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 0' }}>
            <CheckCircle size={16} />
            All active personnel match valid work permits & PPE standards. No access anomalies detected.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {currentViolations.map((violation, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'rgba(0,0,0,0.2)',
                  borderLeft: `3px solid ${violation.priority === 'CRITICAL' ? 'var(--danger)' : 'var(--warning)'}`,
                  padding: '10px 14px',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
              >
                <div>
                  <span style={{ fontWeight: 700, marginRight: '8px', color: '#fff' }}>
                    {violation.worker.name} (W-ID: {violation.worker.id})
                  </span>
                  <span style={{ color: 'var(--text-gray)' }}>{violation.reason}</span>
                </div>
                <span className={`badge ${violation.priority === 'CRITICAL' ? 'danger' : 'warning'}`}>
                  {violation.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Grid: Permits & Worker Vitals */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px'
      }} className="dashboard-grid">
        
        {/* Active Work Permits panel */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} style={{ color: 'var(--primary-purple)' }} />
              ACTIVE PERMITS DATABASE
            </h2>
            <button 
              onClick={() => setShowAddModal(true)}
              className="glow-btn purple"
              style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px' }}
            >
              <Plus size={12} />
              NEW PERMIT
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table className="control-table">
              <thead>
                <tr>
                  <th>Permit ID</th>
                  <th>Type</th>
                  <th>Sector</th>
                  <th>Supervisor</th>
                  <th>Expires At</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {permits.map((permit) => (
                  <tr key={permit.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{permit.id}</td>
                    <td style={{ fontSize: '11px', fontWeight: 700 }}>{permit.type}</td>
                    <td>{permit.zone}</td>
                    <td style={{ color: 'var(--text-gray)' }}>{permit.supervisor}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{permit.expiresAt}</td>
                    <td>
                      <span className={`badge ${permit.status === 'VALID' ? 'success' : 'danger'}`}>
                        {permit.status}
                      </span>
                    </td>
                    <td>
                      {permit.status === 'VALID' ? (
                        <button
                          onClick={() => onRevokePermit(permit.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--danger)',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '2px'
                          }}
                        >
                          <FileMinus size={12} />
                          REVOKE
                        </button>
                      ) : (
                        <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>INACTIVE</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Worker Vitals Roster panel */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', minHeight: '400px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} style={{ color: 'var(--primary-blue)' }} />
              WEARABLE BIOMETRICS ROSTER
            </h2>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>
              LIVE HEART & TEMP RATINGS
            </span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table className="control-table">
              <thead>
                <tr>
                  <th>Worker Name</th>
                  <th>Sector</th>
                  <th>Heart Rate</th>
                  <th>Body Temp</th>
                  <th>PPE Check</th>
                  <th>IoT Net</th>
                </tr>
              </thead>
              <tbody>
                {workers.map((worker) => (
                  <tr key={worker.id}>
                    <td>
                      <span style={{ fontWeight: 600, display: 'block' }}>{worker.name}</span>
                      <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>ID: {worker.id}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{worker.zone}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Heart size={12} style={{ color: worker.heartRate > 95 ? 'var(--danger)' : 'var(--primary-blue)', animation: worker.heartRate > 95 ? 'pulseDot 1s infinite' : 'none' }} />
                        <span style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          color: worker.heartRate > 95 ? 'var(--danger)' : '#fff'
                        }}>{worker.heartRate} bpm</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Thermometer size={12} style={{ color: worker.bodyTemp > 38.0 ? 'var(--danger)' : 'var(--success)' }} />
                        <span style={{ fontFamily: 'var(--font-mono)' }}>{worker.bodyTemp}°C</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${worker.ppeStatus === 'COMPLIANT' ? 'success' : 'danger'}`}>
                        {worker.ppeStatus}
                      </span>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                        <span className={`status-dot ${worker.connection === 'ONLINE' ? 'green' : 'red'}`}></span>
                        {worker.connection}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Add Permit Modal Dialog Overlay */}
      {showAddModal && (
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
            width: '400px',
            background: 'var(--bg-sidebar)',
            border: '1px solid var(--primary-purple)'
          }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginBottom: '16px' }}>CREATE HIGH-RISK WORK PERMIT</h2>
            
            <form onSubmit={handleCreatePermit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Permit Classification</label>
                <select 
                  value={newPermitType} 
                  onChange={(e) => setNewPermitType(e.target.value as Permit['type'])}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    color: '#fff'
                  }}
                >
                  <option value="HOT WORK">HOT WORK (Welding, Smelting)</option>
                  <option value="CONFINED SPACE">CONFINED SPACE (Tank Entry)</option>
                  <option value="ELECTRICAL">ELECTRICAL (High Voltage Maintenance)</option>
                  <option value="HIGH ALTITUDE">HIGH ALTITUDE (Crane, Scaffolding)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Target Sector</label>
                <select 
                  value={newPermitZone} 
                  onChange={(e) => setNewPermitZone(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    color: '#fff'
                  }}
                >
                  <option value="Zone A">Zone A: Reactor & Furnaces</option>
                  <option value="Zone B">Zone B: Chem Gas Storage</option>
                  <option value="Zone C">Zone C: Logistics Loading</option>
                  <option value="Zone D">Zone D: Control Center</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-gray)', marginBottom: '4px' }}>Authorizing Supervisor</label>
                <input 
                  type="text" 
                  value={newPermitSupervisor}
                  onChange={(e) => setNewPermitSupervisor(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    color: '#fff'
                  }} 
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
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
                  className="glow-btn purple"
                  style={{ flex: 1, padding: '8px', borderRadius: '6px', justifyContent: 'center' }}
                >
                  Authorize Permit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
