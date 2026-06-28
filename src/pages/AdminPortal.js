import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../components/Layout';
import {
  getSuppliers, getFactories, getPorts,
  createSupplier, createFactory, createPort,
  runSimulation, getSimulationStatus, getEvents,
  getMyUsers, createUser, deleteUser
} from '../api/client';

const navItems = [
  { icon: '◉', label: 'Overview',  path: '/admin' },
  { icon: '⬡', label: 'Suppliers', path: '/admin/suppliers' },
  { icon: '⬢', label: 'Factories', path: '/admin/factories' },
  { icon: '⚓', label: 'Ports',     path: '/admin/ports' },
  { icon: '⚡', label: 'Simulate',  path: '/admin/simulate' },
  { icon: '👥', label: 'Workers',   path: '/admin/workers' },
];

const riskColor = {
  CRITICAL: '#FF4444', HIGH: '#FF6B35',
  MEDIUM: '#FFD93D',   LOW: '#00DC82',
};

const Btn = ({ children, onClick, color='var(--purple)', disabled, style={} }) => (
  <button onClick={onClick} disabled={disabled} style={{
    padding:'.6rem 1.25rem',borderRadius:8,fontWeight:600,fontSize:'.85rem',
    background:disabled?'var(--border)':color,
    color:disabled?'var(--text3)':'white',
    cursor:disabled?'default':'pointer',border:'none',...style
  }}>{children}</button>
);

const Card = ({ children, style={} }) => (
  <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:16,...style}}>
    {children}
  </div>
);

const CardHeader = ({ title, action }) => (
  <div style={{padding:'1.25rem 1.5rem',borderBottom:'1px solid var(--border)',
    display:'flex',alignItems:'center',justifyContent:'space-between'}}>
    <div style={{fontWeight:700,fontSize:'.95rem'}}>{title}</div>
    {action}
  </div>
);

const Label = ({ children }) => (
  <label style={{display:'block',fontSize:'.72rem',fontWeight:700,
    textTransform:'uppercase',letterSpacing:'.08em',
    color:'var(--text2)',marginBottom:'.4rem'}}>
    {children}
  </label>
);

const Th = ({ children }) => (
  <th style={{padding:'.75rem 1rem',textAlign:'left',fontSize:'.68rem',
    fontWeight:700,textTransform:'uppercase',letterSpacing:'.1em',
    color:'var(--text3)',borderBottom:'1px solid var(--border)'}}>
    {children}
  </th>
);

const Td = ({ children, style={} }) => (
  <td style={{padding:'.875rem 1rem',fontSize:'.875rem',...style}}>{children}</td>
);

