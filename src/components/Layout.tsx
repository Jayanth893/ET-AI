import React from 'react';
import { 
  LayoutDashboard, 
  Camera, 
  Activity, 
  FileText, 
  Radio,
  AlertTriangle,
  Flame,
  MessageSquare,
  ShieldCheck,
  ShieldAlert,
  Settings
} from 'lucide-react';
import { Navbar } from './Navbar';
import type { Alarm, Zone } from './CommandCenter';
import type { WorkerData, Permit } from './PermitsWorkers';

interface LayoutProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  children: React.ReactNode;
  riskStatus: 'NOMINAL' | 'WARNING' | 'CRITICAL';
  riskScore: number;
  workerCount: number;
  permitCount: number;
  alertCount: number;
  aiTickerMessage: string;
  isDrillActive: boolean;
  onDrillToggle: () => void;
  // Navbar states passed down
  alarms: Alarm[];
  onAcknowledgeAlarm: (id: string) => void;
  onAcknowledgeAll: () => void;
  workers: WorkerData[];
  permits: Permit[];
  zones: Zone[];
  selectedZoneId: string | null;
  setSelectedZoneId: (id: string | null) => void;
  selectedPlant: string;
  setSelectedPlant: (plant: string) => void;
  currentUser: { name: string; id: string; role: string; initials: string };
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  currentTab,
  setCurrentTab,
  children,
  riskStatus,
  riskScore,
  workerCount,
  permitCount,
  alertCount,
  aiTickerMessage,
  isDrillActive,
  onDrillToggle,
  alarms,
  onAcknowledgeAlarm,
  onAcknowledgeAll,
  workers,
  permits,
  zones,
  selectedZoneId,
  setSelectedZoneId,
  selectedPlant,
  setSelectedPlant,
  currentUser,
  onLogout
}) => {

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'risk', label: 'Risk Monitoring', icon: Activity },
    { id: 'heatmap', label: 'Safety Heatmap', icon: Flame },
    { id: 'cctv', label: 'CCTV Monitoring', icon: Camera },
    { id: 'permits', label: 'Permit Intelligence', icon: FileText },
    { id: 'assistant', label: 'AI Safety Assistant', icon: MessageSquare },
    { id: 'incidents', label: 'Incident Reports', icon: ShieldAlert },
    { id: 'compliance', label: 'Compliance Center', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];


  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden', backgroundColor: 'var(--bg-main)' }}>
      {/* Sidebar */}
      <aside style={{
        width: '280px',
        backgroundColor: '#0F172A',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        {/* Sidebar Header / Logo */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--primary-purple), var(--primary-blue))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(108, 92, 231, 0.4)'
          }}>
            <ShieldAlert size={20} color="#fff" />
          </div>
          <div>
            <h1 style={{
              fontSize: '18px',
              fontWeight: 700,
              letterSpacing: '0.5px',
              color: '#fff',
              margin: 0,
              textTransform: 'uppercase'
            }}>SafeMind AI</h1>
            <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontWeight: 500, letterSpacing: '0.5px', display: 'block', whiteSpace: 'nowrap' }}>
              Industrial Safety Intelligence
            </span>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav style={{ flex: 1, padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: isActive ? 'rgba(108, 92, 231, 0.12)' : 'transparent',
                  color: isActive ? '#fff' : 'var(--text-gray)',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.2s ease',
                  textAlign: 'left',
                  borderLeft: isActive ? '3px solid #6C5CE7' : '3px solid transparent',
                  paddingLeft: isActive ? '13px' : '16px',
                  boxShadow: isActive ? '0 0 15px rgba(108, 92, 231, 0.15)' : 'none'
                }}
                onMouseOver={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#fff';
                    e.currentTarget.style.background = 'rgba(108, 92, 231, 0.06)';
                    e.currentTarget.style.boxShadow = '0 0 10px rgba(108, 92, 231, 0.1)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--text-gray)';
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                <Icon size={18} style={{ color: isActive ? '#6C5CE7' : 'inherit' }} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          background: 'rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>Drill Simulation</span>
            <button
              onClick={onDrillToggle}
              className={`glow-btn ${isDrillActive ? 'danger' : ''}`}
              style={{
                padding: '4px 10px',
                fontSize: '10px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Radio size={10} className={isDrillActive ? 'status-dot red active' : ''} />
              {isDrillActive ? 'ACTIVE DRILL' : 'START DRILL'}
            </button>
          </div>

          {/* Live System Stats */}
          <div style={{
            fontSize: '11px',
            color: 'var(--text-gray)',
            fontFamily: 'var(--font-mono)',
            background: 'rgba(0,0,0,0.15)',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.02)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            marginTop: '4px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>ACTIVE WORKERS:</span>
              <span style={{ color: '#fff', fontWeight: 600 }}>{workerCount} ON-SITE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>ACTIVE PERMITS:</span>
              <span style={{ color: '#fff', fontWeight: 600 }}>{permitCount} VALID</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>RISK EXPOSURE:</span>
              <span style={{ 
                color: riskScore > 75 ? 'var(--danger)' : riskScore > 40 ? 'var(--warning)' : 'var(--success)', 
                fontWeight: 600 
              }}>{riskScore}%</span>
            </div>
          </div>
        </div>

        {/* User Profile Card */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(15, 23, 42, 0.4)'
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(108, 92, 231, 0.1)',
            border: '1px solid rgba(108, 92, 231, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--primary-purple)',
            boxShadow: '0 0 10px rgba(108, 92, 231, 0.2)'
          }}>
            {currentUser.initials}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, display: 'block', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentUser.name}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: 'var(--success)', fontWeight: 500 }}>
              <span className="status-dot green active" style={{ width: '6px', height: '6px' }}></span>
              {currentUser.role}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Sticky Enterprise Navbar */}
        <Navbar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          riskStatus={riskStatus}
          riskScore={riskScore}
          alertCount={alertCount}
          alarms={alarms}
          onAcknowledgeAlarm={onAcknowledgeAlarm}
          onAcknowledgeAll={onAcknowledgeAll}
          workers={workers}
          permits={permits}
          zones={zones}
          selectedZoneId={selectedZoneId}
          setSelectedZoneId={setSelectedZoneId}
          selectedPlant={selectedPlant}
          setSelectedPlant={setSelectedPlant}
          currentUser={currentUser}
          onLogout={onLogout}
        />

        {/* AI Warning / Predictive Alert Ticker */}
        <div style={{
          height: '36px',
          background: 'rgba(108, 92, 231, 0.08)',
          borderBottom: '1px solid rgba(108, 92, 231, 0.2)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          gap: '12px',
          overflow: 'hidden',
          flexShrink: 0
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: 'var(--primary-purple)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            flexShrink: 0
          }}>
            <AlertTriangle size={12} />
            <span>AI Risk Prediction:</span>
          </div>
          <div style={{
            color: 'var(--text-gray)',
            fontSize: '12px',
            fontFamily: 'var(--font-sans)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            animation: 'blinkText 4s infinite'
          }}>
            {aiTickerMessage}
          </div>
        </div>

        {/* Main Content Area */}
        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          background: 'transparent'
        }}>
          {children}
        </main>
      </div>
    </div>
  );
};
