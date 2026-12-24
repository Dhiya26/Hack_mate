import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { 
  Bell, 
  PlusCircle, 
  LogOut, 
  User, 
  Layers, 
  Sparkles, 
  Menu, 
  X,
  Compass,
  CheckCircle2,
  ChevronDown,
  MessageSquare
} from 'lucide-react';
import { mockStore } from '../../services/mockStore';

export const Navbar: React.FC = () => {
  const { currentUser, studentProfile, logout, isConfigured, isGuest } = useAuth();
  const { unreadCount, notifications, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Hide navbar on login screen
  if (location.pathname === '/login' || (location.pathname === '/' && !currentUser && !isGuest)) {
    return null;
  }
  
  const navLinks = [
    { label: 'Home', path: '/home' },
    { label: 'Discover', path: '/discover' },
    { label: 'Teams', path: '/teams' },
    { label: 'Chats', path: '/chats', authOnly: true },
    { label: 'Dashboard', path: '/dashboard', authOnly: true },
    { label: 'About', path: '/about' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Main Header matching Figma */}

      {/* Main Header matching Figma */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'rgba(244, 239, 230, 0.94)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(20, 20, 19, 0.08)'
      }}>
        <div className="container-custom" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 'var(--header-height)'
        }}>
          
          {/* Left: Brand Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-dark-island)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <span style={{
                color: '#FFF',
                fontWeight: 800,
                fontSize: '16px',
                fontFamily: 'var(--font-mono)'
              }}>
                H
              </span>
            </div>
            <span style={{
              fontSize: '20px',
              fontWeight: 800,
              letterSpacing: '-0.5px',
              color: 'var(--text-main)'
            }}>
              hackmate<span style={{ color: 'var(--accent-terracotta)' }}>.</span>
            </span>
          </Link>

          {/* Center: Figma-style Pill Navigation Capsule */}
          <nav className="desktop-nav" style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-dark-island)',
            padding: '4px 6px',
            borderRadius: 'var(--radius-pill)',
            gap: '2px',
            boxShadow: 'var(--shadow-md)'
          }}>
            {navLinks.map(link => {
              if (link.authOnly && !currentUser) return null;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    padding: '7px 16px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '13px',
                    fontWeight: 500,
                    color: isActive ? '#FFFFFF' : '#A9A59E',
                    backgroundColor: isActive ? '#242424' : 'transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions & User Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            
            {currentUser ? (
              <>
                <Link
                  to="/teams/create"
                  className="pill-button-primary"
                  style={{ fontSize: '13px', padding: '8px 16px' }}
                >
                  <PlusCircle size={15} />
                  <span>New Project</span>
                </Link>

                {/* Notifications Bell Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                    }}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-main)',
                      position: 'relative'
                    }}
                    aria-label="Notifications"
                  >
                    <Bell size={18} />
                    {unreadCount > 0 && (
                      <span style={{
                        position: 'absolute',
                        top: '-2px',
                        right: '-2px',
                        backgroundColor: 'var(--accent-terracotta)',
                        color: '#FFF',
                        fontSize: '10px',
                        fontWeight: 700,
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #FFF'
                      }}>
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {notifDropdownOpen && (
                    <div style={{
                      position: 'absolute',
                      right: 0,
                      top: '46px',
                      width: '320px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-light)',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '12px',
                      zIndex: 100
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid var(--border-light)',
                        paddingBottom: '8px',
                        marginBottom: '8px'
                      }}>
                        <span style={{ fontWeight: 700, fontSize: '14px' }}>Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={() => markAllAsRead()}
                            style={{ fontSize: '11px', color: 'var(--accent-terracotta)', fontWeight: 600 }}
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div style={{ maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {notifications.length === 0 ? (
                          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 5).map(notif => (
                            <div
                              key={notif.id}
                              onClick={() => {
                                markAsRead(notif.id);
                                if (notif.type === 'new_application' && notif.relatedEntityId) {
                                  navigate(`/teams/${notif.relatedEntityId}/manage`);
                                } else if (notif.relatedEntityType === 'team') {
                                  navigate(`/teams/${notif.relatedEntityId}`);
                                } else if (notif.relatedEntityType === 'application' || notif.relatedEntityType === 'invitation') {
                                  navigate('/applications');
                                }
                                setNotifDropdownOpen(false);
                              }}
                              style={{
                                padding: '8px 10px',
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: notif.isRead ? 'transparent' : 'var(--bg-page-subtle)',
                                cursor: 'pointer',
                                borderLeft: notif.isRead ? '2px solid transparent' : '2px solid var(--accent-terracotta)'
                              }}
                            >
                              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-main)' }}>
                                {notif.title}
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                {notif.message}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '8px', marginTop: '8px', textAlign: 'center' }}>
                        <Link
                          to="/notifications"
                          onClick={() => setNotifDropdownOpen(false)}
                          style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-main)' }}
                        >
                          View all notifications →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Avatar Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setNotifDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '3px',
                      borderRadius: 'var(--radius-pill)',
                      border: '1px solid var(--border-light)',
                      backgroundColor: '#FFFFFF'
                    }}
                  >
                    <img
                      src={studentProfile?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                      alt={studentProfile?.fullName || 'User'}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        objectFit: 'cover'
                      }}
                    />
                  </button>

                  {userDropdownOpen && (
                    <div style={{
                      position: 'absolute',
                      right: 0,
                      top: '46px',
                      width: '220px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-light)',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '8px',
                      zIndex: 100
                    }}>
                      <div style={{ padding: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <div style={{ fontWeight: 700, fontSize: '13px' }}>{studentProfile?.fullName || 'Student'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{studentProfile?.email}</div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '6px 0' }}>
                        <Link
                          to="/dashboard"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            fontSize: '13px',
                            color: 'var(--text-main)',
                            borderRadius: '6px'
                          }}
                        >
                          <Layers size={15} /> Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            fontSize: '13px',
                            color: 'var(--text-main)',
                            borderRadius: '6px'
                          }}
                        >
                          <User size={15} /> My Profile
                        </Link>
                        <Link
                          to="/applications"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            fontSize: '13px',
                            color: 'var(--text-main)',
                            borderRadius: '6px'
                          }}
                        >
                          <CheckCircle2 size={15} /> Applications
                        </Link>
                        <Link
                          to="/chats"
                          onClick={() => setUserDropdownOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            fontSize: '13px',
                            color: 'var(--text-main)',
                            borderRadius: '6px'
                          }}
                        >
                          <MessageSquare size={15} /> Squad Chats
                        </Link>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '6px' }}>
                        <button
                          onClick={handleLogout}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px',
                            fontSize: '13px',
                            color: '#DC2626',
                            width: '100%',
                            textAlign: 'left'
                          }}
                        >
                          <LogOut size={15} /> Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {isGuest && (
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: 'var(--accent-terracotta)',
                    backgroundColor: 'var(--accent-terracotta-subtle)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-pill)',
                  }}>
                    Guest
                  </span>
                )}
                <Link to="/login" className="pill-button-outline" style={{ fontSize: '13px', padding: '8px 18px' }}>
                  Sign In
                </Link>
                <Link to="/signup" className="pill-button-primary" style={{ fontSize: '13px', padding: '8px 18px' }}>
                  Get Started
                </Link>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-toggle"
              style={{
                display: 'none',
                width: '36px',
                height: '36px',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                border: '1px solid var(--border-light)',
                background: '#FFFFFF'
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div style={{
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid var(--border-light)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: location.pathname === link.path ? 'var(--accent-terracotta)' : 'var(--text-main)',
                  backgroundColor: location.pathname === link.path ? 'var(--accent-terracotta-subtle)' : 'transparent'
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <style>{`
        @media (max-width: 820px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-toggle {
            display: flex !important;
          }
        }
      `}</style>
    </>
  );
};