// ── OVERVIEW ────────────────────────────────────────────────────────────────────
function Overview() {
  const [stats, setStats] = useState({suppliers:0,factories:0,ports:0,events:0});

  useEffect(() => {
    Promise.all([getSuppliers(),getFactories(),getPorts(),getEvents()]).then(([s,f,p,e]) => {
      setStats({ suppliers:s.length, factories:f.length, ports:p.length, events:e.length });
    }).catch(console.error);
  }, []);

  const items = [
    {label:'Suppliers', value:stats.suppliers, color:'var(--purple3)', icon:'⬡'},
    {label:'Factories', value:stats.factories, color:'var(--green)',   icon:'⬢'},
    {label:'Ports',     value:stats.ports,     color:'var(--blue)',    icon:'⚓'},
    {label:'Events',    value:stats.events,    color:'var(--orange)',  icon:'⚡'},
  ];

  return (
    <div>
      <div style={{marginBottom:'2rem'}}>
        <div style={{fontSize:'1.5rem',fontWeight:900,letterSpacing:'-.02em',marginBottom:'.5rem'}}>
          Admin Dashboard
        </div>
        <div style={{color:'var(--text2)',fontSize:'.9rem'}}>
          Manage your supply chain network and run disruption simulations.
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1rem',marginBottom:'2rem'}}>
        {items.map(item => (
          <Card key={item.label} style={{padding:'1.5rem'}}>
            <div style={{fontSize:'2rem',marginBottom:'.25rem'}}>{item.icon}</div>
            <div style={{fontSize:'2rem',fontWeight:900,color:item.color,letterSpacing:'-.03em'}}>{item.value}</div>
            <div style={{fontSize:'.72rem',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.1em'}}>{item.label}</div>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader title="Quick Actions" />
        <div style={{padding:'1.5rem',display:'flex',gap:'1rem',flexWrap:'wrap'}}>
          {navItems.slice(1).map(n => (
            <a key={n.path} href={n.path} style={{
              padding:'.75rem 1.25rem',background:'var(--bg3)',
              border:'1px solid var(--border)',borderRadius:10,
              fontSize:'.85rem',color:'var(--text2)',
              display:'flex',alignItems:'center',gap:'.5rem'
            }}>{n.icon} {n.label}</a>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── SUPPLIERS ───────────────────────────────────────────────────────────────────
function Suppliers() {
  const [list,    setList]    = useState([]);
  const [form,    setForm]    = useState({id:'',name:'',tier:1,location:''});
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');

  const load = () => getSuppliers().then(setList).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await createSupplier({...form, tier:parseInt(form.tier)});
      setMsg('✅ Supplier added successfully');
      setForm({id:'',name:'',tier:1,location:''});
      load();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error adding supplier')); }
    finally { setLoading(false); }
  };

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:'1.5rem',alignItems:'start'}}>
      <Card>
        <CardHeader title={`Suppliers (${list.length})`} />
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'var(--bg3)'}}>
            <Th>ID</Th><Th>Name</Th><Th>Tier</Th><Th>Location</Th>
          </tr></thead>
          <tbody>
            {list.map(s => (
              <tr key={s.id} style={{borderBottom:'1px solid var(--border)'}}>
                <Td style={{fontSize:'.72rem',fontFamily:'var(--mono)',color:'var(--purple3)'}}>{s.id}</Td>
                <Td style={{fontWeight:500}}>{s.name}</Td>
                <Td><span style={{background:'rgba(124,58,237,.15)',color:'var(--purple3)',padding:'.15rem .5rem',borderRadius:5,fontSize:'.72rem',fontWeight:700}}>T{s.tier}</span></Td>
                <Td style={{color:'var(--text2)',fontSize:'.82rem'}}>{s.location}</Td>
              </tr>
            ))}
            {list.length===0 && <tr><td colSpan={4} style={{padding:'2rem',textAlign:'center',color:'var(--text3)'}}>No suppliers yet. Add your first one →</td></tr>}
          </tbody>
        </table>
      </Card>
      <Card>
        <CardHeader title="Add Supplier" />
        <form onSubmit={submit} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
          <div><Label>Supplier ID</Label>
            <input value={form.id} onChange={e=>setForm({...form,id:e.target.value})} placeholder="sup-bosch-001" required /></div>
          <div><Label>Company Name</Label>
            <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Robert Bosch GmbH" required /></div>
          <div><Label>Tier</Label>
            <select value={form.tier} onChange={e=>setForm({...form,tier:e.target.value})}>
              <option value={1}>Tier 1 — Direct supplier</option>
              <option value={2}>Tier 2 — Supplier's supplier</option>
              <option value={3}>Tier 3 — Raw materials</option>
            </select></div>
          <div><Label>Location</Label>
            <input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Stuttgart, Germany" required /></div>
          {msg && <div style={{fontSize:'.82rem',color:msg.startsWith('✅')?'var(--green)':'var(--red)',padding:'.5rem',background:msg.startsWith('✅')?'rgba(0,220,130,.1)':'rgba(255,68,68,.1)',borderRadius:6}}>{msg}</div>}
          <Btn disabled={loading}>{loading?'Adding...':'Add Supplier'}</Btn>
        </form>
      </Card>
    </div>
  );
}

// ── FACTORIES ───────────────────────────────────────────────────────────────────
function Factories() {
  const [list,    setList]    = useState([]);
  const [form,    setForm]    = useState({id:'',name:'',capacity_rate:0.85,location:''});
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');

  const load = () => getFactories().then(setList).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await createFactory({...form, capacity_rate:parseFloat(form.capacity_rate)});
      setMsg('✅ Factory added successfully');
      setForm({id:'',name:'',capacity_rate:0.85,location:''});
      load();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error adding factory')); }
    finally { setLoading(false); }
  };

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:'1.5rem',alignItems:'start'}}>
      <Card>
        <CardHeader title={`Factories (${list.length})`} />
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'var(--bg3)'}}>
            <Th>Name</Th><Th>Location</Th><Th>Capacity</Th><Th>Vulnerability</Th>
          </tr></thead>
          <tbody>
            {list.map(f => (
              <tr key={f.id} style={{borderBottom:'1px solid var(--border)'}}>
                <Td style={{fontWeight:600}}>{f.name}</Td>
                <Td style={{color:'var(--text2)',fontSize:'.82rem'}}>{f.location}</Td>
                <Td>
                  <div style={{display:'flex',alignItems:'center',gap:'.5rem'}}>
                    <div style={{width:60,height:4,background:'var(--border)',borderRadius:2}}>
                      <div style={{width:`${(f.capacity_rate||0)*100}%`,height:'100%',borderRadius:2,
                        background:f.capacity_rate>0.8?'var(--green)':f.capacity_rate>0.6?'var(--yellow)':'var(--red)'}}/>
                    </div>
                    <span style={{fontSize:'.75rem',fontFamily:'var(--mono)',color:'var(--text2)'}}>{Math.round((f.capacity_rate||0)*100)}%</span>
                  </div>
                </Td>
                <Td style={{fontFamily:'var(--mono)',fontSize:'.82rem',color:'var(--orange)'}}>{(1-(f.capacity_rate||0)).toFixed(2)}</Td>
              </tr>
            ))}
            {list.length===0 && <tr><td colSpan={4} style={{padding:'2rem',textAlign:'center',color:'var(--text3)'}}>No factories yet.</td></tr>}
          </tbody>
        </table>
      </Card>
      <Card>
        <CardHeader title="Add Factory" />
        <form onSubmit={submit} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
          <div><Label>Factory ID</Label>
            <input value={form.id} onChange={e=>setForm({...form,id:e.target.value})} placeholder="fac-pune-001" required /></div>
          <div><Label>Factory Name</Label>
            <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Tata Motors Pune Assembly" required /></div>
          <div><Label>Capacity Rate (0.0 – 1.0)</Label>
            <input type="number" min="0.01" max="1" step="0.01" value={form.capacity_rate} onChange={e=>setForm({...form,capacity_rate:e.target.value})} required />
            <div style={{fontSize:'.72rem',color:'var(--text3)',marginTop:'.3rem'}}>0.88 = 88% capacity. Lower = more vulnerable.</div>
          </div>
          <div><Label>Location</Label>
            <input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Pune, Maharashtra" required /></div>
          {msg && <div style={{fontSize:'.82rem',color:msg.startsWith('✅')?'var(--green)':'var(--red)',padding:'.5rem',background:msg.startsWith('✅')?'rgba(0,220,130,.1)':'rgba(255,68,68,.1)',borderRadius:6}}>{msg}</div>}
          <Btn disabled={loading}>{loading?'Adding...':'Add Factory'}</Btn>
        </form>
      </Card>
    </div>
  );
}

