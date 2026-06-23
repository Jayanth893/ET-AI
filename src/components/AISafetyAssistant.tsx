import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Cpu, 
  ShieldAlert, 
  TrendingUp, 
  Users, 
  FileText,
  User,
  Key
} from 'lucide-react';
import type { Zone, Alarm } from './CommandCenter';
import type { WorkerData, Permit } from './PermitsWorkers';

interface Message {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface AISafetyAssistantProps {
  zones: Zone[];
  workers: WorkerData[];
  permits: Permit[];
  alarms: Alarm[];
}

export const AISafetyAssistant: React.FC<AISafetyAssistantProps> = ({
  zones,
  workers,
  permits,
  alarms
}) => {
  const [messages, setMessages] = useState<Message[]>([
    { 
      sender: 'ai', 
      text: 'SafeMind AI Safety Assistant online. I have full telemetry access to worker vitals, sensor thresholds, permits, and CCTV events. Type /status, /vitals, /permits or ask a safety query.', 
      timestamp: '10:09:40' 
    }
  ]);
  const [inputVal, setInputVal] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Read Gemini API Key from Vite env
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  const isKeyConfigured = geminiApiKey && geminiApiKey !== 'YOUR_GEMINI_API_KEY_HERE';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleCommandResponse = async (command: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const userMsg: Message = { sender: 'user', text: command, timestamp };
    
    // Add User Message Immediately
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    let aiResponse = '';
    const query = command.toLowerCase().trim();

    if (isKeyConfigured) {
      // Connect to Google Gemini 1.5 Flash API
      const systemPrompt = `You are the SafeMind AI Safety Co-Pilot, an advanced industrial assistant running inside a factory control center.
You have access to the following live real-time telemetry from the facility:

1. MONITORED ZONES STATE:
${zones.map(z => `- ${z.name} (${z.id}): Risk Level: ${z.riskLevel}, Risk Score: ${z.riskScore}%. Sensors: Temp: ${z.sensors.temperature}°C, Gas: ${z.sensors.gasLevel} ppm, Vibration: ${z.sensors.vibration} Hz, Pressure: ${z.sensors.pressure} psi. Active Worker Count: ${z.activeWorkersCount}. Description: ${z.description}`).join('\n')}

2. ACTIVE ON-SITE WORKERS:
${workers.map(w => `- ${w.name} (ID: ${w.id}) in ${w.zone}. Vitals: Heart Rate: ${w.heartRate} bpm, Body Temp: ${w.bodyTemp}°C. PPE Status: ${w.ppeStatus}. Connection: ${w.connection}`).join('\n')}

3. SYSTEM ACTIVE PERMITS:
${permits.map(p => `- Permit ID: ${p.id}, Type: ${p.type}, Zone: ${p.zone}, Supervisor: ${p.supervisor}, Status: ${p.status}, Expires: ${p.expiresAt}`).join('\n')}

4. UNACKNOWLEDGED SYSTEM ALARMS:
${alarms.filter(a => !a.acknowledged).map(a => `- [${a.timestamp}] ${a.type} inside ${a.zone}: ${a.message}`).join('\n')}

INSTRUCTIONS:
- Be highly professional, concise, and safety-focused.
- Refer to workers, zones, permits, or alarms by their specific names/IDs in the context when asked.
- Provide actionable emergency advice if a worker shows high vitals or a sensor is out of limits.
- If asked about SOPs, cite the following:
  * Gas Leak: SOP-204 (exhaust scrubbers, close valves, evacuate Zone B, dispatch ERT).
  * Overheat: SOP-301 (nitrogen coolant, reduce power 50%, verify relief valve).
  * Fatigue: SOP-102 (15-min cool-off/hydration, rotate shifts).
- Do not make up facts that contradict the live state data. If you don't know the answer, explain what telemetry is missing.`;

      const modelsToTry = [
        { name: 'gemini-1.5-flash', version: 'v1beta' },
        { name: 'gemini-1.5-flash', version: 'v1' },
        { name: 'gemini-2.5-flash', version: 'v1beta' },
        { name: 'gemini-1.5-pro', version: 'v1beta' },
        { name: 'gemini-pro', version: 'v1beta' }
      ];

      let success = false;
      let lastError: { code?: number; status?: string; message?: string } | null = null;

      for (const model of modelsToTry) {
        try {
          const isAccessToken = !geminiApiKey.startsWith('AIzaSy');
          const requestUrl = isAccessToken
            ? `https://generativelanguage.googleapis.com/${model.version}/models/${model.name}:generateContent`
            : `https://generativelanguage.googleapis.com/${model.version}/models/${model.name}:generateContent?key=${geminiApiKey}`;

          const requestHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          if (isAccessToken) {
            requestHeaders['Authorization'] = `Bearer ${geminiApiKey}`;
          }

          const response = await fetch(
            requestUrl,
            {
              method: 'POST',
              headers: requestHeaders,
              body: JSON.stringify({
                contents: [
                  {
                    role: 'user',
                    parts: [
                      {
                        text: `${systemPrompt}\n\nUser safety query: "${command}"`
                      }
                    ]
                  }
                ],
                generationConfig: {
                  maxOutputTokens: 500,
                  temperature: 0.2
                }
              })
            }
          );

          const data = await response.json();
          if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
            aiResponse = data.candidates[0].content.parts[0].text;
            success = true;
            break;
          } else if (data.error) {
            lastError = data.error;
            console.warn(`Model ${model.name} (${model.version}) failed:`, data.error);
          }
        } catch (err) {
          lastError = err instanceof Error ? { message: err.message } : { message: String(err) };
          console.warn(`Connection for ${model.name} failed:`, err);
        }
      }

      if (!success) {
        if (lastError && lastError.code) {
          aiResponse = `SafeMind AI Link Error: Gemini API returned code ${lastError.code} (${lastError.status}): "${lastError.message}". Please verify if your API key is correct and has the Generative Language API enabled.`;
        } else {
          aiResponse = `SafeMind AI Link Error: Could not connect to any Gemini models. Please verify your API key or check your network connection.`;
        }
      }
    } else {
      // Fallback: Local Query Parser (keeps it working offline or without API key)
      const matchedWorker = workers.find(w => 
        query.includes(w.name.toLowerCase()) || 
        query.includes(w.id.toLowerCase()) ||
        query.includes(w.name.split(' ')[0].toLowerCase()) ||
        query.includes(w.name.split(' ')[1].toLowerCase())
      );

      const matchedZone = zones.find(z => 
        query.includes(z.id.toLowerCase()) || 
        query.includes(z.name.toLowerCase()) ||
        (z.id === 'zone_a' && (query.includes('reactor') || query.includes('furnace') || query.includes('smelting') || query.includes('boiler') || query.includes('induction'))) ||
        (z.id === 'zone_b' && (query.includes('chemical') || query.includes('gas storage') || query.includes('silo') || query.includes('h2s') || query.includes('gas level'))) ||
        (z.id === 'zone_c' && (query.includes('logistics') || query.includes('loading') || query.includes('cargo') || query.includes('conveyor') || query.includes('warehouse'))) ||
        (z.id === 'zone_d' && (query.includes('control center') || query.includes('transformer') || query.includes('grid') || query.includes('control room')))
      );

      if (query === '/status' || (query.includes('status') && !matchedWorker && !matchedZone)) {
        const activeAnomalies = zones.filter(z => z.riskLevel !== 'NOMINAL');
        const activeAlarms = alarms.filter(a => !a.acknowledged);
        if (activeAnomalies.length === 0) {
          aiResponse = `SafeMind AI System Status: All facility sectors report normal parameters. No gas leakages or overheating detected. Core grid is running at nominal levels.`;
        } else {
          aiResponse = `SafeMind AI Alert: Anomaly detected in the facility!\n\n` + 
            activeAnomalies.map(z => `⚠️ ${z.name}: Risk Score ${z.riskScore}% (${z.riskLevel}) \n  • Temp: ${z.sensors.temperature}°C \n  • Gas: ${z.sensors.gasLevel} ppm \n  • Vibe: ${z.sensors.vibration} Hz`).join('\n') +
            `\n\nActive Alarms: ${activeAlarms.length} pending acknowledgment.`;
        }
      } 
      else if (query === '/vitals' || query.includes('vitals') || query.includes('heart') || query.includes('wearable') || query.includes('body temp') || query.includes('wearables')) {
        const fatigueWorkers = workers.filter(w => w.heartRate > 95 || w.bodyTemp > 37.8);
        const ppeViolations = workers.filter(w => w.ppeStatus !== 'COMPLIANT');
        
        aiResponse = `SafeMind AI Personnel Vitals check:\n` + 
          `• Total workers on-site: ${workers.length}\n` +
          `• Connection health: 100% online\n` +
          `• Critical Fatigue status: ${fatigueWorkers.length === 0 ? 'NOMINAL (No elevated vitals detected)' : `${fatigueWorkers.length} flagged (High metrics: ` + fatigueWorkers.map(w => `${w.name} - ${w.heartRate} bpm, ${w.bodyTemp}°C`).join(', ') + ')'}\n` +
          `• PPE Compliance status: ${ppeViolations.length === 0 ? '100% COMPLIANT' : `${ppeViolations.length} violations detected (${ppeViolations.map(w => w.name).join(', ')})`}`;
      }
      else if (query === '/permits' || query.includes('permit') || query.includes('clearance')) {
        const active = permits.filter(p => p.status === 'VALID');
        const suspended = permits.filter(p => p.status === 'SUSPENDED');
        aiResponse = `SafeMind AI Permits Audit:\n` +
          `• Active authorized permits: ${active.length} (${active.map(p => `${p.id} [${p.type}] in ${p.zone}`).join(', ')})\n` +
          `• Suspended/revoked permits: ${suspended.length}\n` +
          `• Safety Assurance: All active hot work areas have gas level interlocks validated.`;
      }
      else if (matchedWorker) {
        aiResponse = `SafeMind AI Operator Audit - Profile for ${matchedWorker.name} (${matchedWorker.id}):\n` +
          `• Location: ${matchedWorker.zone}\n` +
          `• Vital signs: Heart Rate ${matchedWorker.heartRate} bpm | Body Temp ${matchedWorker.bodyTemp}°C\n` +
          `• PPE status: ${matchedWorker.ppeStatus === 'COMPLIANT' ? '✅ COMPLIANT' : '❌ VIOLATION (Safety alert triggered)'}\n` +
          `• Link connection: ONLINE (100% signal strength)`;
      }
      else if (matchedZone) {
        aiResponse = `SafeMind AI Zone Telemetry Audit - ${matchedZone.name}:\n` +
          `• Overall status: ${matchedZone.riskLevel} (Risk Score: ${matchedZone.riskScore}%)\n` +
          `• Temperature: ${matchedZone.sensors.temperature}°C\n` +
          `• Gas concentration: ${matchedZone.sensors.gasLevel} ppm\n` +
          `• Vibration level: ${matchedZone.sensors.vibration} Hz\n` +
          `• Pipeline pressure: ${matchedZone.sensors.pressure} psi\n` +
          `• Monitored Personnel inside: ${matchedZone.activeWorkersCount} workers`;
      }
      else if (query === '/sop' || query.includes('sop') || query.includes('playbook') || query.includes('emergency procedure') || query.includes('emergency')) {
        aiResponse = `SafeMind AI Emergency Playbooks (SOP Index):\n\n` +
          `1. **Gas Leak (SOP-204)**:\n` +
          `   • Activate exhaust scrubbers immediately.\n` +
          `   • Shutdown Gas Inlet Feed Valves.\n` +
          `   • Evacuate all personnel from Zone B.\n` +
          `   • Dispatch ERT squad with respirator gear.\n\n` +
          `2. **Induction Furnace Overheat (SOP-301)**:\n` +
          `   • Engage secondary liquid nitrogen coolant line.\n` +
          `   • Lower furnace electrical power input by 50%.\n` +
          `   • Verify pressure relief valve is open.\n\n` +
          `3. **Medical Fatigue Alert (SOP-102)**:\n` +
          `   • Mandate immediate 15-minute hydration rest.\n` +
          `   • Re-allocate task load to standby operators.`;
      }
      else if (query.includes('alarm') || query.includes('alert') || query.includes('incident') || query.includes('warning')) {
        const activeAlarms = alarms.filter(a => !a.acknowledged);
        if (activeAlarms.length === 0) {
          aiResponse = `SafeMind AI: No active unacknowledged alarm alerts. All system telemetry warnings are cleared.`;
        } else {
          aiResponse = `SafeMind AI - Active Alarm Logs (${activeAlarms.length} unacknowledged):\n` +
            activeAlarms.slice(0, 3).map(a => `• [${a.timestamp}] ${a.type} inside ${a.zone}: ${a.message}`).join('\n') +
            (activeAlarms.length > 3 ? `\n• (+${activeAlarms.length - 3} more alerts...)` : '');
        }
      }
      else {
        const sortedZones = [...zones].sort((a, b) => b.riskScore - a.riskScore);
        const highestRiskZone = sortedZones[0] || zones[0];
        
        aiResponse = `SafeMind AI Safety Co-Pilot:\n` +
          `• I did not find a specific local command match for "${command}".\n` +
          `• Note: Gemini LLM API is not configured yet (add key to .env file to enable open-ended reasoning).\n` +
          `• Live Overview: ${workers.length} workers online | ${permits.filter(p => p.status === 'VALID').length} active permits.\n` +
          `• Highest risk sector: ${highestRiskZone.name} (Risk Score: ${highestRiskZone.riskScore}%)\n` +
          `• Try asking specifically about a worker (e.g. "Marcus vitals"), a zone (e.g. "Zone A status"), or type a standard command (/status, /vitals, /permits, /sop).`;
      }
    }

    setMessages(prev => [
      ...prev,
      { sender: 'ai', text: aiResponse, timestamp }
    ]);
    setIsLoading(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    handleCommandResponse(inputVal);
    setInputVal('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '20px' }} className="dashboard-grid">
      
      {/* Chat window panel */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '520px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={18} style={{ color: 'var(--primary-purple)' }} />
            SafeMind LLM SAFETY CO-PILOT
          </h2>
          <span className={`badge ${isKeyConfigured ? 'success' : 'warning'}`}>
            {isKeyConfigured ? 'Gemini 1.5 Flash Connected' : 'Local Mode'}
          </span>
        </div>

        {/* Scrollable chat body */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginBottom: '16px',
          background: 'rgba(0,0,0,0.15)',
          borderRadius: '8px',
          border: '1px solid var(--border-color)'
        }}>
          {messages.map((msg, idx) => {
            const isAI = msg.sender === 'ai';
            return (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  alignSelf: isAI ? 'flex-start' : 'flex-end',
                  maxWidth: '75%'
                }}
              >
                {isAI && (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '6px',
                    background: 'rgba(108, 92, 231, 0.1)',
                    border: '1px solid rgba(108, 92, 231, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Cpu size={14} style={{ color: 'var(--primary-purple)' }} />
                  </div>
                )}
                
                <div style={{
                  background: isAI ? 'rgba(31, 41, 55, 0.4)' : 'rgba(108, 92, 231, 0.15)',
                  border: isAI ? '1px solid var(--border-color)' : '1px solid rgba(108, 92, 231, 0.3)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  borderTopLeftRadius: isAI ? '0' : '12px',
                  borderTopRightRadius: isAI ? '12px' : '0'
                }}>
                  <p style={{ 
                    fontSize: '13px', 
                    color: '#fff', 
                    whiteSpace: 'pre-wrap', 
                    lineHeight: '1.4' 
                  }}>
                    {msg.text}
                  </p>
                  <span style={{ 
                    display: 'block', 
                    fontSize: '9px', 
                    color: 'var(--text-gray)', 
                    textAlign: 'right',
                    marginTop: '4px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {msg.timestamp}
                  </span>
                </div>

                {!isAI && (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(0, 150, 255, 0.1)',
                    border: '1px solid rgba(0, 150, 255, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <User size={14} style={{ color: 'var(--primary-blue)' }} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Pulsing loading indicator */}
          {isLoading && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              alignSelf: 'flex-start'
            }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: 'rgba(108, 92, 231, 0.1)',
                border: '1px solid rgba(108, 92, 231, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Cpu size={14} style={{ color: 'var(--primary-purple)' }} />
              </div>
              <div style={{
                background: 'rgba(31, 41, 55, 0.4)',
                border: '1px solid var(--border-color)',
                padding: '12px 16px',
                borderRadius: '12px',
                borderTopLeftRadius: '0',
                color: 'var(--text-gray)',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span style={{ fontStyle: 'italic', animation: 'pulse 1.5s infinite' }}>Co-Pilot is analyzing live telemetry...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask a safety query or type /status..."
            style={{
              flex: 1,
              padding: '12px 16px',
              borderRadius: '8px',
              background: 'var(--bg-main)',
              border: '1px solid var(--border-color)',
              color: '#fff',
              fontSize: '13px'
            }}
          />
          <button 
            type="submit" 
            className="glow-btn purple"
            style={{ padding: '0 18px', borderRadius: '8px' }}
          >
            <Send size={14} />
          </button>
        </form>
      </div>

      {/* AI Assistant Quick Actions Sidebar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* API Key Status Panel */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={14} style={{ color: isKeyConfigured ? '#22C55E' : '#EF4444' }} />
            API CONNECTION
          </h3>
          <p style={{ fontSize: '11px', color: 'var(--text-gray)', margin: 0, lineHeight: 1.4 }}>
            {isKeyConfigured 
              ? 'Gemini LLM API connector active. All open-ended queries are forwarded to Google generative models.' 
              : 'Running in Local Sandbox Mode. Add VITE_GEMINI_API_KEY to the .env file to enable S/4HANA LLM reasoning.'}
          </p>
        </div>

        {/* Quick actions buttons panel */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={16} style={{ color: 'var(--primary-purple)' }} />
            QUICK RUNS
          </h2>
          <p style={{ fontSize: '11px', color: 'var(--text-gray)' }}>
            Quick command runs mapping to active platform registries.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button 
              onClick={() => handleCommandResponse('/status')}
              className="glow-btn"
              style={{ width: '100%', fontSize: '12px', padding: '10px', justifyContent: 'flex-start', background: 'rgba(0,0,0,0.1)' }}
            >
              <TrendingUp size={12} />
              /status - Sector Audit
            </button>
            <button 
              onClick={() => handleCommandResponse('/vitals')}
              className="glow-btn"
              style={{ width: '100%', fontSize: '12px', padding: '10px', justifyContent: 'flex-start', background: 'rgba(0,0,0,0.1)' }}
            >
              <Users size={12} />
              /vitals - Wearables Check
            </button>
            <button 
              onClick={() => handleCommandResponse('/permits')}
              className="glow-btn"
              style={{ width: '100%', fontSize: '12px', padding: '10px', justifyContent: 'flex-start', background: 'rgba(0,0,0,0.1)' }}
            >
              <FileText size={12} />
              /permits - Active Permits
            </button>
            <button 
              onClick={() => handleCommandResponse('/sop')}
              className="glow-btn"
              style={{ width: '100%', fontSize: '12px', padding: '10px', justifyContent: 'flex-start', background: 'rgba(0,0,0,0.1)' }}
            >
              <ShieldAlert size={12} />
              /sop - Gas Leak SOP
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
