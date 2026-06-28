import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const Logo = () => (
  <div style={{display:'flex',alignItems:'center',gap:'10px',fontWeight:800,fontSize:'1.1rem',letterSpacing:'-.02em'}}>
    <div style={{width:34,height:34,borderRadius:10,background:'linear-gradient(135deg,#7C3AED,#4F1BBE)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 20px rgba(124,58,237,.5)'}}>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="4" r="3" fill="white" opacity=".9"/>
        <circle cx="3" cy="14" r="2.5" fill="white" opacity=".7"/>
        <circle cx="17" cy="14" r="2.5" fill="white" opacity=".7"/>
        <line x1="10" y1="7" x2="3" y2="12" stroke="white" strokeWidth="1.2" opacity=".5"/>
        <line x1="10" y1="7" x2="17" y2="12" stroke="white" strokeWidth="1.2" opacity=".5"/>
      </svg>
    </div>
    LogiTwin
  </div>
);

const NavItem = ({ icon, label, path, active }) => {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(path)} style={{
      display:'flex',alignItems:'center',gap:'.75rem',
      padding:'.7rem 1rem',borderRadius:10,cursor:'pointer',
      background: active ? 'rgba(124,58,237,.15)' : 'transparent',
      color: active ? 'var(--purple3)' : 'var(--text2)',
      fontWeight: active ? 600 : 400,fontSize:'.875rem',
      border: active ? '1px solid rgba(124,58,237,.2)' : '1px solid transparent',
      marginBottom:4,
    }}>
      <span style={{fontSize:'1.1rem'}}>{icon}</span>
      {label}
    </div>
  );
};

export default function Layout({ children, navItems, title }) {
  const { user, logout } = useAuth();
  const location         = useLocation();

  const roleBadgeColor = {
    superadmin: '#7C3AED',
    admin:      '#00DC82',
    worker:     '#00D4FF',
  }[user?.role] || '#8888AA';

  return (
    <div style={{display:'flex',height:'100vh',overflow:'hidden'}}>

      {/* SIDEBAR */}
      <div style={{
        width:240,flexShrink:0,
        background:'var(--bg2)',
        borderRight:'1px solid var(--border)',
        display:'flex',flexDirection:'column',
        padding:'1.5rem 1rem',
        overflowY:'auto',
      }}>
        <div style={{marginBottom:'2rem'}}><Logo /></div>

        {/* Company name */}
        <div style={{
          padding:'.75rem 1rem',borderRadius:10,
          background:'var(--bg3)',border:'1px solid var(--border)',
          marginBottom:'1.5rem',
        }}>
          <div style={{fontSize:'.68rem',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.1em',marginBottom:'.25rem'}}>Company</div>
          <div style={{fontSize:'.875rem',fontWeight:700,color:'var(--text)'}}>{user?.company_name}</div>
        </div>

        {/* Nav items */}
        <nav style={{flex:1}}>
          {navItems?.map(item => (
            <NavItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              path={item.path}
              active={location.pathname === item.path || location.pathname.startsWith(item.path + '/')}
            />
          ))}
        </nav>

        {/* User info + logout */}
        <div style={{borderTop:'1px solid var(--border)',paddingTop:'1rem',marginTop:'1rem'}}>
          <div style={{fontSize:'.8rem',color:'var(--text2)',marginBottom:'.25rem'}}>{user?.full_name}</div>
          <div style={{fontSize:'.7rem',color:'var(--text3)',marginBottom:'.75rem'}}>{user?.email}</div>
          <div style={{display:'inline-flex',alignItems:'center',gap:'.35rem',padding:'.2rem .6rem',borderRadius:6,background:`${roleBadgeColor}20`,border:`1px solid ${roleBadgeColor}40`,fontSize:'.65rem',fontWeight:700,color:roleBadgeColor,textTransform:'uppercase',letterSpacing:'.08em',marginBottom:'.75rem'}}>
            ● {user?.role}
          </div>
          <div onClick={logout} style={{
            display:'flex',alignItems:'center',gap:'.5rem',
            padding:'.6rem 1rem',borderRadius:8,cursor:'pointer',
            color:'var(--text3)',fontSize:'.82rem',
            border:'1px solid var(--border)',
          }}>
            ⎋ Sign out
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{flex:1,overflowY:'auto',background:'var(--black)'}}>
        {/* Topbar */}
        <div style={{
          position:'sticky',top:0,zIndex:100,
          background:'rgba(0,0,0,.85)',backdropFilter:'blur(20px)',
          borderBottom:'1px solid var(--border)',
          padding:'0 2rem',height:64,
          display:'flex',alignItems:'center',
        }}>
          <h1 style={{fontSize:'1.1rem',fontWeight:700,letterSpacing:'-.02em'}}>{title}</h1>
        </div>

        {/* Page content */}
        <div style={{padding:'2rem'}}>
          {children}
        </div>
      </div>
    </div>
  );
}
