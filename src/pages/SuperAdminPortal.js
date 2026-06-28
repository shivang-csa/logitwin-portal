import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../components/Layout';
import { getCompanies, createCompany, createCompanyUser, getCompanyUsers } from '../api/client';

const navItems = [
  { icon: '◉', label: 'All Companies', path: '/superadmin' },
  { icon: '＋', label: 'New Company',   path: '/superadmin/new' },
];

const Card = ({ children, style={} }) => (
  <div style={{background:'var(--bg2)',border:'1px solid var(--border)',borderRadius:16,...style}}>{children}</div>
);
const CardHeader = ({ title, action }) => (
  <div style={{padding:'1.25rem 1.5rem',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
    <div style={{fontWeight:700,fontSize:'.95rem'}}>{title}</div>{action}
  </div>
);
const Btn = ({ children, onClick, disabled, color='var(--purple)' }) => (
  <button onClick={onClick} disabled={disabled} style={{padding:'.6rem 1.25rem',borderRadius:8,fontWeight:600,fontSize:'.85rem',background:disabled?'var(--border)':color,color:disabled?'var(--text3)':'white',cursor:disabled?'default':'pointer',border:'none'}}>{children}</button>
);

// ── ALL COMPANIES ────────────────────────────────────────────────────────────────
function Companies() {
  const [companies, setCompanies]   = useState([]);
  const [selected,  setSelected]    = useState(null);
  const [users,     setUsers]       = useState([]);
  const [userForm,  setUserForm]    = useState({ email:'', password:'', full_name:'', role:'admin' });
  const [msg,       setMsg]         = useState('');
  const [loading,   setLoading]     = useState(false);

  useEffect(() => { getCompanies().then(d => setCompanies(d.companies||[])); }, []);

  const selectCompany = async (c) => {
    setSelected(c); setMsg('');
    const d = await getCompanyUsers(c.id);
    setUsers(d.users||[]);
  };

  const addUser = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await createCompanyUser(selected.id, userForm);
      setMsg('✅ User created successfully');
      setUserForm({ email:'', password:'', full_name:'', role:'admin' });
      const d = await getCompanyUsers(selected.id); setUsers(d.users||[]);
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error')); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{marginBottom:'2rem'}}>
        <div style={{fontSize:'1.5rem',fontWeight:900,letterSpacing:'-.02em',marginBottom:'.5rem'}}>All Client Companies</div>
        <div style={{color:'var(--text2)',fontSize:'.9rem'}}>You are logged in as LogiTwin SuperAdmin. Full platform visibility.</div>
      </div>

      <div style={{display:'grid',gridTemplateColumns: selected ? '1fr 400px' : '1fr',gap:'1.5rem'}}>
        <Card>
          <CardHeader title={`Companies (${companies.length})`} action={<a href="/superadmin/new" style={{padding:'.5rem 1rem',background:'var(--purple)',color:'white',borderRadius:8,fontSize:'.82rem',fontWeight:600}}>+ New Company</a>} />
          {companies.length === 0 ? (
            <div style={{padding:'3rem',textAlign:'center',color:'var(--text3)'}}>No companies yet. Create your first client.</div>
          ) : (
            <table style={{width:'100%',borderCollapse:'collapse'}}>
              <thead><tr style={{background:'var(--bg3)'}}>
                {['Company','Industry','ID',''].map(h => <th key={h} style={{padding:'.75rem 1rem',textAlign:'left',fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.1em',color:'var(--text3)',borderBottom:'1px solid var(--border)'}}>{h}</th>)}
              </tr></thead>
              <tbody>
                {companies.map(c => (
                  <tr key={c.id} style={{borderBottom:'1px solid var(--border)',cursor:'pointer',background: selected?.id===c.id ? 'rgba(124,58,237,.05)':'transparent'}} onClick={() => selectCompany(c)}>
                    <td style={{padding:'.875rem 1rem',fontWeight:600,fontSize:'.875rem'}}>{c.name}</td>
                    <td style={{padding:'.875rem 1rem',fontSize:'.82rem',color:'var(--text2)'}}>{c.industry}</td>
                    <td style={{padding:'.875rem 1rem',fontSize:'.72rem',fontFamily:'var(--mono)',color:'var(--text3)'}}>{c.id}</td>
                    <td style={{padding:'.875rem 1rem',fontSize:'.75rem',color:'var(--purple3)'}}>Manage →</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        {selected && (
          <div style={{display:'flex',flexDirection:'column',gap:'1rem'}}>
            <Card>
              <CardHeader title={`${selected.name} — Users (${users.length})`} />
              <div style={{padding:'1rem'}}>
                {users.length === 0 ? (
                  <div style={{padding:'1rem',textAlign:'center',color:'var(--text3)',fontSize:'.85rem'}}>No users yet</div>
                ) : users.map(u => (
                  <div key={u.id} style={{padding:'.75rem',background:'var(--bg3)',borderRadius:8,border:'1px solid var(--border)',marginBottom:'.5rem'}}>
                    <div style={{fontWeight:600,fontSize:'.85rem',marginBottom:'.2rem'}}>{u.full_name}</div>
                    <div style={{fontSize:'.75rem',color:'var(--text2)',marginBottom:'.3rem'}}>{u.email}</div>
                    <span style={{background: u.role==='admin'?'rgba(0,220,130,.15)':'rgba(0,212,255,.15)',color: u.role==='admin'?'var(--green)':'var(--blue)',padding:'.15rem .5rem',borderRadius:5,fontSize:'.68rem',fontWeight:700}}>{u.role}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Add User" />
              <form onSubmit={addUser} style={{padding:'1rem',display:'flex',flexDirection:'column',gap:'.75rem'}}>
                <div><label style={{display:'block',fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.3rem'}}>Full Name</label>
                  <input value={userForm.full_name} onChange={e=>setUserForm({...userForm,full_name:e.target.value})} placeholder="Supply Chain Manager" required /></div>
                <div><label style={{display:'block',fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.3rem'}}>Email</label>
                  <input type="email" value={userForm.email} onChange={e=>setUserForm({...userForm,email:e.target.value})} placeholder="manager@company.com" required /></div>
                <div><label style={{display:'block',fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.3rem'}}>Password</label>
                  <input type="password" value={userForm.password} onChange={e=>setUserForm({...userForm,password:e.target.value})} placeholder="••••••••" required /></div>
                <div><label style={{display:'block',fontSize:'.68rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.3rem'}}>Role</label>
                  <select value={userForm.role} onChange={e=>setUserForm({...userForm,role:e.target.value})}>
                    <option value="admin">Admin</option>
                    <option value="worker">Worker</option>
                  </select></div>
                {msg && <div style={{fontSize:'.78rem',color: msg.startsWith('✅')?'var(--green)':'var(--red)'}}>{msg}</div>}
                <Btn disabled={loading}>{loading ? 'Creating...' : 'Create User'}</Btn>
              </form>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// ── NEW COMPANY ──────────────────────────────────────────────────────────────────
function NewCompany() {
  const [form,    setForm]    = useState({ name:'', industry:'' });
  const [admin,   setAdmin]   = useState({ email:'', password:'', full_name:'' });
  const [step,    setStep]    = useState(1);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState('');

  const createCo = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      const d = await createCompany(form);
      setCompany(d.company);
      setStep(2);
      setMsg('✅ Company created. Now add the admin user.');
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error')); }
    finally { setLoading(false); }
  };

  const createAdmin = async (e) => {
    e.preventDefault(); setLoading(true); setMsg('');
    try {
      await createCompanyUser(company.id, { ...admin, role:'admin' });
      setMsg('✅ All done! Client can now log in.');
      setStep(3);
    } catch(err) { setMsg('❌ ' + (err.response?.data?.detail || 'Error')); }
    finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:560}}>
      <div style={{marginBottom:'2rem'}}>
        <div style={{fontSize:'1.5rem',fontWeight:900,letterSpacing:'-.02em',marginBottom:'.5rem'}}>Onboard New Client</div>
        <div style={{display:'flex',gap:'.5rem',marginTop:'1rem'}}>
          {['Create Company','Create Admin','Done'].map((s,i) => (
            <div key={i} style={{display:'flex',alignItems:'center',gap:'.5rem'}}>
              <div style={{width:28,height:28,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.75rem',fontWeight:700,background: step>i?'var(--purple)':'var(--border)',color: step>i?'white':'var(--text3)'}}>{i+1}</div>
              <span style={{fontSize:'.82rem',color: step>i?'var(--text)':'var(--text3)'}}>{s}</span>
              {i<2 && <span style={{color:'var(--border2)'}}>→</span>}
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <Card>
          <CardHeader title="Step 1 — Company Details" />
          <form onSubmit={createCo} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
            <div><label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.4rem'}}>Company Name</label>
              <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Tata Motors" required /></div>
            <div><label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.4rem'}}>Industry</label>
              <select value={form.industry} onChange={e=>setForm({...form,industry:e.target.value})} required>
                <option value="">Select industry</option>
                <option value="Automotive">Automotive</option>
                <option value="Pharmaceuticals">Pharmaceuticals</option>
                <option value="Electronics">Electronics</option>
                <option value="FMCG">FMCG / Retail</option>
                <option value="Logistics">Logistics</option>
                <option value="Steel">Steel / Metals</option>
                <option value="Other">Other</option>
              </select></div>
            {msg && <div style={{fontSize:'.82rem',color: msg.startsWith('✅')?'var(--green)':'var(--red)'}}>{msg}</div>}
            <Btn disabled={loading}>{loading ? 'Creating...' : 'Create Company →'}</Btn>
          </form>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader title={`Step 2 — Admin for ${company?.name}`} />
          <div style={{padding:'1rem 1.5rem',background:'rgba(0,220,130,.06)',borderBottom:'1px solid rgba(0,220,130,.15)',fontSize:'.82rem',color:'var(--green)'}}>
            ✅ Company ID: {company?.id}
          </div>
          <form onSubmit={createAdmin} style={{padding:'1.5rem',display:'flex',flexDirection:'column',gap:'1rem'}}>
            <div><label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.4rem'}}>Admin Full Name</label>
              <input value={admin.full_name} onChange={e=>setAdmin({...admin,full_name:e.target.value})} placeholder="Supply Chain Head" required /></div>
            <div><label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.4rem'}}>Admin Email</label>
              <input type="email" value={admin.email} onChange={e=>setAdmin({...admin,email:e.target.value})} placeholder="scm@company.com" required /></div>
            <div><label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.4rem'}}>Password</label>
              <input type="password" value={admin.password} onChange={e=>setAdmin({...admin,password:e.target.value})} placeholder="••••••••" required /></div>
            {msg && <div style={{fontSize:'.82rem',color: msg.startsWith('✅')?'var(--green)':'var(--red)'}}>{msg}</div>}
            <Btn disabled={loading}>{loading ? 'Creating...' : 'Create Admin Account →'}</Btn>
          </form>
        </Card>
      )}

      {step === 3 && (
        <Card style={{padding:'2.5rem',textAlign:'center'}}>
          <div style={{fontSize:'3rem',marginBottom:'1rem'}}>✅</div>
          <div style={{fontSize:'1.3rem',fontWeight:800,marginBottom:'.5rem'}}>Client Onboarded</div>
          <div style={{color:'var(--text2)',fontSize:'.9rem',marginBottom:'1.5rem'}}>
            {company?.name} is now live on LogiTwin. Share the portal URL and their credentials.
          </div>
          <div style={{background:'var(--bg3)',border:'1px solid var(--border)',borderRadius:10,padding:'1rem',marginBottom:'1.5rem',textAlign:'left',fontSize:'.82rem',fontFamily:'var(--mono)',color:'var(--text2)'}}>
            Portal URL: http://localhost:3000/login<br/>
            Email:      {admin.email}<br/>
            Password:   {admin.password}
          </div>
          <a href="/superadmin" style={{display:'inline-block',padding:'.75rem 1.5rem',background:'var(--purple)',color:'white',borderRadius:8,fontWeight:600,fontSize:'.875rem'}}>← Back to Companies</a>
        </Card>
      )}
    </div>
  );
}

export default function SuperAdminPortal() {
  return (
    <Layout navItems={navItems} title="SuperAdmin — LogiTwin HQ">
      <Routes>
        <Route index      element={<Companies />} />
        <Route path="new" element={<NewCompany />} />
      </Routes>
    </Layout>
  );
}
