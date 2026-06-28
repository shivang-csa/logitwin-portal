import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const { login }    = useAuth();
  const navigate     = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'superadmin') navigate('/superadmin');
      else if (user.role === 'admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',
      background:'var(--black)',
      backgroundImage:'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,58,237,.2) 0%, transparent 60%)',
    }}>
      <div style={{width:'100%',maxWidth:420,padding:'0 1.5rem'}}>

        {/* Logo */}
        <div style={{textAlign:'center',marginBottom:'2.5rem'}}>
          <div style={{width:56,height:56,borderRadius:16,background:'linear-gradient(135deg,#7C3AED,#4F1BBE)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 30px rgba(124,58,237,.5)',margin:'0 auto 1rem'}}>
            <svg width="28" height="28" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="4" r="3" fill="white" opacity=".9"/>
              <circle cx="3" cy="14" r="2.5" fill="white" opacity=".7"/>
              <circle cx="17" cy="14" r="2.5" fill="white" opacity=".7"/>
              <line x1="10" y1="7" x2="3" y2="12" stroke="white" strokeWidth="1.2" opacity=".5"/>
              <line x1="10" y1="7" x2="17" y2="12" stroke="white" strokeWidth="1.2" opacity=".5"/>
            </svg>
          </div>
          <h1 style={{fontSize:'1.8rem',fontWeight:900,letterSpacing:'-.03em',marginBottom:'.25rem'}}>LogiTwin</h1>
          <p style={{color:'var(--text2)',fontSize:'.9rem'}}>Sign in to your supply chain portal</p>
        </div>

        {/* Form card */}
        <div style={{
          background:'var(--bg2)',border:'1px solid var(--border2)',
          borderRadius:20,padding:'2rem',
          boxShadow:'0 40px 80px rgba(0,0,0,.6)',
        }}>
          <form onSubmit={handleSubmit}>
            <div style={{marginBottom:'1.25rem'}}>
              <label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.5rem'}}>
                Email Address
              </label>
              <input
                type="email" value={email} required
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>

            <div style={{marginBottom:'1.5rem'}}>
              <label style={{display:'block',fontSize:'.72rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.08em',color:'var(--text2)',marginBottom:'.5rem'}}>
                Password
              </label>
              <input
                type="password" value={password} required
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••"
              />
            </div>

            {error && (
              <div style={{
                background:'rgba(255,68,68,.1)',border:'1px solid rgba(255,68,68,.3)',
                borderRadius:8,padding:'.75rem 1rem',marginBottom:'1rem',
                color:'#FF4444',fontSize:'.85rem',
              }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              width:'100%',padding:'1rem',borderRadius:10,
              background: loading ? 'var(--border2)' : 'var(--purple)',
              color:'white',fontWeight:700,fontSize:'1rem',
              boxShadow: loading ? 'none' : '0 0 30px rgba(124,58,237,.4)',
              transform: loading ? 'none' : undefined,
            }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div style={{textAlign:'center',marginTop:'1.5rem',fontSize:'.78rem',color:'var(--text3)'}}>
            Contact your administrator for access
          </div>
        </div>

        <div style={{textAlign:'center',marginTop:'1.5rem',fontSize:'.75rem',color:'var(--text3)'}}>
          LogiTwin AI Engine · Supply Chain Intelligence Platform
        </div>
      </div>
    </div>
  );
}