// ── PORTS ────────────────────────────────────────────────────────────────────────
function Ports() {
  const [list,    setList]    = useState([]);
  const [form,    setForm]    = useState({id:'',name:'',average_clearance_days:2.0,status:'operational'});
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');

  const load = () => getPorts().then(setList).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await createPort({...form, average_clearance_days:parseFloat(form.average_clearance_days)});
      setMsg('✅ Port added successfully');
      setForm({id:'',name:'',average_clearance_days:2.0,status:'operational'});
      load();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error adding port')); }
    finally { setLoading(false); }
  };

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:'1.5rem',alignItems:'start'}}>
      <Card>
        <CardHeader title={`Ports (${list.length})`} />
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'var(--bg3)'}}>
            <Th>Name</Th><Th>Clearance Days</Th><Th>Status</Th>
          </tr></thead>
          <tbody>
            {list.map(p => (
              <tr key={p.id} style={{borderBottom:'1px solid var(--border)'}}>
                <Td style={{fontWeight:600}}>{p.name}</Td>
                <Td style={{fontFamily:'var(--mono)',color:'var(--blue)'}}>{p.average_clearance_days}d</Td>
                <Td>
                  <span style={{
                    background:p.status==='operational'?'rgba(0,220,130,.15)':'rgba(255,68,68,.15)',
                    color:p.status==='operational'?'var(--green)':'var(--red)',
                    padding:'.2rem .6rem',borderRadius:5,fontSize:'.72rem',fontWeight:700
                  }}>{p.status}</span>
                </Td>
              </tr>
            ))}
            {list.length===0 && <tr><td colSpan={3} style={{padding:'2rem',textAlign:'center',color:'var(--text3)'}}>No ports yet.</td></tr>}
          </tbody>
        </table>
      </Card>
      <Card>
        <CardHeader title="Add Port" />
        <form onSubmit={submit} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
          <div><Label>Port ID</Label>
            <input value={form.id} onChange={e=>setForm({...form,id:e.target.value})} placeholder="port-jnpt-001" required /></div>
          <div><Label>Port Name</Label>
            <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="JNPT Mumbai" required /></div>
          <div><Label>Avg Clearance Days</Label>
            <input type="number" min="0.5" max="30" step="0.5" value={form.average_clearance_days} onChange={e=>setForm({...form,average_clearance_days:e.target.value})} required /></div>
          <div><Label>Status</Label>
            <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
              <option value="operational">Operational</option>
              <option value="congested">Congested</option>
              <option value="closed">Closed</option>
            </select></div>
          {msg && <div style={{fontSize:'.82rem',color:msg.startsWith('✅')?'var(--green)':'var(--red)',padding:'.5rem',background:msg.startsWith('✅')?'rgba(0,220,130,.1)':'rgba(255,68,68,.1)',borderRadius:6}}>{msg}</div>}
          <Btn disabled={loading}>{loading?'Adding...':'Add Port'}</Btn>
        </form>
      </Card>
    </div>
  );
}

