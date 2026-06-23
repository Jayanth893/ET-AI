import React, { useState, useEffect } from 'react';
import { 
  FileText,
  Download,
  Terminal,
  Printer
} from 'lucide-react';

interface ComplianceCategory {
  code: string;
  name: string;
  standard: string;
  authority: string;
  status: 'Compliant' | 'Warning' | 'Non-Compliant';
  lastAudit: string;
  auditor: string;
}

export const ComplianceCenter: React.FC = () => {
  // State for pending tasks
  const [fireInspection, setFireInspection] = useState(false);
  const [emergencyDrill, setEmergencyDrill] = useState(true);
  const [safetyTraining, setSafetyTraining] = useState(true);

  // Modal and report generation state
  const [showModal, setShowModal] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [genLogs, setGenLogs] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Dynamic compliance score computation
  const baseScore = 84;
  const fireWeight = 8;
  const drillWeight = 5;
  const trainingWeight = 3;

  const score = baseScore + 
    (fireInspection ? fireWeight : 0) + 
    (emergencyDrill ? drillWeight : 0) + 
    (safetyTraining ? trainingWeight : 0);

  // SAP transaction code state
  const [tCode, setTCode] = useState('/SM_SAFE_COMP');

  // Categories list with dynamic status based on task completion
  const categories: ComplianceCategory[] = [
    {
      code: 'FACT-1948',
      name: 'Factory Act',
      standard: 'Section 7A (General Duties)',
      authority: 'Directorate of Industrial Safety',
      status: 'Compliant',
      lastAudit: '2026-05-14',
      auditor: 'A. Sharma'
    },
    {
      code: 'OISD-189',
      name: 'OISD',
      standard: 'OISD-STD-189 (Fire & Safety)',
      authority: 'Oil Industry Safety Directorate',
      status: fireInspection ? 'Compliant' : 'Warning',
      lastAudit: '2026-02-10',
      auditor: 'M. Harrison'
    },
    {
      code: 'DGMS-2005',
      name: 'DGMS',
      standard: 'CMR-108 (Auxiliary Pits)',
      authority: 'Director General of Mines Safety',
      status: 'Compliant',
      lastAudit: '2026-06-02',
      auditor: 'A. Sharma'
    },
    {
      code: 'ISO-45001',
      name: 'ISO 45001',
      standard: 'Clause 8.1 (Operational Control)',
      authority: 'International Standards Org',
      status: emergencyDrill && safetyTraining ? 'Compliant' : 'Warning',
      lastAudit: '2026-04-20',
      auditor: 'C. Finch'
    }
  ];

  // Dynamic logs generation simulation
  useEffect(() => {
    if (!isGenerating) return;

    const logMessages = [
      '[SYS] Establishing secure RFC handshake with SAP S/4HANA instance...',
      '[DB] Connected to DB6 client database SMA_PRD_800.',
      '[GET] Fetching active audit registers for transaction /SM_SAFE_COMP...',
      `[CALC] Overall compliance score evaluated at ${score}%.`,
      `[AUDIT] Factory Act 1948 status: Compliant (100%).`,
      `[AUDIT] OISD-STD-189 status: ${fireInspection ? 'Compliant' : 'Warning (Fire Inspection Pending)'}.`,
      `[AUDIT] DGMS Coal Mines Regulation status: Compliant (100%).`,
      `[AUDIT] ISO 45001 standard status: ${emergencyDrill && safetyTraining ? 'Compliant' : 'Warning (Pending Tasks Active)'}.`,
      '[PDF] Structuring audit protocol layout v4.2.1...',
      '[SUCCESS] Compliance Audit Document SAP-HSE-Q2-2026 compiled successfully.'
    ];

    if (genStep < logMessages.length) {
      const timer = setTimeout(() => {
        setGenLogs(prev => [...prev, logMessages[genStep]]);
        setGenStep(prev => prev + 1);
      }, 350);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setIsGenerating(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isGenerating, genStep, score, fireInspection, emergencyDrill, safetyTraining]);

  const handleStartGeneration = () => {
    setIsGenerating(true);
    setGenStep(0);
    setGenLogs([]);
    setShowModal(true);
  };

  const handleDownloadFile = () => {
    const reportText = `======================================================================
SAFEMIND AI COMPLIANCE PLATFORM - AUDIT PROTOCOL REPORT
======================================================================
SAP Client: 800 (SMA_PRD)           User: Arjun Sharma
Transaction T-Code: /SM_SAFE_COMP    Date: 2026-06-23
Audit Period: Q2-2026                Report ID: SAP-HSE-Q2-2026
----------------------------------------------------------------------
OVERALL COMPLIANCE SCORE: ${score}%
STATUS: ${score >= 95 ? 'OPTIMIZED' : score >= 90 ? 'NOMINAL' : 'ALERT'}
----------------------------------------------------------------------
REGULATORY CHECKPOINTS:
- Factory Act (FACT-1948): Compliant
- OISD Fire Standard (OISD-189): ${fireInspection ? 'Compliant' : 'Warning'}
- DGMS Coal Regulation (DGMS-2005): Compliant
- ISO 45001 Standard (ISO-45001): ${emergencyDrill && safetyTraining ? 'Compliant' : 'Warning'}

PENDING CHECKS TIMELINE:
1. Fire Inspection: ${fireInspection ? 'VERIFIED' : 'PENDING'}
2. Emergency Drill: ${emergencyDrill ? 'VERIFIED' : 'PENDING'}
3. Safety Training: ${safetyTraining ? 'VERIFIED' : 'PENDING'}

Generated via SafeMind AI Compliance Integrator.
======================================================================`;

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SAP-HSE-AUDIT-REPORT-${score}PCT.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // SVG Circular Gauge variables
  const radius = 60;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* 1. SAP GUI Corporate Header Command Line */}
      <div style={{
        background: '#1F2937',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#9CA3AF', fontWeight: 600 }}>T-Code:</span>
            <input 
              type="text" 
              value={tCode}
              onChange={(e) => setTCode(e.target.value)}
              style={{
                background: '#111827',
                border: '1px solid #4B5563',
                borderRadius: '4px',
                padding: '2px 8px',
                color: '#22C55E',
                fontSize: '11px',
                fontWeight: 700,
                width: '130px',
                outline: 'none'
              }}
            />
          </div>
          <div style={{ height: '16px', width: '1px', background: '#374151' }}></div>
          <div style={{ display: 'flex', gap: '12px', color: '#9CA3AF' }}>
            <span>Client: <b style={{ color: '#fff' }}>800</b></span>
            <span>Sys: <b style={{ color: '#fff' }}>SMA_PRD</b></span>
            <span>User: <b style={{ color: '#fff' }}>ARJUN_S</b></span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#9CA3AF' }}>
          <button style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }} title="Print Screen">
            <Printer size={13} /> Print
          </button>
          <div style={{ height: '12px', width: '1px', background: '#374151' }}></div>
          <span>SAP GUI v8.40</span>
        </div>
      </div>

      {/* 2. Main Dashboard Split Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '350px 1fr',
        gap: '20px'
      }} className="dashboard-grid">

        {/* Left Side: Score & Global Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Compliance Meter card */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-gray)', alignSelf: 'flex-start', textTransform: 'uppercase', marginBottom: '20px', letterSpacing: '0.5px' }}>
              Compliance Matrix
            </h3>

            {/* Circular Progress Gauge */}
            <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
              <svg width="150" height="150" style={{ transform: 'rotate(-90deg)' }}>
                <circle 
                  cx="75" 
                  cy="75" 
                  r={radius} 
                  fill="transparent" 
                  stroke="rgba(255, 255, 255, 0.03)" 
                  strokeWidth={strokeWidth} 
                />
                <circle 
                  cx="75" 
                  cy="75" 
                  r={radius} 
                  fill="transparent" 
                  stroke="#22C55E" 
                  strokeWidth={strokeWidth} 
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                />
              </svg>
              <div style={{
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{ fontSize: '32px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>{score}%</span>
                <span style={{ fontSize: '9px', color: '#22C55E', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {score >= 95 ? 'OPTIMIZED' : 'NOMINAL'}
                </span>
              </div>
            </div>

            {/* Status breakdown metrics */}
            <div style={{
              width: '100%',
              background: 'rgba(0, 0, 0, 0.2)',
              borderRadius: '8px',
              padding: '12px',
              marginTop: '24px',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              border: '1px solid rgba(255,255,255,0.02)'
            }}>
              <div>
                <span style={{ fontSize: '9px', color: 'var(--text-gray)', display: 'block', textTransform: 'uppercase' }}>Compliant</span>
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#22C55E' }}>
                  {categories.filter(c => c.status === 'Compliant').length}
                </span>
              </div>
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontSize: '9px', color: 'var(--text-gray)', display: 'block', textTransform: 'uppercase' }}>Warning</span>
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#FACC15' }}>
                  {categories.filter(c => c.status === 'Warning').length}
                </span>
              </div>
              <div>
                <span style={{ fontSize: '9px', color: 'var(--text-gray)', display: 'block', textTransform: 'uppercase' }}>Non-Comp</span>
                <span style={{ fontSize: '16px', fontWeight: 800, color: '#EF4444' }}>
                  {categories.filter(c => c.status === 'Non-Compliant').length}
                </span>
              </div>
            </div>
          </div>

          {/* Action Trigger Card */}
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={15} color="var(--primary-purple)" />
              Export & Audit
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-gray)', margin: 0, lineHeight: 1.4 }}>
              Compile all current active safety permits, gas sensor logs, thermal telemetry readings, and compliance category scores into a formal protocol audit document.
            </p>
            <button
              onClick={handleStartGeneration}
              style={{
                width: '100%',
                padding: '10px 16px',
                background: '#6C5CE7',
                border: 'none',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 15px rgba(108, 92, 231, 0.3)',
                transition: 'all 0.15s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(108, 92, 231, 0.4)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(108, 92, 231, 0.3)';
              }}
            >
              <Download size={14} />
              Generate Audit Report
            </button>
          </div>

        </div>

        {/* Right Side: Regulations Table & Pending Tasks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* SAP compliance categories table */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#fff', margin: 0 }}>Compliance Categories</h3>
              <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
                Statutory regulatory registers monitored by SafeMind compliance connector.
              </span>
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: '12px'
              }}>
                <thead>
                  <tr style={{
                    background: '#1F2937',
                    borderBottom: '1px solid var(--border-color)',
                    color: '#9CA3AF',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px'
                  }}>
                    <th style={{ padding: '10px 12px' }}>CODE</th>
                    <th style={{ padding: '10px 12px' }}>REGULATION</th>
                    <th style={{ padding: '10px 12px' }}>CRITERIA STANDARD</th>
                    <th style={{ padding: '10px 12px' }}>AUTHORITY</th>
                    <th style={{ padding: '10px 12px' }}>STATUS</th>
                    <th style={{ padding: '10px 12px' }}>LAST AUDIT</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => (
                    <tr 
                      key={c.code}
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.02)',
                        transition: 'background 0.15s ease'
                      }}
                      className="table-row-hover"
                    >
                      <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', color: 'var(--primary-purple)', fontWeight: 600 }}>{c.code}</td>
                      <td style={{ padding: '12px', color: '#fff', fontWeight: 600 }}>{c.name}</td>
                      <td style={{ padding: '12px', color: 'var(--text-gray)' }}>{c.standard}</td>
                      <td style={{ padding: '12px', color: 'var(--text-gray)' }}>{c.authority}</td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${
                          c.status === 'Compliant' ? 'success' : 
                          c.status === 'Warning' ? 'warning' : 'danger'
                        }`} style={{ display: 'inline-block', width: '90px', textAlign: 'center' }}>
                          {c.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-gray)' }}>{c.lastAudit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Tasks Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#fff', margin: 0 }}>Pending Action Items</h3>
              <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
                Verify tasks to satisfy active regulatory requirements and dynamically update the compliance score.
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }} className="dashboard-grid">
              
              {/* Task 1: Fire Inspection */}
              <div 
                onClick={() => setFireInspection(!fireInspection)}
                style={{
                  background: 'rgba(0,0,0,0.15)',
                  border: `1px solid ${fireInspection ? 'rgba(34, 197, 94, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                  padding: '16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                className="compliance-task-card"
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '4px',
                  border: fireInspection ? '2px solid #22C55E' : '2px solid #FACC15',
                  background: fireInspection ? '#22C55E' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '2px',
                  flexShrink: 0
                }}>
                  {fireInspection && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 900 }}>✓</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>Fire Inspection</span>
                  <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Checkpoint OISD-189</span>
                  <span className={`badge ${fireInspection ? 'success' : 'warning'}`} style={{ marginTop: '4px', alignSelf: 'flex-start', fontSize: '8px', padding: '1px 5px' }}>
                    {fireInspection ? 'Compliant' : 'Warning'}
                  </span>
                </div>
              </div>

              {/* Task 2: Emergency Drill */}
              <div 
                onClick={() => setEmergencyDrill(!emergencyDrill)}
                style={{
                  background: 'rgba(0,0,0,0.15)',
                  border: `1px solid ${emergencyDrill ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  padding: '16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  transition: 'all 0.2s ease'
                }}
                className="compliance-task-card"
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '4px',
                  border: emergencyDrill ? '2px solid #22C55E' : '2px solid #EF4444',
                  background: emergencyDrill ? '#22C55E' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '2px',
                  flexShrink: 0
                }}>
                  {emergencyDrill && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 900 }}>✓</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>Emergency Drill</span>
                  <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Requirement ISO-45001</span>
                  <span className={`badge ${emergencyDrill ? 'success' : 'danger'}`} style={{ marginTop: '4px', alignSelf: 'flex-start', fontSize: '8px', padding: '1px 5px' }}>
                    {emergencyDrill ? 'Compliant' : 'Non-Compliant'}
                  </span>
                </div>
              </div>

              {/* Task 3: Safety Training */}
              <div 
                onClick={() => setSafetyTraining(!safetyTraining)}
                style={{
                  background: 'rgba(0,0,0,0.15)',
                  border: `1px solid ${safetyTraining ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  padding: '16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  transition: 'all 0.2s ease'
                }}
                className="compliance-task-card"
              >
                <div style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '4px',
                  border: safetyTraining ? '2px solid #22C55E' : '2px solid #EF4444',
                  background: safetyTraining ? '#22C55E' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '2px',
                  flexShrink: 0
                }}>
                  {safetyTraining && <span style={{ color: '#fff', fontSize: '10px', fontWeight: 900 }}>✓</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>Safety Training</span>
                  <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Requirement ISO-45001</span>
                  <span className={`badge ${safetyTraining ? 'success' : 'danger'}`} style={{ marginTop: '4px', alignSelf: 'flex-start', fontSize: '8px', padding: '1px 5px' }}>
                    {safetyTraining ? 'Compliant' : 'Non-Compliant'}
                  </span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* 3. SAP Audit Report Generation Dialog Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel" style={{
            width: '600px',
            padding: '24px',
            border: '1px solid var(--border-color)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Terminal size={16} color="var(--primary-purple)" />
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#fff', margin: 0, fontFamily: 'var(--font-mono)' }}>
                  SAP GUI - Export Audit Report
                </h3>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-gray)',
                  fontSize: '16px',
                  cursor: 'pointer',
                  fontWeight: 900
                }}
                onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-gray)'}
              >
                ✕
              </button>
            </div>

            {/* Simulated generation progress bar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-gray)' }}>
                <span>Compilation status</span>
                <span>{isGenerating ? `${Math.round((genStep / 10) * 100)}%` : 'Completed'}</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  width: isGenerating ? `${(genStep / 10) * 100}%` : '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, #6C5CE7, #22C55E)',
                  borderRadius: '3px',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>

            {/* Console Log display */}
            <div style={{
              background: '#0B0F19',
              border: '1px solid #1F2937',
              borderRadius: '6px',
              padding: '12px',
              height: '180px',
              overflowY: 'auto',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              color: '#34D399'
            }}>
              {genLogs.map((log, idx) => (
                <div key={idx} style={{
                  color: log.startsWith('[SUCCESS]') ? '#10B981' : log.startsWith('[SYS]') ? '#818CF8' : '#34D399'
                }}>{log}</div>
              ))}
              {isGenerating && (
                <div style={{ animation: 'pulse 1s infinite', color: '#9CA3AF' }}>System working...</div>
              )}
            </div>

            {/* Footer Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  color: '#fff',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
              <button
                disabled={isGenerating}
                onClick={handleDownloadFile}
                style={{
                  background: isGenerating ? '#4B5563' : '#22C55E',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: isGenerating ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={13} />
                Save Report to Local
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
