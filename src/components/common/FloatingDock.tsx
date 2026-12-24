import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, Users, FileText, Bell, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const FloatingDock: React.FC = () => {
  const location = useLocation();
  const { currentUser, studentProfile, isGuest } = useAuth();
  const { unreadCount } = useNotifications();

  // Hide floating dock on login screen
  if (location.pathname === '/login' || (location.pathname === '/' && !currentUser && !isGuest)) {
    return null;
  }

  const items = [
    { icon: Home, label: 'Home', path: '/home' },
    { icon: Compass, label: 'Discover Students', path: '/discover' },
    { icon: Users, label: 'Browse Teams', path: '/teams' },
    { icon: MessageSquare, label: 'Squad Chats', path: '/chats' },
    { icon: FileText, label: 'Applications', path: '/applications' },
    { icon: Bell, label: 'Notifications', path: '/notifications', badge: unreadCount },
  ];

  return (
    <aside
      className="floating-dock-aside"
      style={{
        position: 'fixed',
        left: '18px',
        top: '96px',
        zIndex: 100,
      }}
      aria-label="Persistent Navigation"
    >
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-pill)',
        padding: '12px 6px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        boxShadow: '0 14px 40px rgba(0, 0, 0, 0.14), 0 2px 8px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(20, 20, 19, 0.08)',
        transition: 'all 0.25s ease',
      }}>
        {/* Top Accent Dot */}
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: 'var(--accent-terracotta)',
          margin: '2px auto 6px auto'
        }} />

        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={item.label}
            style={({ isActive }) => ({
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isActive ? '#FFFFFF' : '#605D56',
              backgroundColor: isActive ? 'var(--bg-dark-island)' : 'transparent',
              boxShadow: isActive ? '0 4px 14px rgba(0, 0, 0, 0.3)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              position: 'relative',
              textDecoration: 'none'
            })}
          >
            <item.icon size={18} />
            {item.badge && item.badge > 0 ? (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                backgroundColor: 'var(--accent-terracotta)',
                color: '#FFF',
                fontSize: '9px',
                fontWeight: 700,
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {item.badge}
              </span>
            ) : null}
          </NavLink>
        ))}

        {/* User Mini Avatar */}
        <NavLink
          to="/profile"
          title="My Profile"
          style={({ isActive }) => ({
            marginTop: '4px',
            paddingTop: '8px',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            borderRadius: '50%'
          })}
        >
          {studentProfile?.avatarUrl ? (
            <img
              src={studentProfile.avatarUrl}
              alt="Avatar"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#5E35B1',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              letterSpacing: '0.5px'
            }}>
              {studentProfile?.fullName
                ? studentProfile.fullName
                    .split(' ')
                    .map((n: string) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                : 'DD'}
            </div>
          )}
        </NavLink>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .floating-dock-aside {
            top: auto !important;
            bottom: 16px !important;
            left: 50% !important;
            transform: translateX(-50%) !important;
          }
          .floating-dock-aside > div {
            flex-direction: row !important;
            padding: 6px 14px !important;
            gap: 12px !important;
          }
        }
      `}</style>
    </aside>
  );
};