// ── SIMULATE ─────────────────────────────────────────────────────────────────────
function Simulate() {
  const [form,    setForm]    = useState({disrupted_node_id:'',disruption_type:'port_congestion',severity_input:0.9});
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg(''); setResult(null);
    try {
      const task = await runSimulation({node_id: form.disrupted_node_id, disruption_type: form.disruption_type, severity_input: parseFloat(form.severity_input)});
      setMsg('⏳ Simulation running — checking every 2 seconds...');
      let attempts = 0; setMsg("⏳ Simulation queued — results appear in 5-15 seconds...");
      const poll = setInterval(async () => {
        attempts++;
        try {
          const status = await getSimulationStatus(task.task_id);
          if (status.task_status === "SUCCESS") {
            clearInterval(poll);
            setResult(status.result || status);
            setMsg('✅ Simulation complete');
            setLoading(false);
          } else if (status.task_status === "FAILURE") { clearInterval(poll); setMsg("❌ Simulation failed"); setLoading(false); } else if (attempts > 40) {
            clearInterval(poll);
            setMsg('❌ Simulation failed or timed out. Is Celery worker running?');
            setLoading(false);
          }
        } catch(e) {
          clearInterval(poll);
          setMsg('❌ Error polling simulation status');
          setLoading(false);
        }
      }, 2000);
    } catch(err) {
      const errMsg = err.response?.data?.detail || err.message || 'Error starting simulation'; setMsg('❌ ' + (typeof errMsg === 'object' ? JSON.stringify(errMsg) : errMsg));
      setLoading(false);
    }
  };

  return (
    <div style={{display:'grid',gridTemplateColumns:'360px 1fr',gap:'1.5rem',alignItems:'start'}}>
      <Card>
        <CardHeader title="Run Disruption Simulation" />
        <form onSubmit={submit} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
          <div><Label>Disrupted Node ID</Label>
            <input value={form.disrupted_node_id} onChange={e=>setForm({...form,disrupted_node_id:e.target.value})} placeholder="port-hamburg-001" required />
            <div style={{fontSize:'.72rem',color:'var(--text3)',marginTop:'.3rem'}}>Enter the ID of the supplier, factory, or port that is disrupted.</div>
          </div>
          <div><Label>Disruption Type</Label>
            <select value={form.disruption_type} onChange={e=>setForm({...form,disruption_type:e.target.value})}>
              <option value="port_congestion">Port Congestion</option>
              <option value="supplier_offline">Supplier Offline</option>
              <option value="capacity_degradation">Capacity Degradation</option>
              <option value="weather_strike">Weather / Strike</option>
            </select></div>
          <div><Label>Severity (0.1 = minor, 1.0 = complete failure)</Label>
            <input type="number" min="0.1" max="1.0" step="0.05" value={form.severity_input} onChange={e=>setForm({...form,severity_input:e.target.value})} required /></div>
          {msg && (
            <div style={{fontSize:'.82rem',padding:'.6rem',borderRadius:6,
              color:msg.startsWith('✅')?'var(--green)':msg.startsWith('⏳')?'var(--yellow)':'var(--red)',
              background:msg.startsWith('✅')?'rgba(0,220,130,.1)':msg.startsWith('⏳')?'rgba(255,217,61,.1)':'rgba(255,68,68,.1)'}}>
              {msg}
            </div>
          )}
          <Btn disabled={loading}>{loading?'Running simulation...':'⚡ Run Simulation'}</Btn>
        </form>
      </Card>

      <Card>
        <CardHeader title="Simulation Results" />
        {!result ? (
          <div style={{padding:'4rem',textAlign:'center',color:'var(--text3)'}}>
            <div style={{fontSize:'2rem',marginBottom:'1rem'}}>⚡</div>
            <div>Run a simulation to see factory impact results here</div>
          </div>
        ) : (
          <div style={{padding:'1.5rem'}}>
            <div style={{display:'flex',gap:'1rem',marginBottom:'1.5rem',flexWrap:'wrap'}}>
              {[
                {label:'Peak Risk',         value:result.highest_risk_level,      color:riskColor[result.highest_risk_level]},
                {label:'Factories Hit',     value:result.total_factories_affected, color:'var(--orange)'},
                {label:'Disruption Type',   value:result.disruption_type,          color:'var(--blue)'},
              ].map(s => (
                <div key={s.label} style={{padding:'.875rem 1.25rem',background:'var(--bg3)',borderRadius:10,border:'1px solid var(--border)'}}>
                  <div style={{fontSize:'1.3rem',fontWeight:900,color:s.color,marginBottom:'.2rem'}}>{s.value}</div>
                  <div style={{fontSize:'.7rem',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.08em'}}>{s.label}</div>
                </div>
              ))}
            </div>
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead><tr style={{background:'var(--bg3)'}}>
                <Th>Factory</Th><Th>Location</Th><Th>Impact Score</Th><Th>Risk Level</Th><Th>Path</Th>
              </tr></thead>
              <tbody>
                {(result.affected_factories||[])
                  .sort((a,b) => b.impact_score - a.impact_score)
                  .map((f,i) => (
                    <tr key={i} style={{borderBottom:'1px solid var(--border)'}}>
                      <Td style={{fontWeight:600}}>{f.factory_name}</Td>
                      <Td style={{color:'var(--text2)',fontSize:'.82rem'}}>{f.factory_location||'—'}</Td>
                      <Td style={{fontFamily:'var(--mono)',fontWeight:700,color:riskColor[f.risk_level]||'var(--text)'}}>{f.impact_score?.toFixed(2)}</Td>
                      <Td>
                        <span style={{display:'inline-flex',alignItems:'center',gap:'.35rem',padding:'.2rem .65rem',borderRadius:6,fontSize:'.7rem',fontWeight:700,fontFamily:'var(--mono)',background:`${riskColor[f.risk_level]||'#8888AA'}20`,color:riskColor[f.risk_level]||'#8888AA',border:`1px solid ${riskColor[f.risk_level]||'#8888AA'}40`}}>● {f.risk_level}</span>
                      </Td>
                      <Td style={{color:'var(--text3)',fontSize:'.75rem',fontFamily:'var(--mono)'}}>{f.path_type}</Td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

// ── WORKERS ──────────────────────────────────────────────────────────────────────
function Workers() {
  const [list,    setList]    = useState([]);
  const [form,    setForm]    = useState({email:'',password:'',full_name:'',role:'worker'});
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');

  const load = () => getMyUsers().then(d => setList(d.users||[])).catch(console.error);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await createUser(form);
      setMsg('✅ Team member created');
      setForm({email:'',password:'',full_name:'',role:'worker'});
      load();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error')); }
    finally { setLoading(false); }
  };

  const remove = async (userId) => {
    if (!window.confirm('Remove this team member?')) return;
    try { await deleteUser(userId); load(); } catch(e){}
  };

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 360px',gap:'1.5rem',alignItems:'start'}}>
      <Card>
        <CardHeader title={`Team Members (${list.length})`} />
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead><tr style={{background:'var(--bg3)'}}>
            <Th>Name</Th><Th>Email</Th><Th>Role</Th><Th></Th>
          </tr></thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id} style={{borderBottom:'1px solid var(--border)'}}>
                <Td style={{fontWeight:600}}>{u.full_name}</Td>
                <Td style={{color:'var(--text2)',fontSize:'.82rem'}}>{u.email}</Td>
                <Td>
                  <span style={{
                    background:u.role==='admin'?'rgba(0,220,130,.15)':'rgba(0,212,255,.15)',
                    color:u.role==='admin'?'var(--green)':'var(--blue)',
                    padding:'.2rem .6rem',borderRadius:5,fontSize:'.72rem',fontWeight:700
                  }}>{u.role}</span>
                </Td>
                <Td>
                  <button onClick={()=>remove(u.id)} style={{background:'rgba(255,68,68,.1)',color:'var(--red)',border:'1px solid rgba(255,68,68,.2)',borderRadius:6,padding:'.25rem .6rem',fontSize:'.72rem',cursor:'pointer'}}>
                    Remove
                  </button>
                </Td>
              </tr>
            ))}
            {list.length===0 && <tr><td colSpan={4} style={{padding:'2rem',textAlign:'center',color:'var(--text3)'}}>No team members yet.</td></tr>}
          </tbody>
        </table>
      </Card>
      <Card>
        <CardHeader title="Add Team Member" />
        <form onSubmit={submit} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
          <div><Label>Full Name</Label>
            <input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="Rahul Sharma" required /></div>
          <div><Label>Email</Label>
            <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="rahul@company.com" required /></div>
          <div><Label>Password</Label>
            <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Min 6 characters" required /></div>
          <div><Label>Role</Label>
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              <option value="worker">Worker — view only, no editing</option>
              <option value="admin">Admin — full access</option>
            </select></div>
          {msg && <div style={{fontSize:'.82rem',color:msg.startsWith('✅')?'var(--green)':'var(--red)',padding:'.5rem',background:msg.startsWith('✅')?'rgba(0,220,130,.1)':'rgba(255,68,68,.1)',borderRadius:6}}>{msg}</div>}
          <Btn disabled={loading}>{loading?'Creating...':'Create Account'}</Btn>
        </form>
      </Card>
    </div>
  );
}

// ── ADMIN PORTAL ROUTER ──────────────────────────────────────────────────────────
export default function AdminPortal() {
  return (
    <Layout navItems={navItems} title="Admin Portal">
      <Routes>
        <Route index              element={<Overview />} />
        <Route path="suppliers"   element={<Suppliers />} />
        <Route path="factories"   element={<Factories />} />
        <Route path="ports"       element={<Ports />} />
        <Route path="simulate"    element={<Simulate />} />
        <Route path="workers"     element={<Workers />} />
      </Routes>
    </Layout>
  );
}
