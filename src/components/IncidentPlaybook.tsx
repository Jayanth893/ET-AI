import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Clock, 
  AlertTriangle,
  Play,
  CheckCircle,
  XCircle,
  Award
} from 'lucide-react';

interface PlaybookStep {
  id: number;
  text: string;
  actionRequired: string;
  checked: boolean;
}

interface IncidentPlaybookProps {
  isDrillActive: boolean;
  onDrillToggle: () => void;
  onResetAlarms: () => void;
  onTriggerEmergency: () => void;
  riskStatus: 'NOMINAL' | 'WARNING' | 'CRITICAL';
}

export const IncidentPlaybook: React.FC<IncidentPlaybookProps> = ({
  isDrillActive,
  onDrillToggle,
  onResetAlarms,
  onTriggerEmergency,
  riskStatus
}) => {
  const [selectedPlaybook, setSelectedPlaybook] = useState<'gas' | 'thermal' | 'fire'>('gas');
  const [timer, setTimer] = useState<number>(60);
  const [drillSuccess, setDrillSuccess] = useState<boolean | null>(null);
  
  const [gasSteps, setGasSteps] = useState<PlaybookStep[]>([
    { id: 1, text: 'Activate Zone B Scrubber Fan Grid', actionRequired: 'Fan Status: ON', checked: false },
    { id: 2, text: 'Shutdown Gas Feed Inlet Valves (V-402, V-405)', actionRequired: 'Valve Status: CLOSED', checked: false },
    { id: 3, text: 'Initiate evacuation broadcast for Zone B personnel', actionRequired: 'Personnel Evacuated: YES', checked: false },
    { id: 4, text: 'Dispatch ERT (Emergency Response Team) with SCBA gear', actionRequired: 'ERT Dispatch: TRUE', checked: false },
    { id: 5, text: 'Acknowledge sensor alarms and notify local fire services', actionRequired: 'Notification Status: SENT', checked: false }
  ]);

  const [thermalSteps, setThermalSteps] = useState<PlaybookStep[]>([
    { id: 1, text: 'Engage Auxiliary Reactor Coolant Valve (C-101)', actionRequired: 'Coolant Flow: 150 L/s', checked: false },
    { id: 2, text: 'Reduce furnace burner feed by 50%', actionRequired: 'Burner Capacity: 50%', checked: false },
    { id: 3, text: 'Notify Zone A workers of temperature warning', actionRequired: 'Alert Status: COMMUNICATED', checked: false },
    { id: 4, text: 'Acknowledge temperature telemetry warning flags', actionRequired: 'Alarm Status: ACKNOWLEDGED', checked: false }
  ]);

  const [fireSteps, setFireSteps] = useState<PlaybookStep[]>([
    { id: 1, text: 'Release Zone C CO2 Deluge Suppression System', actionRequired: 'Deluge Trigger: ACTIVE', checked: false },
    { id: 2, text: 'Halt all Zone C overhead cranes & conveyor grids', actionRequired: 'Machinery Status: EMERGENCY STOP', checked: false },
    { id: 3, text: 'Evacuate loading terminal and seal warehouse partitions', actionRequired: 'Partitions Locked: TRUE', checked: false },
    { id: 4, text: 'Dispatch plant emergency firefighting squad', actionRequired: 'ERT Fire Squad: ARRIVED', checked: false }
  ]);

  // Render-phase sync to reset state when drill starts/stops (avoids useEffect setState warning)
  const [prevIsDrillActive, setPrevIsDrillActive] = useState<boolean>(false);
  if (isDrillActive !== prevIsDrillActive) {
    setPrevIsDrillActive(isDrillActive);
    if (!isDrillActive) {
      setTimer(60);
      setDrillSuccess(null);
      setGasSteps(prev => prev.map(s => ({ ...s, checked: false })));
      setThermalSteps(prev => prev.map(s => ({ ...s, checked: false })));
      setFireSteps(prev => prev.map(s => ({ ...s, checked: false })));
    }
  }

  // Handle drill timer ticking down
  useEffect(() => {
    let interval: number;
    if (isDrillActive && drillSuccess === null) {
      onTriggerEmergency();

      interval = window.setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setDrillSuccess(false); // Drill failed (timeout)
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isDrillActive, drillSuccess, onTriggerEmergency]);

  const handleStepCheck = (id: number) => {
    const updatedSteps = selectedPlaybook === 'gas'
      ? gasSteps.map(s => s.id === id ? { ...s, checked: !s.checked } : s)
      : selectedPlaybook === 'thermal'
      ? thermalSteps.map(s => s.id === id ? { ...s, checked: !s.checked } : s)
      : fireSteps.map(s => s.id === id ? { ...s, checked: !s.checked } : s);

    if (selectedPlaybook === 'gas') {
      setGasSteps(updatedSteps);
    } else if (selectedPlaybook === 'thermal') {
      setThermalSteps(updatedSteps);
    } else {
      setFireSteps(updatedSteps);
    }

    // Check if all steps are completed
    const allDone = updatedSteps.every(s => s.checked);
    if (allDone && isDrillActive) {
      setDrillSuccess(true);
      onResetAlarms(); // Clear emergency alarm
    }
  };

  const activeSteps = selectedPlaybook === 'gas' ? gasSteps : selectedPlaybook === 'thermal' ? thermalSteps : fireSteps;

  const getPlaybookTitle = () => {
    if (selectedPlaybook === 'gas') return 'SOP-204: Toxic Gas Leakage Protocols';
    if (selectedPlaybook === 'thermal') return 'SOP-108: Reactor Thermal Runaway Mitigation';
    return 'SOP-302: Loading Terminal Cargo Fire Suppresion';
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }} className="dashboard-grid">
      
      {/* Playbook checklist view */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Playbook selector card */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} style={{ color: 'var(--primary-blue)' }} />
              INCIDENT RESPONSE ENHANCED PLAYBOOKS
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setSelectedPlaybook('gas')}
                style={{
                  background: selectedPlaybook === 'gas' ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
                  color: selectedPlaybook === 'gas' ? 'var(--warning)' : 'var(--text-gray)',
                  border: '1px solid ' + (selectedPlaybook === 'gas' ? 'var(--warning)' : 'var(--border-color)'),
                  padding: '6px 12px', fontSize: '11px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600
                }}
              >
                Gas Leak (Zone B)
              </button>
              <button 
                onClick={() => setSelectedPlaybook('thermal')}
                style={{
                  background: selectedPlaybook === 'thermal' ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
                  color: selectedPlaybook === 'thermal' ? 'var(--danger)' : 'var(--text-gray)',
                  border: '1px solid ' + (selectedPlaybook === 'thermal' ? 'var(--danger)' : 'var(--border-color)'),
                  padding: '6px 12px', fontSize: '11px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600
                }}
              >
                Thermal (Zone A)
              </button>
              <button 
                onClick={() => setSelectedPlaybook('fire')}
                style={{
                  background: selectedPlaybook === 'fire' ? 'rgba(239, 68, 68, 0.1)' : 'transparent',
                  color: selectedPlaybook === 'fire' ? 'var(--danger)' : 'var(--text-gray)',
                  border: '1px solid ' + (selectedPlaybook === 'fire' ? 'var(--danger)' : 'var(--border-color)'),
                  padding: '6px 12px', fontSize: '11px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600
                }}
              >
                Cargo Fire (Zone C)
              </button>
            </div>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-gray)' }}>
            Select an AI-recommended playbook to inspect step-by-step Standard Operating Procedures (SOP).
          </p>
        </div>

        {/* Playbook interactive checklist card */}
        <div className="glass-panel" style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '340px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', textTransform: 'uppercase' }}>
              {getPlaybookTitle()}
            </h3>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', fontFamily: 'var(--font-mono)' }}>
              STEPS: {activeSteps.filter(s => s.checked).length} / {activeSteps.length} COMPLETE
            </span>
          </div>

          {/* Steps checklist items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
            {activeSteps.map((step) => (
              <div 
                key={step.id}
                onClick={() => handleStepCheck(step.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  background: step.checked ? 'rgba(34, 197, 94, 0.05)' : 'rgba(0,0,0,0.15)',
                  border: step.checked ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid var(--border-color)',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  opacity: drillSuccess !== null && !isDrillActive ? 0.6 : 1
                }}
                onMouseOver={(e) => {
                  if (drillSuccess === null || isDrillActive) {
                    e.currentTarget.style.borderColor = 'var(--primary-blue)';
                    e.currentTarget.style.background = 'rgba(0,150,255,0.02)';
                  }
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = step.checked ? 'rgba(34, 197, 94, 0.3)' : 'var(--border-color)';
                  e.currentTarget.style.background = step.checked ? 'rgba(34, 197, 94, 0.05)' : 'rgba(0,0,0,0.15)';
                }}
              >
                {/* Custom glowing checkbox */}
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '4px',
                  border: step.checked ? '2px solid var(--success)' : '2px solid var(--text-gray)',
                  background: step.checked ? 'var(--success)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {step.checked && <CheckCircle size={14} color="#fff" />}
                </div>

                <div style={{ flex: 1 }}>
                  <span style={{ 
                    fontSize: '13px', 
                    fontWeight: 500, 
                    color: step.checked ? 'var(--success)' : '#fff',
                    textDecoration: step.checked ? 'line-through' : 'none'
                  }}>
                    {step.text}
                  </span>
                </div>

                <div style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: step.checked ? 'var(--success)' : 'var(--text-gray)',
                  background: 'rgba(0,0,0,0.2)',
                  padding: '4px 8px',
                  borderRadius: '4px'
                }}>
                  {step.actionRequired}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Safety Drill Control Side Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Drill Controls */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} style={{ color: 'var(--warning)' }} />
            EMERGENCY DRILL PANEL
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-gray)' }}>
            Practice compliance SOPs under ticking timers. Tests command center response rates.
          </p>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: '12px' }}>
            <span style={{ color: 'var(--text-gray)' }}>Plant Threat Level:</span>
            <span className={`badge ${riskStatus === 'CRITICAL' ? 'danger' : riskStatus === 'WARNING' ? 'warning' : 'success'}`}>
              {riskStatus}
            </span>
          </div>

          <div style={{
            background: 'rgba(0,0,0,0.2)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '140px'
          }}>
            {isDrillActive ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', marginBottom: '8px' }}>
                  <Clock size={16} />
                  <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px' }}>DRILL TIMER</span>
                </div>
                <span style={{ fontSize: '48px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: timer < 15 ? 'var(--danger)' : '#fff', animation: timer < 15 ? 'blinkText 1s infinite' : 'none' }}>
                  {timer}s
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-gray)', marginTop: '4px' }}>COMPLETE ALL CHECKLIST STEPS</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: '13px', color: 'var(--text-gray)', display: 'block', marginBottom: '14px' }}>
                  No active emergency safety drill running.
                </span>
                <button 
                  onClick={onDrillToggle} 
                  className="glow-btn purple"
                  style={{ width: '100%', padding: '10px', justifyContent: 'center' }}
                >
                  <Play size={14} />
                  START SIMULATION DRILL
                </button>
              </>
            )}
          </div>

          {/* Drill success/fail state reports */}
          {drillSuccess !== null && !isDrillActive && (
            <div style={{
              background: drillSuccess ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
              border: `1px solid ${drillSuccess ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              padding: '16px',
              borderRadius: '10px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '8px'
            }}>
              {drillSuccess ? (
                <>
                  <Award size={32} style={{ color: 'var(--success)' }} />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--success)' }}>DRILL COMPLETED SUCCESSFULLY!</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Response speed: {60 - timer} seconds. Compliance rating: 100%.</span>
                </>
              ) : (
                <>
                  <XCircle size={32} style={{ color: 'var(--danger)' }} />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--danger)' }}>DRILL RESPONSE TIMEOUT!</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Operator exceeded target response time of 60 seconds. Incident escalated.</span>
                </>
              )}
            </div>
          )}

          {isDrillActive && (
            <button 
              onClick={onDrillToggle}
              className="glow-btn danger"
              style={{ width: '100%', padding: '10px', justifyContent: 'center' }}
            >
              ABORT SIMULATION
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
