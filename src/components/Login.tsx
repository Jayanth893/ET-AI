import React, { useState } from 'react';
import { ShieldCheck, Key, ShieldAlert } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: { name: string; id: string; role: string; initials: string }) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [workerId, setWorkerId] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Active corporate roster mapping Worker ID to details
  const roster: Record<string, { name: string; role: string; initials: string }> = {
    'SM-882103': { name: 'Arjun Sharma', role: 'Safety Officer', initials: 'AS' },
    'W-201': { name: 'Marcus Chen', role: 'Reactor Operator', initials: 'MC' },
    'W-104': { name: 'David Vance', role: 'Turbine Operator', initials: 'DV' },
    'W-302': { name: 'Sarah Jenkins', role: 'Warehouse Supervisor', initials: 'SJ' },
    'W-210': { name: 'Alex Mercer', role: 'Grid Dispatcher', initials: 'AM' },
    'W-185': { name: 'Elena Rostova', role: 'Boiler Technician', initials: 'ER' },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const formattedId = workerId.trim().toUpperCase();

    // Simulate S/4HANA LDAP verification latency
    setTimeout(() => {
      if (!formattedId) {
        setErrorMsg('Authentication Failure: Worker ID field is empty.');
        setIsLoading(false);
        return;
      }

      const matched = roster[formattedId];

      if (matched) {
        // Authenticate success
        onLoginSuccess({
          id: formattedId,
          name: matched.name,
          role: matched.role,
          initials: matched.initials
        });
      } else {
        setErrorMsg(`Access Denied: Worker ID "${formattedId}" not found in shift roster.`);
      }
      setIsLoading(false);
    }, 800);
  };

  const handleQuickSelect = (id: string) => {
    setWorkerId(id);
    setPin('••••');
    setErrorMsg(null);
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, #111827 0%, #030712 100%)',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Decorative layout grids */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(rgba(108, 92, 231, 0.05) 1.5px, transparent 1.5px)',
        backgroundSize: '30px 30px',
        opacity: 0.8,
        pointerEvents: 'none'
      }}></div>

      <div className="glass-panel" style={{
        width: '420px',
        padding: '36px',
        border: '1px solid var(--border-color)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(12px)',
        borderRadius: '16px'
      }}>
        {/* Logo and Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(108, 92, 231, 0.1)',
            border: '1px solid rgba(108, 92, 231, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(108, 92, 231, 0.2)'
          }}>
            <ShieldCheck size={24} color="var(--primary-purple)" />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#fff', margin: '0 0 4px 0', letterSpacing: '0.5px' }}>
              SafeMind AI
            </h1>
            <span style={{ fontSize: '11px', color: 'var(--text-gray)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
              Industrial Safety Gateway
            </span>
          </div>
        </div>

        {/* Error Alert Box */}
        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            padding: '10px 14px',
            borderRadius: '8px',
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            fontSize: '12px',
            color: 'var(--danger)',
            animation: 'shake 0.3s ease'
          }}>
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Worker ID
            </label>
            <input 
              type="text" 
              value={workerId}
              onChange={(e) => setWorkerId(e.target.value)}
              placeholder="e.g. SM-882103 or W-201"
              disabled={isLoading}
              style={{
                padding: '12px 14px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid var(--border-color)',
                color: '#fff',
                fontSize: '13px',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary-purple)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Gate Access PIN
            </label>
            <input 
              type="password" 
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              disabled={isLoading}
              style={{
                padding: '12px 14px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid var(--border-color)',
                color: '#fff',
                fontSize: '13px',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary-purple)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: '8px',
              padding: '12px',
              background: isLoading ? 'rgba(108, 92, 231, 0.5)' : '#6C5CE7',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 700,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 15px rgba(108, 92, 231, 0.3)'
            }}
          >
            <Key size={14} />
            {isLoading ? 'Verifying Identity...' : 'Authenticate Operator'}
          </button>
        </form>

        {/* Quick select directory roster */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Quick Select Active Roster
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button 
              onClick={() => handleQuickSelect('SM-882103')}
              style={{
                padding: '6px 10px',
                fontSize: '10.5px',
                color: 'var(--primary-purple)',
                background: 'rgba(108, 92, 231, 0.05)',
                border: '1px solid rgba(108, 92, 231, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              SM-882103 (Safety Officer)
            </button>
            <button 
              onClick={() => handleQuickSelect('W-201')}
              style={{
                padding: '6px 10px',
                fontSize: '10.5px',
                color: 'var(--primary-blue)',
                background: 'rgba(0, 150, 255, 0.05)',
                border: '1px solid rgba(0, 150, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              W-201 (Marcus Chen)
            </button>
            <button 
              onClick={() => handleQuickSelect('W-104')}
              style={{
                padding: '6px 10px',
                fontSize: '10.5px',
                color: 'var(--primary-blue)',
                background: 'rgba(0, 150, 255, 0.05)',
                border: '1px solid rgba(0, 150, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              W-104 (David Vance)
            </button>
            <button 
              onClick={() => handleQuickSelect('W-185')}
              style={{
                padding: '6px 10px',
                fontSize: '10.5px',
                color: 'var(--primary-blue)',
                background: 'rgba(0, 150, 255, 0.05)',
                border: '1px solid rgba(0, 150, 255, 0.2)',
                borderRadius: '6px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              W-185 (Elena Rostova)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
