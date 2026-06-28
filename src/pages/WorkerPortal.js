import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { getEvents, getFactories, getMitigationOptions } from '../api/client';

const navItems = [
  { icon: '◉', label: 'Risk Dashboard', path: '/dashboard' },
];

const riskColor = {
  CRITICAL: '#FF4444',
  HIGH:     '#FF6B35',
  MEDIUM:   '#FFD93D',
  LOW:      '#00DC82',
};

const RiskBadge = ({ level }) => (
  <span style={{
    display:'inline-flex',alignItems:'center',gap:'.35rem',
    padding:'.2rem .65rem',borderRadius:6,
    fontSize:'.7rem',fontWeight:700,fontFamily:'var(--mono)',
    background:`${riskColor[level] || '#8888AA'}20`,
    color: riskColor[level] || '#8888AA',
    border:`1px solid ${riskColor[level] || '#8888AA'}40`,
  }}>● {level}</span>
);

const StatCard = ({ label, value, color }) => (
  <div style={{
    background:'var(--bg2)',border:'1px solid var(--border)',
    borderRadius:16,padding:'1.5rem',flex:1,
  }}>
    <div style={{fontSize:2.2+'rem',fontWeight:900,color: color || 'var(--purple3)',letterSpacing:'-.03em',marginBottom:'.25rem'}}>{value}</div>
    <div style={{fontSize:'.72rem',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.1em'}}>{label}</div>
  </div>
);

export default function WorkerPortal() {
  const [events,    setEvents]    = useState([]);
  const [factories, setFactories] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [options,   setOptions]   = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [ev, fac] = await Promise.all([getEvents(), getFactories()]);
        setEvents(Array.isArray(ev) ? ev : (ev.events || []));
        setFactories(Array.isArray(fac) ? fac : (fac.factories || []));
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleEventClick = async (event) => {
    setSelected(event);
    try {
      const opts = await getMitigationOptions(event.id);
      setOptions(opts.options || opts || []);
    } catch(e) { setOptions([]); }
  };

  const critical = events.filter(e => e.highest_risk_level === 'CRITICAL').length;
  const high     = events.filter(e => e.highest_risk_level === 'HIGH').length;
  const active   = events.filter(e => e.status === 'pending').length;

  return (
    <Layout navItems={navItems} title="Risk Dashboard">
      {loading ? (
        <div style={{color:'var(--text2)',textAlign:'center',paddingTop:'4rem'}}>Loading supply chain data...</div>
      ) : (
        <>
          {/* Stats */}
          <div style={{display:'flex',gap:'1rem',marginBottom:'2rem',flexWrap:'wrap'}}>
            <StatCard label="Active Disruptions" value={active}    color="#FF6B35" />
            <StatCard label="Critical Events"    value={critical}  color="#FF4444" />
            <StatCard label="High Risk Events"   value={high}      color="#FF6B35" />
            <StatCard label="Total Events"       value={events.length} color="var(--purple3)" />
          </div>

          <div style={{display:'grid',gridTemplateColumns: selected ? '1fr 380px' : '1fr',gap:'1.5rem'}}>

            {/* Events table */}
            <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:16,overflow:'hidden'}}>
              <div style={{padding:'1.25rem 1.5rem',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <div style={{fontWeight:700,fontSize:'.95rem'}}>Disruption Events</div>
                <div style={{fontSize:'.72rem',color:'var(--text3)'}}>Auto-refreshes every 15s</div>
              </div>
              {events.length === 0 ? (
                <div style={{padding:'3rem',textAlign:'center',color:'var(--text3)'}}>No disruption events yet</div>
              ) : (
                <table style={{width:'100%',borderCollapse:'collapse'}}>
                  <thead>
                    <tr style={{background:'var(--bg3)'}}>
                      {['Type','Node','Severity','Risk','Status',''].map(h => (
                        <th key={h} style={{padding:'.75rem 1rem',textAlign:'left',fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.1em',color:'var(--text3)',borderBottom:'1px solid var(--border)'}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {events.map(event => (
                      <tr key={event.id} style={{borderBottom:'1px solid var(--border)',cursor:'pointer'}}
                        onClick={() => handleEventClick(event)}>
                        <td style={{padding:'.875rem 1rem',fontSize:'.82rem',fontFamily:'var(--mono)',color:'var(--blue)'}}>{event.disruption_type}</td>
                        <td style={{padding:'.875rem 1rem',fontSize:'.82rem',color:'var(--text2)'}}>{event.disrupted_node_id}</td>
                        <td style={{padding:'.875rem 1rem',fontSize:'.82rem',fontFamily:'var(--mono)',color:'var(--orange)'}}>{event.severity_input}</td>
                        <td style={{padding:'.875rem 1rem'}}><RiskBadge level={event.highest_risk_level} /></td>
                        <td style={{padding:'.875rem 1rem',fontSize:'.78rem',color: event.status==='mitigated' ? 'var(--green)' : 'var(--text3)'}}>{event.status}</td>
                        <td style={{padding:'.875rem 1rem',fontSize:'.75rem',color:'var(--purple3)'}}>View →</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Mitigation panel */}
            {selected && (
              <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:16,overflow:'hidden',height:'fit-content'}}>
                <div style={{padding:'1.25rem 1.5rem',borderBottom:'1px solid var(--border)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div style={{fontWeight:700,fontSize:'.9rem'}}>Mitigation Options</div>
                  <div onClick={() => setSelected(null)} style={{cursor:'pointer',color:'var(--text3)',fontSize:'1.2rem'}}>×</div>
                </div>
                <div style={{padding:'1.25rem'}}>
                  <div style={{marginBottom:'1rem',padding:'.75rem',background:'var(--bg3)',borderRadius:8,fontSize:'.78rem',color:'var(--text2)'}}>
                    <div style={{fontWeight:600,color:'var(--text)',marginBottom:'.25rem'}}>{selected.disrupted_node_id}</div>
                    <div>Type: {selected.disruption_type}</div>
                    <div>Risk: <RiskBadge level={selected.highest_risk_level} /></div>
                  </div>
                  {options.length === 0 ? (
                    <div style={{color:'var(--text3)',fontSize:'.82rem',textAlign:'center',padding:'1rem'}}>No mitigation options available</div>
                  ) : (
                    options.map((opt, i) => (
                      <div key={i} style={{padding:'.875rem',background:'var(--bg3)',borderRadius:10,border:'1px solid var(--border)',marginBottom:'.75rem'}}>
                        <div style={{fontWeight:600,fontSize:'.85rem',marginBottom:'.35rem'}}>{opt.carrier_name || opt.action_type}</div>
                        <div style={{fontSize:'.75rem',color:'var(--text2)'}}>ETA delta: +{opt.eta_delta_days}d · Cost: ${opt.cost_delta_usd?.toLocaleString()}</div>
                        <div style={{fontSize:'.72rem',color:'var(--text3)',marginTop:'.25rem'}}>Contact your admin to execute</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Factories */}
          <div style={{marginTop:'1.5rem',background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:16,overflow:'hidden'}}>
            <div style={{padding:'1.25rem 1.5rem',borderBottom:'1px solid var(--border)',fontWeight:700,fontSize:'.95rem'}}>Factory Status</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill, minmax(200px,1fr))',gap:'1px',background:'var(--border)'}}>
              {(Array.isArray(factories) ? factories : factories.factories || []).map(f => (
                <div key={f.id} style={{background:'var(--bg2)',padding:'1.25rem'}}>
                  <div style={{fontWeight:600,fontSize:'.875rem',marginBottom:'.35rem'}}>{f.name}</div>
                  <div style={{fontSize:'.75rem',color:'var(--text3)',marginBottom:'.5rem'}}>{f.location}</div>
                  <div style={{display:'flex',alignItems:'center',gap:'.5rem'}}>
                    <div style={{flex:1,height:4,background:'var(--border)',borderRadius:2}}>
                      <div style={{width:`${(f.capacity_rate||0)*100}%`,height:'100%',background: f.capacity_rate > 0.8 ? 'var(--green)' : f.capacity_rate > 0.6 ? 'var(--yellow)' : 'var(--red)',borderRadius:2}}/>
                    </div>
                    <span style={{fontSize:'.72rem',fontFamily:'var(--mono)',color:'var(--text2)'}}>{Math.round((f.capacity_rate||0)*100)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
