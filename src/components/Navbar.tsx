import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  Settings, 
  Check, 
  CheckSquare, 
  ChevronDown, 
  Clock, 
  Map, 
  Users, 
  FileText, 
  AlertTriangle,
  Info,
  ShieldAlert
} from 'lucide-react';
import type { Alarm, Zone } from './CommandCenter';
import type { WorkerData, Permit } from './PermitsWorkers';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  riskStatus: 'NOMINAL' | 'WARNING' | 'CRITICAL';
  riskScore: number;
  alertCount: number;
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

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  riskStatus,
  riskScore,
  alertCount,
  alarms,
  onAcknowledgeAlarm,
  onAcknowledgeAll,
  workers,
  permits,
  zones,
  setSelectedZoneId,
  selectedPlant,
  setSelectedPlant,
  currentUser,
  onLogout
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [showPlantDropdown, setShowPlantDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [complianceToast, setComplianceToast] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  // Ref tracking for click-away behavior
  const plantDropdownRef = useRef<HTMLDivElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const notificationDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  // Uptime session clock
  const [sessionUptime, setSessionUptime] = useState('00:00:00');
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    startTimeRef.current = Date.now();
    const timer = setInterval(() => {
      if (startTimeRef.current === null) return;
      const diff = Date.now() - startTimeRef.current;
      const secs = Math.floor(diff / 1000) % 60;
      const mins = Math.floor(diff / (1000 * 60)) % 60;
      const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;

      const format = (num: number) => String(num).padStart(2, '0');
      setSessionUptime(`${format(hours)}:${format(mins)}:${format(secs)}`);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcut listener: Ctrl + K (focus search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) {
          searchInput.focus();
          setShowSearchSuggestions(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (plantDropdownRef.current && !plantDropdownRef.current.contains(event.target as Node)) {
        setShowPlantDropdown(false);
      }
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(event.target as Node)) {
        setShowSearchSuggestions(false);
      }
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(event.target as Node)) {
        setShowNotificationDropdown(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Clear compliance toast after 5s
  useEffect(() => {
    if (complianceToast) {
      const timer = setTimeout(() => {
        setComplianceToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [complianceToast]);

  const triggerComplianceViolation = (message: string) => {
    setComplianceToast(message);
  };

  // Get status color matching threat matrix
  const getRiskStatusStyles = () => {
    switch (riskStatus) {
      case 'CRITICAL':
        return {
          bg: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          text: 'var(--danger)',
          dotClass: 'status-dot red active',
          label: 'CRITICAL HAZARD'
        };
      case 'WARNING':
        return {
          bg: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.4)',
          text: 'var(--warning)',
          dotClass: 'status-dot orange active',
          label: 'ELEVATED RISK'
        };
      default:
        return {
          bg: 'rgba(34, 197, 94, 0.1)',
          border: '1px solid rgba(34, 197, 94, 0.4)',
          text: 'var(--success)',
          dotClass: 'status-dot green active',
          label: 'SYSTEM NOMINAL'
        };
    }
  };

  const statusStyle = getRiskStatusStyles();

  // Plant lists with indicators
  const plants = [
    { id: 'refinery_a', name: 'Primary Steel Refinery (Alpha)', desc: 'Smelting cores & blast furnaces', status: riskStatus, score: riskScore },
    { id: 'storage_b', name: 'Chemical Storage Containment B', desc: 'Gas silos & toxic containment', status: 'NOMINAL', score: 12 },
    { id: 'logistics_c', name: 'Logistics Loading Terminal C', desc: 'Cargo grids & cranes', status: 'NOMINAL', score: 8 },
    { id: 'grid_d', name: 'Central Grid Control Station D', desc: 'High voltage substations', status: 'NOMINAL', score: 5 },
  ];

  const selectedPlantObj = plants.find(p => p.id === selectedPlant) || plants[0];

  // Global Search Filter Logic
  const getSuggestions = () => {
    if (!searchQuery.trim()) return { zones: [], workers: [], permits: [] };
    const query = searchQuery.toLowerCase();

    const filteredZones = zones.filter(z => 
      z.name.toLowerCase().includes(query) || 
      z.description.toLowerCase().includes(query)
    );

    const filteredWorkers = workers.filter(w => 
      w.name.toLowerCase().includes(query) || 
      w.id.toLowerCase().includes(query) ||
      w.zone.toLowerCase().includes(query)
    );

    const filteredPermits = permits.filter(p => 
      p.id.toLowerCase().includes(query) || 
      p.type.toLowerCase().includes(query) || 
      p.supervisor.toLowerCase().includes(query)
    );

    return {
      zones: filteredZones,
      workers: filteredWorkers,
      permits: filteredPermits
    };
  };

  const suggestions = getSuggestions();
  const hasSuggestions = suggestions.zones.length > 0 || suggestions.workers.length > 0 || suggestions.permits.length > 0;

  return (
    <>
      <header style={{
        height: '80px',
        borderBottom: '1px solid var(--border-color)',
        background: '#111827',
        position: 'sticky',
        top: 0,
        zIndex: 999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        flexShrink: 0,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        width: '100%'
      }}>

        {/* 1. Plant Selector Dropdown & Threat Badge */}
        <div ref={plantDropdownRef} style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
          <button
            onClick={() => setShowPlantDropdown(!showPlantDropdown)}
            style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '8px 16px',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              fontFamily: 'var(--font-sans)',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = 'rgba(108, 92, 231, 0.5)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-color)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className={`status-dot ${selectedPlantObj.status === 'CRITICAL' ? 'red' : selectedPlantObj.status === 'WARNING' ? 'orange' : 'green'} active`} style={{ width: '8px', height: '8px' }}></span>
              <span>{selectedPlantObj.name}</span>
            </div>
            <ChevronDown size={14} style={{ opacity: 0.7, transform: showPlantDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
          </button>

          {showPlantDropdown && (
            <div className="nav-dropdown" style={{ left: 0, width: '340px' }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Select Enterprise Sector</span>
              </div>
              <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {plants.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPlant(p.id);
                      setShowPlantDropdown(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: selectedPlant === p.id ? 'rgba(108, 92, 231, 0.08)' : 'transparent',
                      border: 'none',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseOver={(e) => {
                      if (selectedPlant !== p.id) {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selectedPlant !== p.id) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#fff' }}>{p.name}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-gray)' }}>{p.desc}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ 
                        fontSize: '10px', 
                        fontWeight: 700, 
                        color: p.status === 'CRITICAL' ? 'var(--danger)' : p.status === 'WARNING' ? 'var(--warning)' : 'var(--success)' 
                      }}>{p.score}% Risk</span>
                      <span className={`status-dot ${p.status === 'CRITICAL' ? 'red' : p.status === 'WARNING' ? 'orange' : 'green'} active`} style={{ width: '6px', height: '6px' }}></span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Plant Overall Threat Badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 12px',
            borderRadius: '6px',
            background: statusStyle.bg,
            border: statusStyle.border,
            color: statusStyle.text,
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}>
            <span className={statusStyle.dotClass}></span>
            <span>{statusStyle.label}</span>
          </div>
        </div>

        {/* 2. Global Search Bar with categorized autocomplete */}
        <div ref={searchDropdownRef} style={{ position: 'relative', width: '360px' }}>
          <div style={{ position: 'relative' }}>
            <Search 
              size={16} 
              style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)', 
                color: 'var(--text-gray)',
                pointerEvents: 'none'
              }} 
            />
            <input 
              id="global-search-input"
              type="text" 
              placeholder="Search zones, workers, permits... (Ctrl+K)" 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              style={{
                width: '100%',
                padding: '8px 70px 8px 36px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-color)',
                color: '#fff',
                fontSize: '13px',
                outline: 'none',
                transition: 'all 0.2s ease',
                fontFamily: 'var(--font-sans)',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setShowSearchSuggestions(false);
                  e.currentTarget.blur();
                }
              }}
              onFocusCapture={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary-purple)';
                e.currentTarget.style.boxShadow = '0 0 10px rgba(108, 92, 231, 0.2)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              }}
              onBlurCapture={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-color)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
              }}
            />
            <span className="search-shortcut" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }}>Ctrl+K</span>
          </div>

          {showSearchSuggestions && searchQuery.trim() && (
            <div className="nav-dropdown" style={{ left: 0, width: '100%', maxHeight: '400px', overflowY: 'auto' }}>
              {!hasSuggestions ? (
                <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-gray)', fontSize: '12px' }}>
                  No match found for "{searchQuery}"
                </div>
              ) : (
                <div>
                  {/* Zones Suggestions */}
                  {suggestions.zones.length > 0 && (
                    <div>
                      <div className="search-suggestion-category">Zones / Plant Layout</div>
                      {suggestions.zones.map(z => (
                        <div
                          key={z.id}
                          className="search-suggestion-item"
                          onClick={() => {
                            setSelectedZoneId(z.id);
                            setCurrentTab('dashboard');
                            setSearchQuery('');
                            setShowSearchSuggestions(false);
                          }}
                        >
                          <Map size={14} color="var(--primary-blue)" style={{ flexShrink: 0 }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '12.5px', color: '#fff', fontWeight: 500 }}>{z.name}</span>
                            <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>{z.description.substring(0, 50)}...</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Workers Suggestions */}
                  {suggestions.workers.length > 0 && (
                    <div>
                      <div className="search-suggestion-category">Smart Wearables / Workers</div>
                      {suggestions.workers.map(w => (
                        <div
                          key={w.id}
                          className="search-suggestion-item"
                          onClick={() => {
                            setCurrentTab('permits');
                            setSearchQuery('');
                            setShowSearchSuggestions(false);
                          }}
                        >
                          <Users size={14} color="var(--primary-purple)" style={{ flexShrink: 0 }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '12.5px', color: '#fff', fontWeight: 500 }}>{w.name} ({w.id})</span>
                            <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Vitals: {w.heartRate} bpm | Temp: {w.bodyTemp}°C | {w.zone}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Permits Suggestions */}
                  {suggestions.permits.length > 0 && (
                    <div>
                      <div className="search-suggestion-category">Safety Work Permits</div>
                      {suggestions.permits.map(p => (
                        <div
                          key={p.id}
                          className="search-suggestion-item"
                          onClick={() => {
                            setCurrentTab('permits');
                            setSearchQuery('');
                            setShowSearchSuggestions(false);
                          }}
                        >
                          <FileText size={14} color="var(--warning)" style={{ flexShrink: 0 }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '12.5px', color: '#fff', fontWeight: 500 }}>{p.id} - {p.type}</span>
                            <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>Supervisor: {p.supervisor} | Expires: {p.expiresAt}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Utility Actions & Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

          {/* Theme Toggle Button (Dark Locked for Contrast Safety) */}
          <button
            onClick={() => {
              setIsDarkMode(!isDarkMode);
              triggerComplianceViolation("SafeMind Compliance Directive: Bright theme override locked. Enterprise dashboard requires dark control-room contrast for optimal safety metrics legibility.");
              setIsDarkMode(true); // force dark theme lock
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-gray)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.color = 'var(--text-gray)';
              e.currentTarget.style.background = 'transparent';
            }}
            title="Toggle Theme"
          >
            {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {/* Notification Bell with Red Badge and Alert Popover */}
          <div ref={notificationDropdownRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
              style={{
                background: 'transparent',
                border: 'none',
                color: alertCount > 0 ? '#fff' : 'var(--text-gray)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px',
                borderRadius: '6px',
                position: 'relative',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = alertCount > 0 ? '#fff' : 'var(--text-gray)';
                e.currentTarget.style.background = 'transparent';
              }}
              title="Operational Alerts"
            >
              <Bell size={18} />
              {alertCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '1px',
                  right: '1px',
                  background: '#EF4444',
                  color: '#fff',
                  fontSize: '9px',
                  fontWeight: 800,
                  borderRadius: '50%',
                  width: '16px',
                  height: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #111827'
                }}>
                  {alertCount}
                </span>
              )}
            </button>

            {showNotificationDropdown && (
              <div className="nav-dropdown" style={{ right: 0, width: '380px' }}>
                <div style={{ 
                  padding: '12px 16px', 
                  borderBottom: '1px solid var(--border-color)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  background: 'rgba(0,0,0,0.2)'
                }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-gray)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Live Alarms ({alertCount})</span>
                  {alertCount > 0 && (
                    <button
                      onClick={() => {
                        onAcknowledgeAll();
                        setShowNotificationDropdown(false);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--primary-blue)',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Acknowledge All
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {alarms.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-gray)', fontSize: '12.5px' }}>
                      No alarm logs registered.
                    </div>
                  ) : (
                    alarms.map(alarm => (
                      <div
                        key={alarm.id}
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '12px',
                          background: alarm.acknowledged ? 'transparent' : 'rgba(239, 68, 68, 0.03)',
                        }}
                      >
                        <div style={{ marginTop: '2px', flexShrink: 0 }}>
                          {alarm.type === 'CRITICAL' ? (
                            <ShieldAlert size={14} color="var(--danger)" />
                          ) : alarm.type === 'WARNING' ? (
                            <AlertTriangle size={14} color="var(--warning)" />
                          ) : (
                            <Info size={14} color="var(--primary-blue)" />
                          )}
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '10px', color: 'var(--text-gray)', fontWeight: 600 }}>{alarm.timestamp} | {alarm.zone}</span>
                            {!alarm.acknowledged && (
                              <button
                                onClick={() => onAcknowledgeAlarm(alarm.id)}
                                style={{
                                  background: 'rgba(0, 150, 255, 0.08)',
                                  border: '1px solid rgba(0, 150, 255, 0.2)',
                                  borderRadius: '4px',
                                  padding: '1px 6px',
                                  fontSize: '9px',
                                  fontWeight: 700,
                                  color: 'var(--primary-blue)',
                                  cursor: 'pointer',
                                }}
                              >
                                ACK
                              </button>
                            )}
                          </div>
                          <span style={{ 
                            fontSize: '11.5px', 
                            color: alarm.acknowledged ? 'var(--text-gray)' : '#fff',
                            textDecoration: alarm.acknowledged ? 'line-through' : 'none'
                          }}>
                            {alarm.message}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div style={{ 
                  padding: '8px 16px', 
                  borderTop: '1px solid var(--border-color)', 
                  background: 'rgba(0,0,0,0.1)',
                  textAlign: 'center'
                }}>
                  <button
                    onClick={() => {
                      setCurrentTab('incidents');
                      setShowNotificationDropdown(false);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-gray)',
                      fontSize: '11px',
                      cursor: 'pointer',
                      fontWeight: 500,
                    }}
                    onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
                    onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-gray)'}
                  >
                    View All Incident Reports
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Settings shortcut button with rotation animation */}
          <button
            onClick={() => setCurrentTab('settings')}
            style={{
              background: 'transparent',
              border: 'none',
              color: currentTab === 'settings' ? 'var(--primary-purple)' : 'var(--text-gray)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.color = currentTab === 'settings' ? 'var(--primary-purple)' : 'var(--text-gray)';
              e.currentTarget.style.background = 'transparent';
            }}
            title="Settings Calibration"
            className="spin-hover"
          >
            <Settings size={18} />
          </button>

          {/* Profile Avatar & shift popover details */}
          <div ref={profileDropdownRef} style={{ position: 'relative' }}>
            <div 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                paddingLeft: '16px',
                borderLeft: '1px solid var(--border-color)'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(108, 92, 231, 0.1)',
                border: '1px solid rgba(108, 92, 231, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--primary-purple)',
                boxShadow: '0 0 10px rgba(108, 92, 231, 0.2)'
              }}>
                {currentUser.initials}
              </div>
              <div style={{ display: 'block' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, display: 'block', color: '#fff', lineHeight: 1.2 }}>{currentUser.name}</span>
                <span style={{ fontSize: '10px', color: 'var(--text-gray)', display: 'block' }}>{currentUser.role}</span>
              </div>
            </div>

            {showProfileDropdown && (
              <div className="nav-dropdown" style={{ right: 0, width: '220px' }}>
                <div style={{ padding: '16px', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff', display: 'block' }}>{currentUser.name}</span>
                  <span style={{ fontSize: '10.5px', color: 'var(--text-gray)' }}>ID: {currentUser.id}</span>
                </div>
                <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-gray)' }}>
                    <Clock size={12} />
                    <span>SHIFT: ALPHA A (08h)</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-gray)' }}>
                    <CheckSquare size={12} color="var(--success)" />
                    <span>UPTIME: <b style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>{sessionUptime}</b></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-gray)' }}>
                    <Check size={12} color="var(--success)" />
                    <span style={{ color: 'var(--success)', fontWeight: 600 }}>OSHA Cert Valid</span>
                  </div>
                </div>
                <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
                  <button 
                    onClick={() => { 
                      setShowProfileDropdown(false); 
                      onLogout();
                    }}
                    style={{
                      width: '100%',
                      padding: '8px',
                      background: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      borderRadius: '6px',
                      color: 'var(--danger)',
                      fontSize: '11px',
                      fontWeight: 600,
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = 'var(--danger)';
                      e.currentTarget.style.color = '#fff';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)';
                      e.currentTarget.style.color = 'var(--danger)';
                    }}
                  >
                    Logout System
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </header>

      {/* Floating compliance violation alerts toast */}
      {complianceToast && (
        <div className="compliance-toast">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <ShieldAlert size={20} color="var(--danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ color: '#fff', fontSize: '13px', fontWeight: 700, margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Compliance Protocol Locked</h4>
              <p style={{ color: 'var(--text-gray)', fontSize: '11.5px', margin: 0, lineHeight: 1.4 }}>{complianceToast}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
