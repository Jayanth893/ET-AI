import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { CommandCenter } from './components/CommandCenter';
import type { Zone, Alarm } from './components/CommandCenter';
import { CCTVVision } from './components/CCTVVision';
import { TelemetryExplorer } from './components/TelemetryExplorer';
import { PermitsWorkers } from './components/PermitsWorkers';
import type { WorkerData, Permit } from './components/PermitsWorkers';
import { IncidentPlaybook } from './components/IncidentPlaybook';
import { SafetyHeatmap } from './components/SafetyHeatmap';
import { AISafetyAssistant } from './components/AISafetyAssistant';
import { IncidentReports } from './components/IncidentReports';
import { ComplianceCenter } from './components/ComplianceCenter';
import { SettingsView } from './components/SettingsView';
import { Login } from './components/Login';

function App() {
  // Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; id: string; role: string; initials: string } | null>(null);

  // Navigation tab state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  
  // Global Simulation Controls
  const [isEmergencyActive, setIsEmergencyActive] = useState<boolean>(false);
  const [isDrillActive, setIsDrillActive] = useState<boolean>(false);

  // Threshold States (Configured Upper Control Limits)
  const [tempThreshold, setTempThreshold] = useState<number>(90); // °C
  const [gasThreshold, setGasThreshold] = useState<number>(35);   // ppm
  const [vibeThreshold, setVibeThreshold] = useState<number>(65);   // Hz
  const [pressThreshold, setPressThreshold] = useState<number>(110); // psi

  // Selected blueprint zone state
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  // Selected plant state
  const [selectedPlant, setSelectedPlant] = useState<string>('refinery_a');

  // 1. Initial State: Zones
  const [zones, setZones] = useState<Zone[]>([
    {
      id: 'zone_a',
      name: 'Zone A: Reactor & Furnaces',
      riskLevel: 'NOMINAL',
      riskScore: 12,
      description: 'Primary heat operations. Smelting core, induction coils and furnace cooling line.',
      activeWorkersCount: 2,
      sensors: { temperature: 72.4, gasLevel: 14.2, vibration: 38.5, pressure: 84.1 }
    },
    {
      id: 'zone_b',
      name: 'Zone B: Chem Gas Storage',
      riskLevel: 'NOMINAL',
      riskScore: 8,
      description: 'Pressurized gas silos and toxic chemical containment. High H2S leak hazard.',
      activeWorkersCount: 1,
      sensors: { temperature: 31.8, gasLevel: 18.5, vibration: 12.4, pressure: 98.6 }
    },
    {
      id: 'zone_c',
      name: 'Zone C: Logistics Loading',
      riskLevel: 'NOMINAL',
      riskScore: 15,
      description: 'Cargo transfer, loading bays, crane grids and conveyor lines.',
      activeWorkersCount: 2,
      sensors: { temperature: 28.5, gasLevel: 5.1, vibration: 45.2, pressure: 102.4 }
    },
    {
      id: 'zone_d',
      name: 'Zone D: Control Center & Grid',
      riskLevel: 'NOMINAL',
      riskScore: 5,
      description: 'Central operations center, computer grids, high voltage transformers.',
      activeWorkersCount: 2,
      sensors: { temperature: 22.1, gasLevel: 1.0, vibration: 5.2, pressure: 14.7 }
    }
  ]);

  // 2. Initial State: Workers
  const [workers, setWorkers] = useState<WorkerData[]>([
    { id: 'W-201', name: 'Marcus Chen', heartRate: 72, bodyTemp: 36.8, zone: 'Zone A', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-104', name: 'David Vance', heartRate: 85, bodyTemp: 37.1, zone: 'Zone B', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-302', name: 'Sarah Jenkins', heartRate: 76, bodyTemp: 36.6, zone: 'Zone C', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-210', name: 'Alex Mercer', heartRate: 68, bodyTemp: 36.7, zone: 'Zone D', ppeStatus: 'COMPLIANT', connection: 'ONLINE' },
    { id: 'W-185', name: 'Elena Rostova', heartRate: 98, bodyTemp: 37.5, zone: 'Zone A', ppeStatus: 'COMPLIANT', connection: 'ONLINE' }
  ]);

  // 3. Initial State: Permits
  const [permits, setPermits] = useState<Permit[]>([
    { id: 'PER-202', type: 'HOT WORK', zone: 'Zone A', supervisor: 'A. Harrison', expiresAt: '16:30 (UTC)', status: 'VALID' },
    { id: 'PER-415', type: 'ELECTRICAL', zone: 'Zone D', supervisor: 'C. Finch', expiresAt: '18:00 (UTC)', status: 'VALID' }
  ]);

  // 4. Initial State: Alarms / Incidents Log
  const [alarms, setAlarms] = useState<Alarm[]>([
    { id: 'AL-101', timestamp: '10:09:40', zone: 'Zone C', type: 'INFO', message: 'Facility Shift Log Initialized. System Nominal.', acknowledged: true }
  ]);

  // Helper to append a new alarm
  const handleAddAlarm = (message: string, type: Alarm['type'], zone: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const id = `AL-${Math.floor(100 + Math.random() * 900)}`;
    setAlarms(prev => {
      // Prevent duplicates of the same warning within 10 seconds
      const isDuplicate = prev.some(a => a.message === message && !a.acknowledged);
      if (isDuplicate) return prev;
      return [{ id, timestamp, zone, type, message, acknowledged: false }, ...prev];
    });
  };

  // 5. Simulation Engine Loop
  useEffect(() => {
    const timer = setInterval(() => {
      // A. Update Sensor Values
      setZones(prevZones => {
        return prevZones.map(zone => {
          const sensors = { ...zone.sensors };

          // Default fluctuations
          sensors.temperature = parseFloat((sensors.temperature + (Math.random() - 0.5) * 1.5).toFixed(1));
          sensors.gasLevel = parseFloat((sensors.gasLevel + (Math.random() - 0.5) * 1.0).toFixed(1));
          sensors.vibration = parseFloat((sensors.vibration + (Math.random() - 0.5) * 2.0).toFixed(1));
          sensors.pressure = parseFloat((sensors.pressure + (Math.random() - 0.5) * 1.5).toFixed(1));

          // Ensure no negative values
          if (sensors.gasLevel < 0.1) sensors.gasLevel = 0.1;
          if (sensors.vibration < 0.1) sensors.vibration = 0.1;

          // Drill Mode overrides (Thermal runaway Reactor A & Gas leak Chem Storage B)
          if (isDrillActive) {
            if (zone.id === 'zone_a') {
              sensors.temperature = parseFloat((sensors.temperature + Math.random() * 3).toFixed(1)); // surge
            }
            if (zone.id === 'zone_b') {
              sensors.gasLevel = parseFloat((sensors.gasLevel + Math.random() * 2).toFixed(1)); // leak
            }
          }

          // Evaluate Zone Risk Level
          let riskLevel: Zone['riskLevel'] = 'NOMINAL';
          let zRiskScore: number;

          const isTempHigh = sensors.temperature > (zone.id === 'zone_a' ? tempThreshold : 85);
          const isGasHigh = sensors.gasLevel > (zone.id === 'zone_b' ? gasThreshold : 30);
          const isVibeHigh = sensors.vibration > vibeThreshold;
          const isPressHigh = sensors.pressure > pressThreshold;

          if (isTempHigh || isGasHigh) {
            riskLevel = 'CRITICAL';
            zRiskScore = 85;
          } else if (isVibeHigh || isPressHigh) {
            riskLevel = 'WARNING';
            zRiskScore = 55;
          } else {
            zRiskScore = Math.round(10 + (sensors.temperature / 10) + sensors.gasLevel);
            if (zRiskScore > 40) zRiskScore = 40;
          }

          // Trigger Alarms in the log when exceeding limits
          if (isTempHigh) {
            handleAddAlarm(`Sensor Alert: ${zone.name.split(':')[0]} temperature (${sensors.temperature}°C) exceeds UCL limit!`, 'CRITICAL', zone.name.split(':')[0]);
          }
          if (isGasHigh) {
            handleAddAlarm(`Sensor Alert: ${zone.name.split(':')[0]} toxic gas concentration (${sensors.gasLevel} ppm) exceeds safety limit!`, 'CRITICAL', zone.name.split(':')[0]);
          }
          if (isVibeHigh) {
            handleAddAlarm(`Telemetry Warning: ${zone.name.split(':')[0]} turbine vibration (${sensors.vibration} Hz) exceeds fatigue limit!`, 'WARNING', zone.name.split(':')[0]);
          }
          if (isPressHigh) {
            handleAddAlarm(`Telemetry Warning: ${zone.name.split(':')[0]} hydraulic pipeline pressure (${sensors.pressure} psi) exceeds limit!`, 'WARNING', zone.name.split(':')[0]);
          }

          return {
            ...zone,
            sensors,
            riskLevel,
            riskScore: zRiskScore
          };
        });
      });

      // B. Update Worker IoT wearable vitals
      setWorkers(prevWorkers => {
        return prevWorkers.map(w => {
          let heartRate = w.heartRate;
          let bodyTemp = w.bodyTemp;
          let ppeStatus = w.ppeStatus;

          // Vitals fluctuate slightly
          heartRate = Math.round(heartRate + (Math.random() - 0.5) * 4);
          bodyTemp = parseFloat((bodyTemp + (Math.random() - 0.5) * 0.2).toFixed(1));

          // Clamp vitals
          if (heartRate < 60) heartRate = 60;
          if (heartRate > 120) heartRate = 120;

          // Sector-specific thermal load
          if (w.zone === 'Zone A') {
            bodyTemp = parseFloat((bodyTemp + 0.05).toFixed(1));
            if (bodyTemp > 38.2) bodyTemp = 38.2;
          } else {
            if (bodyTemp > 36.9) bodyTemp = parseFloat((bodyTemp - 0.1).toFixed(1));
          }

          // Random PPE violation simulation (rare)
          if (Math.random() > 0.98) {
            ppeStatus = 'VIOLATION';
            handleAddAlarm(`AI Vision Detection: PPE compliance failure for worker ${w.name}`, 'WARNING', w.zone);
          } else if (Math.random() > 0.95 && ppeStatus === 'VIOLATION') {
            ppeStatus = 'COMPLIANT'; // resolved
          }

          return {
            ...w,
            heartRate,
            bodyTemp,
            ppeStatus
          };
        });
      });

    }, 3000);

    return () => clearInterval(timer);
  }, [isDrillActive, tempThreshold, gasThreshold, vibeThreshold, pressThreshold]);

  // Acknowledge alarm handlers
  const handleAcknowledgeAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const handleAcknowledgeAll = () => {
    setAlarms(prev => prev.map(a => ({ ...a, acknowledged: true })));
  };

  const handleRevokePermit = (id: string) => {
    setPermits(prev => prev.map(p => p.id === id ? { ...p, status: 'SUSPENDED' } : p));
    handleAddAlarm(`Security Directive: Permit ${id} suspended/revoked by safety officer.`, 'WARNING', 'Global');
  };

  const handleAddPermit = (newPermit: Permit) => {
    setPermits(prev => [newPermit, ...prev]);
    handleAddAlarm(`Security Directive: New Permit ${newPermit.id} authorized for ${newPermit.zone}.`, 'INFO', newPermit.zone);
  };

  // Trigger manual general siren
  const handleTriggerEmergency = () => {
    setIsEmergencyActive(true);
    handleAddAlarm('MANUAL OVERRIDE: General evacuation alarm triggered by Safety Officer!', 'CRITICAL', 'All Zones');
  };

  const handleMuteEmergency = () => {
    setIsEmergencyActive(false);
    handleAcknowledgeAll();
  };

  // Toggle drill simulation mode
  const handleDrillToggle = () => {
    if (isDrillActive) {
      setIsDrillActive(false);
      setIsEmergencyActive(false);
      // Reset zones to nominal
      setZones(prev => prev.map(z => ({
        ...z,
        riskLevel: 'NOMINAL',
        riskScore: 10,
        sensors: z.id === 'zone_a' ? { temperature: 70, gasLevel: 12, vibration: 35, pressure: 80 } :
                 z.id === 'zone_b' ? { temperature: 30, gasLevel: 15, vibration: 10, pressure: 95 } :
                 z.id === 'zone_c' ? { temperature: 28, gasLevel: 5, vibration: 42, pressure: 100 } :
                                     { temperature: 22, gasLevel: 1, vibration: 5, pressure: 14 }
      })));
      handleAcknowledgeAll();
    } else {
      setIsDrillActive(true);
      setIsEmergencyActive(true);
    }
  };

  // Calculate Overall AI Risk Score & Status
  const getOverallRiskMetrics = () => {
    let score = 15; // base level

    // Add for unresolved alarms
    const activeAlarms = alarms.filter(a => !a.acknowledged);
    score += activeAlarms.filter(a => a.type === 'CRITICAL').length * 20;
    score += activeAlarms.filter(a => a.type === 'WARNING').length * 10;
    
    // Add for worker violations
    const activePPEViolations = workers.filter(w => w.ppeStatus === 'VIOLATION').length;
    score += activePPEViolations * 15;

    // Add if general emergency is triggered
    if (isEmergencyActive) score += 35;
    if (isDrillActive) score += 15;

    // Cap at 99
    if (score > 99) score = 99;
    if (score < 5) score = 5;

    let status: 'NOMINAL' | 'WARNING' | 'CRITICAL' = 'NOMINAL';
    if (score > 65 || isEmergencyActive) {
      status = 'CRITICAL';
    } else if (score > 35) {
      status = 'WARNING';
    }

    return { score, status };
  };

  const overallMetrics = getOverallRiskMetrics();

  // Latest dynamic warning ticker message
  const getLatestWarningMessage = () => {
    const unackAlarms = alarms.filter(a => !a.acknowledged);
    if (isEmergencyActive && isDrillActive) {
      return 'SIMULATED DRILL ACTIVE: Toxic gas concentrations surging in Zone B. Reactor A temperature approaching threshold limits.';
    }
    if (isEmergencyActive) {
      return 'MANUAL EMERGENCY OVERRIDE: Clear loading terminals, halt Smelting line A, and evacuate all non-essential personnel immediately.';
    }
    if (unackAlarms.length > 0) {
      return unackAlarms[0].message;
    }
    return 'Facility Status Nominal. All sensors reporting within safety limits. AI predicting zero hazard risk for next 2 hours.';
  };

  if (!isLoggedIn || !currentUser) {
    return <Login onLoginSuccess={(user) => { setCurrentUser(user); setIsLoggedIn(true); }} />;
  }

  return (
    <Layout
      currentTab={currentTab}
      setCurrentTab={setCurrentTab}
      riskStatus={overallMetrics.status}
      riskScore={overallMetrics.score}
      workerCount={workers.filter(w => w.connection === 'ONLINE').length}
      permitCount={permits.filter(p => p.status === 'VALID').length}
      alertCount={alarms.filter(a => !a.acknowledged).length}
      aiTickerMessage={getLatestWarningMessage()}
      isDrillActive={isDrillActive}
      onDrillToggle={handleDrillToggle}
      alarms={alarms}
      onAcknowledgeAlarm={handleAcknowledgeAlarm}
      onAcknowledgeAll={handleAcknowledgeAll}
      workers={workers}
      permits={permits}
      zones={zones}
      selectedZoneId={selectedZoneId}
      setSelectedZoneId={setSelectedZoneId}
      selectedPlant={selectedPlant}
      setSelectedPlant={setSelectedPlant}
      currentUser={currentUser}
      onLogout={() => { setIsLoggedIn(false); setCurrentUser(null); }}
    >
      {currentTab === 'dashboard' && (
        <CommandCenter
          riskScore={overallMetrics.score}
          riskStatus={overallMetrics.status}
          zones={zones}
          selectedZoneId={selectedZoneId}
          setSelectedZoneId={setSelectedZoneId}
          alarms={alarms}
          onAcknowledgeAlarm={handleAcknowledgeAlarm}
          onAcknowledgeAll={handleAcknowledgeAll}
          isEmergencyActive={isEmergencyActive}
          onTriggerEmergency={handleTriggerEmergency}
          onMuteEmergency={handleMuteEmergency}
        />
      )}

      {currentTab === 'risk' && (
        <TelemetryExplorer
          zones={zones}
          tempThreshold={tempThreshold}
          gasThreshold={gasThreshold}
          vibeThreshold={vibeThreshold}
          pressThreshold={pressThreshold}
          setTempThreshold={setTempThreshold}
          setGasThreshold={setGasThreshold}
          setVibeThreshold={setVibeThreshold}
          setPressThreshold={setPressThreshold}
        />
      )}

      {currentTab === 'heatmap' && (
        <SafetyHeatmap
          zones={zones}
          isEmergencyActive={isEmergencyActive}
          workers={workers}
          permits={permits}
        />
      )}

      {currentTab === 'cctv' && (
        <CCTVVision
          isEmergencyActive={isEmergencyActive}
          selectedZoneId={selectedZoneId}
          onAddAlarm={handleAddAlarm}
        />
      )}

      {currentTab === 'permits' && (
        <PermitsWorkers
          workers={workers}
          permits={permits}
          onRevokePermit={handleRevokePermit}
          onApprovePermit={(p) => handleAddPermit({ ...p, status: 'VALID' })}
          onAddPermit={handleAddPermit}
        />
      )}

      {currentTab === 'assistant' && (
        <AISafetyAssistant
          zones={zones}
          workers={workers}
          permits={permits}
          alarms={alarms}
        />
      )}

      {currentTab === 'incidents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <IncidentReports alarms={alarms} />
          {isDrillActive && (
            <IncidentPlaybook
              isDrillActive={isDrillActive}
              onDrillToggle={handleDrillToggle}
              onResetAlarms={() => {
                setIsEmergencyActive(false);
                setIsDrillActive(false);
                handleAcknowledgeAll();
              }}
              onTriggerEmergency={handleTriggerEmergency}
              riskStatus={overallMetrics.status}
            />
          )}
        </div>
      )}

      {currentTab === 'compliance' && (
        <ComplianceCenter />
      )}

      {currentTab === 'settings' && (
        <SettingsView
          tempThreshold={tempThreshold}
          gasThreshold={gasThreshold}
          vibeThreshold={vibeThreshold}
          pressThreshold={pressThreshold}
          setTempThreshold={setTempThreshold}
          setGasThreshold={setGasThreshold}
          setVibeThreshold={setVibeThreshold}
          setPressThreshold={setPressThreshold}
          isDrillActive={isDrillActive}
          onDrillToggle={handleDrillToggle}
        />
      )}
    </Layout>
  );
}

export default App;
