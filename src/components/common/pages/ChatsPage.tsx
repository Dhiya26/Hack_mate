import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  subscribeToUserChats, 
  subscribeToMessages, 
  sendMessage, 
  ensureGroupChat,
  toggleEmojiReaction,
  editMessage,
  deleteMessage,
  togglePinMessage,
  votePoll
} from '../services/firebase/chats';
import { getTeam } from '../services/firebase/teams';
import { ChatGroup, ChatMessage, Team, ChatAttachment, ChatPoll } from '../types';
import { 
  Send, Users, MessageSquare, ArrowLeft, Search, ExternalLink, Sparkles,
  Info, Calendar, CheckCheck, ShieldCheck, ChevronRight, Paperclip, Smile,
  Pin, Trash2, Edit2, ThumbsUp, Heart, Flame, Rocket, Eye, BarChart2,
  Megaphone, FileText, Image as ImageIcon, Github, X, Plus, Check,
  Maximize2, Minimize2
} from 'lucide-react';

const COMMON_EMOJIS = ['👍', '❤️', '🔥', '🚀', '👀', '🎉', '💡', '👏'];

const CONVERSATION_STARTERS = [
  "Let's introduce ourselves!",
  "Let's discuss the project idea.",
  "Let's divide the responsibilities.",
  "Let's set our first meeting.",
  "Let's share our initial ideas."
];

export const ChatsPage: React.FC = () => {
  const { studentProfile } = useAuth();
  const { teamId: routeTeamId } = useParams<{ teamId?: string }>();
  const navigate = useNavigate();

  const [chats, setChats] = useState<ChatGroup[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(routeTeamId || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [teamDetails, setTeamDetails] = useState<Team | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // Collaboration UI states
  const [showRightSidebar, setShowRightSidebar] = useState(true);
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [activeModalType, setActiveModalType] = useState<'poll' | 'github' | 'file' | 'image' | 'announcement' | null>(null);
  const [activeTabRight, setActiveTabRight] = useState<'info' | 'files' | 'pins'>('info');
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullScreen]);

  // Attachment & Poll state
  const [modalInput1, setModalInput1] = useState('');
  const [modalInput2, setModalInput2] = useState('');
  const [pollOptionsInputs, setPollOptionsInputs] = useState<string[]>(['Option A', 'Option B']);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 1. Subscribe to User Chats in real time
  useEffect(() => {
    if (!studentProfile?.uid) return;

    setLoadingChats(true);
    const unsubscribe = subscribeToUserChats(studentProfile.uid, (userChats) => {
      setChats(userChats);
      setLoadingChats(false);

      if (routeTeamId) {
        setSelectedChatId(routeTeamId);
      } else if (!selectedChatId && userChats.length > 0) {
        setSelectedChatId(userChats[0].teamId);
      }
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [studentProfile?.uid, routeTeamId]);

  // 2. Ensure group chat exists if route specified a teamId
  useEffect(() => {
    if (!routeTeamId || !studentProfile?.uid) return;

    const exists = chats.some(c => c.teamId === routeTeamId);
    if (!exists && !loadingChats) {
      ensureGroupChat(routeTeamId).then((chat) => {
        if (chat) {
          setSelectedChatId(chat.teamId);
        }
      }).catch(err => {
        console.warn('Could not ensure group chat for route:', err);
      });
    }
  }, [routeTeamId, studentProfile?.uid, loadingChats, chats]);

  // 3. Subscribe to messages of currently selected chat
  useEffect(() => {
    if (!selectedChatId) {
      setMessages([]);
      setTeamDetails(null);
      return;
    }

    setLoadingMessages(true);
    setSendError(null);
    setReplyingTo(null);
    setEditingMessage(null);

    // Fetch team details for member roster & project description
    getTeam(selectedChatId).then(t => {
      if (t) setTeamDetails(t);
    }).catch(() => {});

    const unsubscribe = subscribeToMessages(selectedChatId, (incomingMessages) => {
      setMessages(incomingMessages);
      setLoadingMessages(false);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [selectedChatId]);

  // 4. Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loadingMessages]);

  const activeChat = chats.find(c => c.teamId === selectedChatId) || (
    selectedChatId ? {
      id: selectedChatId,
      teamId: selectedChatId,
      teamName: teamDetails?.name || 'Squad Chat',
      projectTitle: teamDetails?.projectTitle || '',
      description: teamDetails?.description || '',
      category: teamDetails?.category || 'General',
      memberIds: teamDetails?.memberIds || [],
      createdBy: teamDetails?.createdBy || '',
      adminId: teamDetails?.createdBy || '',
      createdAt: '',
      updatedAt: '',
      lastMessage: ''
    } as ChatGroup : null
  );

  // Access validation: check if current user is an authorized squad member
  const currentUserId = studentProfile?.uid || '';
  const isAuthorizedMember = Boolean(
    activeChat && (
      activeChat.memberIds?.includes(currentUserId) ||
      activeChat.createdBy === currentUserId ||
      teamDetails?.createdBy === currentUserId ||
      teamDetails?.members?.some(m => m.userId === currentUserId) ||
      teamDetails?.memberIds?.includes(currentUserId)
    )
  );

  const isGroupAdmin = Boolean(
    activeChat && (activeChat.createdBy === currentUserId || activeChat.adminId === currentUserId)
  );

  // Pinned messages list
  const pinnedMessages = messages.filter(m => m.isPinned);

  // Shared files list collected across messages
  const sharedFiles = messages.flatMap(m => m.attachments || []).filter(Boolean);

  // Send or Update message handler
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedChatId || !studentProfile) return;

    if (editingMessage) {
      // Editing existing message
      const trimmed = inputText.trim();
      if (!trimmed) return;
      try {
        await editMessage(selectedChatId, editingMessage.id, trimmed);
        setEditingMessage(null);
        setInputText('');
      } catch (err: any) {
        setSendError('Failed to update message.');
      }
      return;
    }

    const textToSend = inputText.trim();
    if (!textToSend || isSending) return;

    setIsSending(true);
    setSendError(null);

    try {
      await sendMessage(
        selectedChatId,
        {
          uid: studentProfile.uid,
          fullName: studentProfile.fullName,
          avatarUrl: studentProfile.avatarUrl || ''
        },
        textToSend,
        {
          replyTo: replyingTo ? {
            id: replyingTo.id,
            senderName: replyingTo.senderName,
            text: replyingTo.text
          } : undefined
        }
      );
      setInputText('');
      setReplyingTo(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (err: any) {
      console.error('Failed to send message:', err);
      setSendError(err.message || 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  };

  // Quick suggestion click
  const handleSelectStarter = (starterText: string) => {
    setInputText(starterText);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Keyboard shortcut (Enter to send, Shift+Enter for new line)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  // Emoji Reaction Toggle
  const handleReactionToggle = async (messageId: string, emoji: string) => {
    if (!selectedChatId || !studentProfile) return;
    try {
      await toggleEmojiReaction(selectedChatId, messageId, emoji, studentProfile.uid);
    } catch (err) {
      console.warn('Reaction error:', err);
    }
  };

  // Pin Message Toggle
  const handleTogglePin = async (message: ChatMessage) => {
    if (!selectedChatId || !studentProfile) return;
    try {
      await togglePinMessage(selectedChatId, message.id, studentProfile.uid, !message.isPinned);
    } catch (err) {
      console.warn('Pin error:', err);
    }
  };

  // Delete Message
  const handleDeleteMessage = async (messageId: string) => {
    if (!selectedChatId) return;
    if (window.confirm('Delete this message for all squad members?')) {
      try {
        await deleteMessage(selectedChatId, messageId);
      } catch (err) {
        console.warn('Delete error:', err);
      }
    }
  };

  // Start Edit
  const handleStartEdit = (message: ChatMessage) => {
    setEditingMessage(message);
    setReplyingTo(null);
    setInputText(message.text);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Cancel Edit
  const handleCancelEdit = () => {
    setEditingMessage(null);
    setInputText('');
  };

  // Cast Poll Vote
  const handleVotePoll = async (messageId: string, optionId: string) => {
    if (!selectedChatId || !studentProfile) return;
    try {
      await votePoll(selectedChatId, messageId, optionId, studentProfile.uid);
    } catch (err) {
      console.warn('Vote error:', err);
    }
  };

  // Submit Collaboration Modal (Poll, GitHub, Document, Announcement)
  const handleModalSubmit = async () => {
    if (!selectedChatId || !studentProfile) return;

    try {
      if (activeModalType === 'poll') {
        const question = modalInput1.trim();
        const validOptions = pollOptionsInputs.map(o => o.trim()).filter(Boolean);
        if (!question || validOptions.length < 2) {
          alert('Please provide a question and at least 2 options.');
          return;
        }

        const pollData: ChatPoll = {
          id: 'poll-' + Date.now(),
          question,
          options: validOptions.map((opt, idx) => ({ id: 'opt-' + idx, text: opt, votes: [] })),
          totalVotes: 0,
          createdBy: studentProfile.uid
        };

        await sendMessage(
          selectedChatId,
          { uid: studentProfile.uid, fullName: studentProfile.fullName, avatarUrl: studentProfile.avatarUrl || '' },
          `📊 Team Poll: ${question}`,
          { poll: pollData }
        );
      } else if (activeModalType === 'github') {
        const repo = modalInput1.trim();
        const note = modalInput2.trim();
        if (!repo) return;

        const githubAttachment: ChatAttachment = {
          id: 'gh-' + Date.now(),
          name: repo.replace('https://github.com/', ''),
          type: 'github',
          url: repo.startsWith('http') ? repo : `https://github.com/${repo}`,
          meta: { note }
        };

        await sendMessage(
          selectedChatId,
          { uid: studentProfile.uid, fullName: studentProfile.fullName, avatarUrl: studentProfile.avatarUrl || '' },
          note || `Connected GitHub Repository: ${githubAttachment.name}`,
          { attachments: [githubAttachment] }
        );
      } else if (activeModalType === 'file' || activeModalType === 'image') {
        const fileName = modalInput1.trim() || (activeModalType === 'file' ? 'System_Spec.pdf' : 'Architecture_Diagram.png');
        const fileUrl = modalInput2.trim() || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800';

        const attachment: ChatAttachment = {
          id: 'att-' + Date.now(),
          name: fileName,
          type: activeModalType === 'image' ? 'image' : 'file',
          url: fileUrl,
          size: activeModalType === 'image' ? '1.8 MB' : '420 KB'
        };

        await sendMessage(
          selectedChatId,
          { uid: studentProfile.uid, fullName: studentProfile.fullName, avatarUrl: studentProfile.avatarUrl || '' },
          `Shared ${activeModalType === 'image' ? 'an image' : 'a document'}: ${fileName}`,
          { attachments: [attachment] }
        );
      } else if (activeModalType === 'announcement') {
        const text = modalInput1.trim();
        if (!text) return;

        await sendMessage(
          selectedChatId,
          { uid: studentProfile.uid, fullName: studentProfile.fullName, avatarUrl: studentProfile.avatarUrl || '' },
          text,
          { isAnnouncement: true }
        );
      }

      // Reset modal
      setActiveModalType(null);
      setModalInput1('');
      setModalInput2('');
      setPollOptionsInputs(['Option A', 'Option B']);
    } catch (err) {
      console.error('Modal action error:', err);
    }
  };

  const filteredChats = chats.filter(c => 
    c.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.category && c.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatTimestamp = (raw: any): string => {
    if (!raw) return '';
    try {
      const date = raw.toMillis ? new Date(raw.toMillis()) : (raw.seconds ? new Date(raw.seconds * 1000) : new Date(raw));
      if (isNaN(date.getTime())) return '';
      
      const now = new Date();
      const isToday = now.toDateString() === date.toDateString();
      if (isToday) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  const isSameDay = (d1: any, d2: any): boolean => {
    if (!d1 || !d2) return false;
    try {
      const date1 = d1.toMillis ? new Date(d1.toMillis()) : (d1.seconds ? new Date(d1.seconds * 1000) : new Date(d1));
      const date2 = d2.toMillis ? new Date(d2.toMillis()) : (d2.seconds ? new Date(d2.seconds * 1000) : new Date(d2));
      return date1.toDateString() === date2.toDateString();
    } catch {
      return false;
    }
  };

  const formatDateLabel = (raw: any): string => {
    if (!raw) return 'Today';
    try {
      const date = raw.toMillis ? new Date(raw.toMillis()) : (raw.seconds ? new Date(raw.seconds * 1000) : new Date(raw));
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) return 'Today';
      if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Today';
    }
  };

  return (
    <div className="container-custom" style={{ paddingTop: '20px', paddingBottom: '60px' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div>
          <div style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-terracotta)',
            fontWeight: 700
          }}>
            COLLABORATION DISPATCH
          </div>
          <h1 className="font-serif" style={{ fontSize: '28px', fontWeight: 500, color: 'var(--text-main)', marginTop: '2px' }}>
            Squad Messaging
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setIsFullScreen(prev => !prev)}
            className="pill-button-outline"
            style={{ fontSize: '12.5px', padding: '7px 16px', gap: '6px', backgroundColor: '#FFFFFF' }}
            title={isFullScreen ? 'Exit Full Screen (Esc)' : 'Full Screen'}
          >
            {isFullScreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{isFullScreen ? 'Exit Full Screen' : 'Full Screen'}</span>
          </button>
          <Link
            to="/teams"
            className="pill-button-outline"
            style={{ fontSize: '13px', padding: '7px 18px', gap: '6px' }}
          >
            <Users size={14} />
            <span>Active Squads</span>
          </Link>
        </div>
      </div>

      {/* Main 3-Section Container Card */}
      <div
        className="card-white"
        style={isFullScreen ? {
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          maxWidth: '100vw',
          maxHeight: '100vh',
          borderRadius: 0,
          zIndex: 9999,
          border: 'none',
          margin: 0,
          display: 'flex',
          backgroundColor: '#FFFFFF'
        } : {
          display: 'flex',
          height: 'calc(100vh - 160px)',
          minHeight: '580px',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          border: '1px solid var(--border-light)',
          boxShadow: 'var(--shadow-md)',
          position: 'relative',
          backgroundColor: '#FFFFFF',
          width: '100%'
        }}
      >
        
        {/* ========================================================= */}
        {/* SECTION 1: LEFT SIDEBAR (Squad Conversations List)        */}
        {/* ========================================================= */}
        <div
          className={`chat-sidebar ${selectedChatId ? 'has-active-chat' : ''}`}
          style={{
            width: '320px',
            minWidth: '280px',
            borderRight: '1px solid var(--border-light)',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FFFFFF',
            flexShrink: 0
          }}
        >
          {/* Search Header */}
          <div style={{ padding: '16px', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-page-subtle)',
              borderRadius: 'var(--radius-pill)',
              padding: '8px 14px',
              gap: '8px',
              border: '1px solid var(--border-light)'
            }}>
              <Search size={15} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search squads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  fontSize: '13px',
                  width: '100%',
                  color: 'var(--text-main)'
                }}
              />
            </div>
          </div>

          {/* Chat List Items */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loadingChats ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                Loading squads...
              </div>
            ) : filteredChats.length > 0 ? (
              filteredChats.map((chat) => {
                const isSelected = chat.teamId === selectedChatId;
                return (
                  <div
                    key={chat.teamId}
                    onClick={() => {
                      setSelectedChatId(chat.teamId);
                      navigate(`/chats/${chat.teamId}`, { replace: true });
                    }}
                    style={{
                      padding: '14px 16px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--border-light)',
                      backgroundColor: isSelected ? 'var(--bg-page-subtle)' : '#FFFFFF',
                      borderLeft: isSelected ? '3px solid var(--accent-terracotta)' : '3px solid transparent',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {/* Squad Icon */}
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      backgroundColor: isSelected ? 'var(--accent-terracotta)' : 'var(--bg-page)',
                      color: isSelected ? '#FFFFFF' : 'var(--accent-terracotta)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '15px',
                      flexShrink: 0
                    }}>
                      {chat.teamName?.charAt(0).toUpperCase() || 'S'}
                    </div>

                    {/* Metadata */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: 'var(--text-main)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {chat.teamName}
                        </h4>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', flexShrink: 0, marginLeft: '6px' }}>
                          {formatTimestamp(chat.lastMessageAt)}
                        </span>
                      </div>

                      <p style={{
                        fontSize: '12px',
                        color: 'var(--text-secondary)',
                        marginTop: '3px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {chat.lastSenderName ? (
                          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                            {chat.lastSenderName === studentProfile?.fullName ? 'You: ' : `${chat.lastSenderName.split(' ')[0]}: `}
                          </span>
                        ) : null}
                        {chat.lastMessage || 'No messages yet'}
                      </p>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                        <span style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'var(--accent-terracotta-subtle)',
                          color: 'var(--accent-terracotta)'
                        }}>
                          {chat.category || 'Squad'}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {chat.memberIds?.length || 1} members
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-page)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px auto'
                }}>
                  <MessageSquare size={20} />
                </div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                  No Squad Chats Yet
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.4' }}>
                  When your team invitation is accepted, your squad group chat launches automatically.
                </p>
                <Link
                  to="/applications"
                  className="pill-button-primary"
                  style={{ marginTop: '14px', fontSize: '12px', padding: '6px 14px' }}
                >
                  View Applications
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: CENTER CHAT WINDOW                             */}
        {/* ========================================================= */}
        <div
          className={`chat-conversation ${selectedChatId ? 'is-active' : ''}`}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FCFAF7',
            minWidth: 0,
            position: 'relative'
          }}
        >
          {activeChat ? (
            !isAuthorizedMember ? (
              // Access restricted barrier
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                padding: '40px',
                textAlign: 'center'
              }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: '#FEF2F2',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px'
                }}>
                  <ShieldCheck size={32} />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
                  Squad Access Restricted
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '420px', marginTop: '6px', lineHeight: '1.5' }}>
                  Only accepted members of <strong>{activeChat.teamName}</strong> can view and participate in this group chat.
                </p>
                <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                  <Link to="/teams" className="pill-button-primary" style={{ fontSize: '13px', padding: '8px 18px' }}>
                    Browse Teams
                  </Link>
                  <Link to="/applications" className="pill-button-outline" style={{ fontSize: '13px', padding: '8px 18px' }}>
                    Check Invitations
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Window Header */}
                <div style={{
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--border-light)',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexShrink: 0
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    {/* Mobile Back Button */}
                    <button
                      onClick={() => {
                        setSelectedChatId(null);
                        navigate('/chats', { replace: true });
                      }}
                      className="mobile-back-btn"
                      style={{
                        display: 'none',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-page)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-main)',
                        flexShrink: 0
                      }}
                    >
                      <ArrowLeft size={16} />
                    </button>

                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--bg-dark-island)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '16px',
                      flexShrink: 0
                    }}>
                      {activeChat.teamName.charAt(0).toUpperCase()}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 style={{
                          fontSize: '16px',
                          fontWeight: 800,
                          color: 'var(--text-main)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {activeChat.teamName}
                        </h3>
                        <span style={{
                          backgroundColor: 'var(--accent-sage-subtle)',
                          color: 'var(--accent-sage)',
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-pill)',
                          textTransform: 'uppercase'
                        }}>
                          {activeChat.category || 'Active Squad'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Users size={12} />
                          {teamDetails?.members?.length || activeChat.memberIds?.length || 1} Members
                        </span>
                        <span>•</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--accent-sage)', fontWeight: 600 }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-sage)', display: 'inline-block' }}></span>
                          Active Online
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Header Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setIsFullScreen(prev => !prev)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid var(--border-light)',
                        backgroundColor: isFullScreen ? 'var(--accent-terracotta-subtle)' : '#FFFFFF',
                        color: isFullScreen ? 'var(--accent-terracotta)' : 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                      title={isFullScreen ? 'Exit Full Screen (Esc)' : 'Full Screen'}
                    >
                      {isFullScreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                      <span className="hide-on-mobile">{isFullScreen ? 'Exit' : 'Full Screen'}</span>
                    </button>

                    <button
                      onClick={() => setShowRightSidebar(!showRightSidebar)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid var(--border-light)',
                        backgroundColor: showRightSidebar ? 'var(--accent-terracotta-subtle)' : '#FFFFFF',
                        color: showRightSidebar ? 'var(--accent-terracotta)' : 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                      title="Toggle Group Information"
                    >
                      <Info size={14} />
                      <span className="hide-on-mobile">{showRightSidebar ? 'Hide Info' : 'Group Info'}</span>
                    </button>

                    <Link
                      to={`/teams/${activeChat.teamId}`}
                      className="pill-button-outline"
                      style={{ fontSize: '12px', padding: '6px 12px', gap: '5px' }}
                      title="View Team Workspace"
                    >
                      <span>Squad Page</span>
                      <ExternalLink size={13} />
                    </Link>
                  </div>
                </div>

                {/* Pinned Messages Banner */}
                {pinnedMessages.length > 0 && (
                  <div style={{
                    padding: '8px 20px',
                    backgroundColor: '#FEF3C7',
                    borderBottom: '1px solid #FDE68A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    color: '#92400E'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <Pin size={13} color="#D97706" />
                      <span style={{ fontWeight: 700 }}>Pinned:</span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {pinnedMessages[pinnedMessages.length - 1].text}
                      </span>
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#B45309' }}>
                      {pinnedMessages.length} Pinned
                    </span>
                  </div>
                )}

                {/* Messages Scroll Area */}
                <div style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '20px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  {loadingMessages ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                      Syncing squad messages...
                    </div>
                  ) : messages.length > 0 ? (
                    messages.map((msg, index) => {
                      const isSystem = msg.senderId === 'system';
                      const isCurrentUser = msg.senderId === currentUserId;
                      const prevMsg = index > 0 ? messages[index - 1] : null;
                      const showDateSep = !prevMsg || !isSameDay(prevMsg.createdAt, msg.createdAt);

                      if (isSystem) {
                        return (
                          <React.Fragment key={msg.id || index}>
                            {showDateSep && (
                              <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0 6px 0' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-page)', padding: '3px 12px', borderRadius: 'var(--radius-pill)', fontWeight: 600 }}>
                                  {formatDateLabel(msg.createdAt)}
                                </span>
                              </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}>
                              <div style={{
                                backgroundColor: 'var(--bg-page-subtle)',
                                border: '1px solid var(--border-light)',
                                borderRadius: 'var(--radius-pill)',
                                padding: '5px 14px',
                                fontSize: '11px',
                                fontWeight: 600,
                                color: 'var(--text-secondary)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                              }}>
                                <Sparkles size={12} color="var(--accent-terracotta)" />
                                <span>{msg.text}</span>
                              </div>
                            </div>
                          </React.Fragment>
                        );
                      }

                      return (
                        <React.Fragment key={msg.id || index}>
                          {showDateSep && (
                            <div style={{ display: 'flex', justifyContent: 'center', margin: '14px 0 6px 0' }}>
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-page)', padding: '3px 12px', borderRadius: 'var(--radius-pill)', fontWeight: 600 }}>
                                {formatDateLabel(msg.createdAt)}
                              </span>
                            </div>
                          )}

                          <div
                            className="chat-bubble-container"
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: isCurrentUser ? 'flex-end' : 'flex-start',
                              maxWidth: '78%',
                              alignSelf: isCurrentUser ? 'flex-end' : 'flex-start',
                              position: 'relative'
                            }}
                          >
                            {/* Sender Name & Avatar for other squad members */}
                            {!isCurrentUser && (
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginBottom: '4px',
                                paddingLeft: '4px'
                              }}>
                                <img
                                  src={msg.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                                  alt={msg.senderName}
                                  style={{ width: '18px', height: '18px', borderRadius: '50%', objectFit: 'cover' }}
                                />
                                <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--text-main)' }}>
                                  {msg.senderName}
                                </span>
                                {activeChat.adminId === msg.senderId && (
                                  <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--accent-terracotta)', background: 'var(--accent-terracotta-subtle)', padding: '1px 5px', borderRadius: '4px' }}>
                                    ADMIN
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Reply Quote Banner if replying */}
                            {msg.replyTo && (
                              <div style={{
                                fontSize: '11px',
                                padding: '4px 10px',
                                backgroundColor: isCurrentUser ? 'rgba(232, 89, 58, 0.12)' : 'var(--bg-page-subtle)',
                                borderLeft: '3px solid var(--accent-terracotta)',
                                borderRadius: '6px',
                                marginBottom: '4px',
                                maxWidth: '100%',
                                color: 'var(--text-secondary)'
                              }}>
                                <span style={{ fontWeight: 700, color: 'var(--accent-terracotta)' }}>{msg.replyTo.senderName}: </span>
                                <span style={{ fontStyle: 'italic' }}>{msg.replyTo.text.substring(0, 50)}{msg.replyTo.text.length > 50 ? '...' : ''}</span>
                              </div>
                            )}

                            {/* Main Message Bubble */}
                            <div style={{
                              backgroundColor: msg.isAnnouncement 
                                ? '#FEF3C7' 
                                : (isCurrentUser ? '#FDF1EE' : '#FFFFFF'),
                              color: 'var(--text-main)',
                              padding: '11px 16px',
                              borderRadius: isCurrentUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                              fontSize: '13.5px',
                              lineHeight: '1.48',
                              wordBreak: 'break-word',
                              boxShadow: '0 1px 2px rgba(20, 20, 19, 0.04)',
                              border: msg.isAnnouncement 
                                ? '1.5px solid #F59E0B' 
                                : (isCurrentUser ? '1px solid rgba(232, 89, 58, 0.25)' : '1px solid var(--border-light)'),
                              position: 'relative'
                            }}>
                              {/* Announcement Tag */}
                              {msg.isAnnouncement && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', fontWeight: 800, color: '#B45309', textTransform: 'uppercase', marginBottom: '4px' }}>
                                  <Megaphone size={12} />
                                  <span>Squad Announcement</span>
                                </div>
                              )}

                              {/* Pinned Indicator on Bubble */}
                              {msg.isPinned && (
                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: 700, color: 'var(--accent-terracotta)', marginBottom: '4px' }}>
                                  <Pin size={10} />
                                  <span>Pinned</span>
                                </div>
                              )}

                              {/* Text content */}
                              <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>

                              {/* Edited Indicator */}
                              {msg.isEdited && (
                                <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: '6px' }}>(edited)</span>
                              )}

                              {/* Attachments rendering */}
                              {msg.attachments && msg.attachments.length > 0 && (
                                <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {msg.attachments.map(att => {
                                    if (att.type === 'github') {
                                      return (
                                        <a
                                          key={att.id}
                                          href={att.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            padding: '8px 12px',
                                            borderRadius: '8px',
                                            backgroundColor: '#1E1E1E',
                                            color: '#FFFFFF',
                                            textDecoration: 'none'
                                          }}
                                        >
                                          <Github size={18} color="#FFFFFF" />
                                          <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: '12px', fontWeight: 700 }}>{att.name}</div>
                                            <div style={{ fontSize: '10.5px', color: '#A3A099' }}>GitHub Repository</div>
                                          </div>
                                          <ExternalLink size={12} color="#FFFFFF" />
                                        </a>
                                      );
                                    }
                                    if (att.type === 'image') {
                                      return (
                                        <div key={att.id} style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
                                          <img src={att.url} alt={att.name} style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} />
                                          <div style={{ padding: '6px 10px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                                            <span>{att.name}</span>
                                            <span>{att.size || ''}</span>
                                          </div>
                                        </div>
                                      );
                                    }
                                    return (
                                      <div
                                        key={att.id}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          padding: '8px 12px',
                                          borderRadius: '8px',
                                          backgroundColor: 'var(--bg-page-subtle)',
                                          border: '1px solid var(--border-light)'
                                        }}
                                      >
                                        <FileText size={18} color="var(--accent-terracotta)" />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                          <div style={{ fontSize: '12px', fontWeight: 600 }}>{att.name}</div>
                                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>{att.size || 'Shared Document'}</div>
                                        </div>
                                        <a href={att.url} target="_blank" rel="noreferrer" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)' }}>
                                          View
                                        </a>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {/* Interactive Decision Poll rendering */}
                              {msg.poll && (
                                <div style={{
                                  marginTop: '10px',
                                  padding: '12px',
                                  backgroundColor: '#FFFFFF',
                                  borderRadius: '10px',
                                  border: '1px solid var(--border-light)'
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                    <BarChart2 size={15} color="var(--accent-terracotta)" />
                                    <span style={{ fontSize: '13px', fontWeight: 700 }}>{msg.poll.question}</span>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    {msg.poll.options.map(opt => {
                                      const votesCount = opt.votes?.length || 0;
                                      const totalVotes = msg.poll?.totalVotes || 1;
                                      const percent = totalVotes > 0 ? Math.round((votesCount / totalVotes) * 100) : 0;
                                      const hasVoted = (opt.votes || []).includes(currentUserId);

                                      return (
                                        <div
                                          key={opt.id}
                                          onClick={() => handleVotePoll(msg.id, opt.id)}
                                          style={{
                                            position: 'relative',
                                            padding: '8px 12px',
                                            borderRadius: '6px',
                                            border: `1.5px solid ${hasVoted ? 'var(--accent-terracotta)' : 'var(--border-light)'}`,
                                            backgroundColor: hasVoted ? 'var(--accent-terracotta-subtle)' : 'var(--bg-page-subtle)',
                                            cursor: 'pointer',
                                            overflow: 'hidden'
                                          }}
                                        >
                                          {/* Progress Fill */}
                                          <div style={{
                                            position: 'absolute',
                                            left: 0,
                                            top: 0,
                                            bottom: 0,
                                            width: `${percent}%`,
                                            backgroundColor: hasVoted ? 'rgba(232, 89, 58, 0.15)' : 'rgba(0,0,0,0.05)',
                                            zIndex: 0
                                          }} />
                                          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                                            <span style={{ fontWeight: hasVoted ? 700 : 500, color: hasVoted ? 'var(--accent-terracotta)' : 'var(--text-main)' }}>
                                              {hasVoted ? '✓ ' : ''}{opt.text}
                                            </span>
                                            <span style={{ fontWeight: 700, fontSize: '11px', color: 'var(--text-secondary)' }}>
                                              {votesCount} votes ({percent}%)
                                            </span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>
                                    Total: {msg.poll.totalVotes || 0} votes • Click an option to vote
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Emoji Reactions Row */}
                            {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                                {Object.entries(msg.reactions).map(([emoji, userIds]) => {
                                  const hasReacted = userIds.includes(currentUserId);
                                  return (
                                    <button
                                      key={emoji}
                                      onClick={() => handleReactionToggle(msg.id, emoji)}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '2px 8px',
                                        borderRadius: 'var(--radius-pill)',
                                        border: `1px solid ${hasReacted ? 'var(--accent-terracotta)' : 'var(--border-light)'}`,
                                        backgroundColor: hasReacted ? 'var(--accent-terracotta-subtle)' : '#FFFFFF',
                                        fontSize: '11.5px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <span>{emoji}</span>
                                      <span style={{ fontWeight: 700, fontSize: '10px', color: hasReacted ? 'var(--accent-terracotta)' : 'var(--text-secondary)' }}>
                                        {userIds.length}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Bottom row: Time, Delivery Check, and Action Buttons on Hover */}
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginTop: '3px',
                              padding: '0 4px',
                              fontSize: '10px',
                              color: 'var(--text-muted)'
                            }}>
                              <span>{formatTimestamp(msg.createdAt)}</span>
                              {isCurrentUser && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--accent-terracotta)' }}>
                                  <CheckCheck size={12} />
                                </span>
                              )}

                              {/* Hover Action Bar */}
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginLeft: '4px' }}>
                                <button
                                  type="button"
                                  onClick={() => handleReactionToggle(msg.id, '👍')}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px' }}
                                  title="Thumbs Up"
                                >
                                  👍
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReactionToggle(msg.id, '🔥')}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px' }}
                                  title="Fire"
                                >
                                  🔥
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReplyingTo(msg)}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '10px', fontWeight: 600 }}
                                >
                                  Reply
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleTogglePin(msg)}
                                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: msg.isPinned ? 'var(--accent-terracotta)' : 'var(--text-muted)' }}
                                  title={msg.isPinned ? 'Unpin' : 'Pin'}
                                >
                                  <Pin size={11} />
                                </button>
                                {isCurrentUser && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEdit(msg)}
                                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                      title="Edit"
                                    >
                                      <Edit2 size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMessage(msg.id)}
                                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                                      title="Delete"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      );
                    })
                  ) : (
                    // Welcoming Empty State with Quick Conversation Suggestions
                    <div style={{
                      padding: '36px 20px',
                      textAlign: 'center',
                      maxWidth: '460px',
                      margin: 'auto'
                    }}>
                      <div style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent-terracotta-subtle)',
                        color: 'var(--accent-terracotta)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px auto'
                      }}>
                        <Sparkles size={24} />
                      </div>
                      <h4 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
                        Your squad is ready. Let's build something amazing!
                      </h4>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: '1.5' }}>
                        All accepted team members can communicate here in real time. Choose a conversation starter to break the ice:
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '18px' }}>
                        {CONVERSATION_STARTERS.map((starter, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectStarter(starter)}
                            style={{
                              padding: '7px 14px',
                              borderRadius: 'var(--radius-pill)',
                              border: '1px solid rgba(232, 89, 58, 0.3)',
                              backgroundColor: '#FFFFFF',
                              color: 'var(--accent-terracotta)',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.15s ease'
                            }}
                            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--accent-terracotta-subtle)')}
                            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                          >
                            💬 {starter}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Reply / Edit Notice Banner above Input */}
                {replyingTo && (
                  <div style={{
                    padding: '8px 20px',
                    backgroundColor: 'var(--bg-page-subtle)',
                    borderTop: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent-terracotta)' }}>Replying to {replyingTo.senderName}:</span>
                      <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        "{replyingTo.text.substring(0, 60)}"
                      </span>
                    </div>
                    <button onClick={() => setReplyingTo(null)} style={{ color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 700 }}>
                      ✕
                    </button>
                  </div>
                )}

                {editingMessage && (
                  <div style={{
                    padding: '8px 20px',
                    backgroundColor: '#FEF3C7',
                    borderTop: '1px solid #FDE68A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12px',
                    color: '#92400E'
                  }}>
                    <span style={{ fontWeight: 700 }}>Editing your message...</span>
                    <button onClick={handleCancelEdit} style={{ color: '#92400E', cursor: 'pointer', fontWeight: 700 }}>
                      Cancel Edit
                    </button>
                  </div>
                )}

                {/* Error Banner */}
                {sendError && (
                  <div style={{
                    padding: '8px 20px',
                    backgroundColor: '#FEE2E2',
                    color: '#DC2626',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #FCA5A5'
                  }}>
                    <span>{sendError}</span>
                    <button onClick={() => setSendError(null)} style={{ fontWeight: 700, color: '#DC2626' }}>
                      ✕
                    </button>
                  </div>
                )}

                {/* Bottom Input Area */}
                <div style={{
                  padding: '12px 20px',
                  backgroundColor: '#FFFFFF',
                  borderTop: '1px solid var(--border-light)',
                  position: 'relative'
                }}>
                  {/* Emoji Quick Picker Popover */}
                  {showEmojiPicker && (
                    <div style={{
                      position: 'absolute',
                      bottom: 'calc(100% + 8px)',
                      left: '20px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      padding: '10px 14px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      gap: '8px',
                      zIndex: 100
                    }}>
                      {COMMON_EMOJIS.map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setInputText(prev => prev + emoji);
                            setShowEmojiPicker(false);
                            if (textareaRef.current) textareaRef.current.focus();
                          }}
                          style={{ fontSize: '18px', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px' }}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Attachment Dropdown Menu */}
                  {showAttachMenu && (
                    <div style={{
                      position: 'absolute',
                      bottom: 'calc(100% + 8px)',
                      left: '20px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      padding: '8px',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      width: '210px',
                      zIndex: 100
                    }}>
                      <button
                        type="button"
                        onClick={() => { setActiveModalType('poll'); setShowAttachMenu(false); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', color: 'var(--text-main)', textAlign: 'left' }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-page-subtle)')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <BarChart2 size={15} color="var(--accent-terracotta)" />
                        <span>Create Decision Poll</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setActiveModalType('github'); setShowAttachMenu(false); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', color: 'var(--text-main)', textAlign: 'left' }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-page-subtle)')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <Github size={15} color="#121212" />
                        <span>Share GitHub Repo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setActiveModalType('file'); setShowAttachMenu(false); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', color: 'var(--text-main)', textAlign: 'left' }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-page-subtle)')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <FileText size={15} color="var(--accent-sage)" />
                        <span>Share Document / PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setActiveModalType('image'); setShowAttachMenu(false); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', color: 'var(--text-main)', textAlign: 'left' }}
                        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-page-subtle)')}
                        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <ImageIcon size={15} color="#2563EB" />
                        <span>Share Architecture Diagram</span>
                      </button>

                      {isGroupAdmin && (
                        <button
                          type="button"
                          onClick={() => { setActiveModalType('announcement'); setShowAttachMenu(false); }}
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12.5px', color: '#B45309', textAlign: 'left', borderTop: '1px solid var(--border-light)' }}
                          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#FEF3C7')}
                          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <Megaphone size={15} color="#B45309" />
                          <span>Post Announcement</span>
                        </button>
                      )}
                    </div>
                  )}

                  <form
                    onSubmit={handleSendMessage}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-end',
                      gap: '8px',
                      backgroundColor: 'var(--bg-page-subtle)',
                      borderRadius: '24px',
                      padding: '6px 8px 6px 14px',
                      border: '1px solid var(--border-light)'
                    }}
                  >
                    {/* Attachment trigger */}
                    <button
                      type="button"
                      onClick={() => setShowAttachMenu(!showAttachMenu)}
                      style={{
                        padding: '6px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Attach file, poll, or GitHub repo"
                    >
                      <Paperclip size={18} />
                    </button>

                    {/* Emoji trigger */}
                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      style={{
                        padding: '6px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Add emoji"
                    >
                      <Smile size={18} />
                    </button>

                    {/* Input Textarea */}
                    <textarea
                      ref={textareaRef}
                      rows={1}
                      value={inputText}
                      onChange={handleInputResize}
                      onKeyDown={handleKeyDown}
                      placeholder={editingMessage ? "Edit message..." : "Type a message to the squad (Enter to send, Shift+Enter for new line)..."}
                      style={{
                        flex: 1,
                        border: 'none',
                        backgroundColor: 'transparent',
                        outline: 'none',
                        fontSize: '13.5px',
                        color: 'var(--text-main)',
                        resize: 'none',
                        maxHeight: '120px',
                        padding: '6px 0',
                        lineHeight: '1.45'
                      }}
                    />

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={!inputText.trim() || isSending}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: inputText.trim() && !isSending ? 'var(--accent-terracotta)' : 'var(--border-light)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                        flexShrink: 0,
                        cursor: inputText.trim() && !isSending ? 'pointer' : 'default',
                        border: 'none'
                      }}
                      title="Send message (Enter)"
                    >
                      <Send size={15} />
                    </button>
                  </form>
                </div>
              </>
            )
          ) : (
            // No selected squad state
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              padding: '40px',
              textAlign: 'center'
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-page)',
                color: 'var(--accent-terracotta)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <MessageSquare size={26} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>
                Select a Squad Conversation
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '360px', marginTop: '6px', lineHeight: '1.45' }}>
                Choose an active team from the list on the left to review messages and collaborate in real time.
              </p>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: RIGHT SIDEBAR – GROUP INFORMATION              */}
        {/* ========================================================= */}
        {activeChat && isAuthorizedMember && showRightSidebar && (
          <div
            className="chat-info-sidebar"
            style={{
              width: '300px',
              borderLeft: '1px solid var(--border-light)',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              flexShrink: 0
            }}
          >
            {/* Sidebar Top Header */}
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h4 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Squad Information
              </h4>
              <button
                onClick={() => setShowRightSidebar(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '2px'
                }}
                title="Collapse sidebar"
              >
                <X size={16} />
              </button>
            </div>

            {/* Sidebar Navigation Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)' }}>
              <button
                onClick={() => setActiveTabRight('info')}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  fontSize: '12px',
                  fontWeight: activeTabRight === 'info' ? 700 : 500,
                  color: activeTabRight === 'info' ? 'var(--accent-terracotta)' : 'var(--text-secondary)',
                  borderBottom: activeTabRight === 'info' ? '2px solid var(--accent-terracotta)' : '2px solid transparent',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Roster
              </button>
              <button
                onClick={() => setActiveTabRight('files')}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  fontSize: '12px',
                  fontWeight: activeTabRight === 'files' ? 700 : 500,
                  color: activeTabRight === 'files' ? 'var(--accent-terracotta)' : 'var(--text-secondary)',
                  borderBottom: activeTabRight === 'files' ? '2px solid var(--accent-terracotta)' : '2px solid transparent',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Files ({sharedFiles.length})
              </button>
              <button
                onClick={() => setActiveTabRight('pins')}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  fontSize: '12px',
                  fontWeight: activeTabRight === 'pins' ? 700 : 500,
                  color: activeTabRight === 'pins' ? 'var(--accent-terracotta)' : 'var(--text-secondary)',
                  borderBottom: activeTabRight === 'pins' ? '2px solid var(--accent-terracotta)' : '2px solid transparent',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Pins ({pinnedMessages.length})
              </button>
            </div>

            {/* Tab Contents */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
              {activeTabRight === 'info' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Project Overview Card */}
                  <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-page-subtle)', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', textTransform: 'uppercase' }}>
                      {activeChat.category || 'General'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 800, marginTop: '2px', color: 'var(--text-main)' }}>
                      {teamDetails?.projectTitle || activeChat.projectTitle || activeChat.teamName}
                    </div>
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: '1.45' }}>
                      {teamDetails?.description || activeChat.description || 'Collaborative engineering squad participating in hackathon sprints.'}
                    </p>
                  </div>

                  {/* Members List */}
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Squad Members ({teamDetails?.members?.length || activeChat.memberIds?.length || 1})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {(teamDetails?.members || []).map(member => {
                        const isMemberAdmin = member.userId === activeChat.createdBy || member.membershipRole === 'leader' || (member as any).isLeader;
                        return (
                          <div
                            key={member.userId}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              backgroundColor: 'var(--bg-page-subtle)'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                              <img
                                src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                                alt={member.fullName}
                                style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                              />
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {member.fullName}
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                  {member.role || 'Member'}
                                </div>
                              </div>
                            </div>
                            {isMemberAdmin && (
                              <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--accent-terracotta)', backgroundColor: 'var(--accent-terracotta-subtle)', padding: '2px 6px', borderRadius: '4px' }}>
                                👑 Admin
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Creation Date */}
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', paddingTop: '10px', borderTop: '1px solid var(--border-light)' }}>
                    <Calendar size={13} />
                    <span>Squad Created: {formatDateLabel(activeChat.createdAt)}</span>
                  </div>
                </div>
              )}

              {activeTabRight === 'files' && (
                <div>
                  {sharedFiles.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {sharedFiles.map(file => (
                        <div
                          key={file.id}
                          style={{
                            padding: '10px',
                            borderRadius: '8px',
                            backgroundColor: 'var(--bg-page-subtle)',
                            border: '1px solid var(--border-light)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                            {file.type === 'github' ? <Github size={16} /> : (file.type === 'image' ? <ImageIcon size={16} /> : <FileText size={16} />)}
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '12px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {file.name}
                              </div>
                              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{file.size || file.type}</div>
                            </div>
                          </div>
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-terracotta)', textDecoration: 'none' }}
                          >
                            Open
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ padding: '24px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                      No files or links shared yet. Use the paperclip attachment icon to share documents or GitHub repos.
                    </div>
                  )}
                </div>
              )}

              {activeTabRight === 'pins' && (
                <div>
                  {pinnedMessages.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {pinnedMessages.map(pin => (
                        <div
                          key={pin.id}
                          style={{
                            padding: '10px',
                            borderRadius: '8px',
                            backgroundColor: '#FEF3C7',
                            border: '1px solid #FDE68A',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', fontWeight: 700, color: '#92400E' }}>{pin.senderName}</span>
                            <button
                              onClick={() => handleTogglePin(pin)}
                              style={{ background: 'none', border: 'none', color: '#B45309', cursor: 'pointer', fontSize: '11px' }}
                              title="Unpin"
                            >
                              ✕
                            </button>
                          </div>
                          <p style={{ fontSize: '12px', color: '#78350F', margin: 0 }}>{pin.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ padding: '24px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                      No pinned messages. Hover over any squad message and click the pin icon to pin important notes here.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* COLLABORATION MODAL (Polls, GitHub, Files, Announcement)  */}
      {/* ========================================================= */}
      {activeModalType && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(18, 18, 18, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setActiveModalType(null)}
        >
          <div
            className="card-white"
            style={{
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: '#FFFFFF',
              boxShadow: 'var(--shadow-lg)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                {activeModalType === 'poll' && '📊 Create Decision Poll'}
                {activeModalType === 'github' && '🐙 Share GitHub Repository'}
                {activeModalType === 'file' && '📎 Share Document / Spec'}
                {activeModalType === 'image' && '🖼️ Share Architecture Diagram'}
                {activeModalType === 'announcement' && '📢 Post Squad Announcement'}
              </h3>
              <button onClick={() => setActiveModalType(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}>
                ✕
              </button>
            </div>

            {/* Modal Form Fields */}
            {activeModalType === 'poll' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Poll Question</label>
                  <input
                    type="text"
                    value={modalInput1}
                    onChange={(e) => setModalInput1(e.target.value)}
                    placeholder="e.g. Which database should we use for MVP?"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Options</label>
                  {pollOptionsInputs.map((opt, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const updated = [...pollOptionsInputs];
                          updated[idx] = e.target.value;
                          setPollOptionsInputs(updated);
                        }}
                        style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                      />
                      {pollOptionsInputs.length > 2 && (
                        <button
                          type="button"
                          onClick={() => setPollOptionsInputs(pollOptionsInputs.filter((_, i) => i !== idx))}
                          style={{ padding: '0 8px', background: 'none', border: 'none', color: '#DC2626', cursor: 'pointer' }}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  {pollOptionsInputs.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setPollOptionsInputs([...pollOptionsInputs, `Option ${String.fromCharCode(65 + pollOptionsInputs.length)}`])}
                      style={{ fontSize: '12px', color: 'var(--accent-terracotta)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0' }}
                    >
                      + Add Option
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeModalType === 'github' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>GitHub Repo URL / Slug</label>
                  <input
                    type="text"
                    value={modalInput1}
                    onChange={(e) => setModalInput1(e.target.value)}
                    placeholder="e.g. facebook/react or full URL"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Note / Context (Optional)</label>
                  <input
                    type="text"
                    value={modalInput2}
                    onChange={(e) => setModalInput2(e.target.value)}
                    placeholder="e.g. Team backend repository with FastAPI endpoints"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  />
                </div>
              </div>
            )}

            {(activeModalType === 'file' || activeModalType === 'image') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Document / File Name</label>
                  <input
                    type="text"
                    value={modalInput1}
                    onChange={(e) => setModalInput1(e.target.value)}
                    placeholder={activeModalType === 'file' ? 'e.g. Swarm_Architecture_v1.pdf' : 'e.g. Circuit_Schematic.png'}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>File URL or Link</label>
                  <input
                    type="text"
                    value={modalInput2}
                    onChange={(e) => setModalInput2(e.target.value)}
                    placeholder="e.g. https://... or leave default test preview"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px' }}
                  />
                </div>
              </div>
            )}

            {activeModalType === 'announcement' && (
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '4px' }}>Announcement Message</label>
                <textarea
                  rows={3}
                  value={modalInput1}
                  onChange={(e) => setModalInput1(e.target.value)}
                  placeholder="e.g. Team sprint review is scheduled for tomorrow at 6:00 PM!"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '13px', resize: 'vertical' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
              <button
                type="button"
                onClick={() => setActiveModalType(null)}
                className="pill-button-outline"
                style={{ fontSize: '12px', padding: '6px 14px' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleModalSubmit}
                className="pill-button-primary"
                style={{ fontSize: '12px', padding: '6px 18px' }}
              >
                Share with Squad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 900px) {
          .chat-info-sidebar {
            display: none !important;
          }
          .hide-on-mobile {
            display: none;
          }
        }
        @media (max-width: 768px) {
          .chat-sidebar {
            width: 100% !important;
          }
          .chat-sidebar.has-active-chat {
            display: none !important;
          }
          .chat-conversation {
            display: none !important;
          }
          .chat-conversation.is-active {
            display: flex !important;
          }
          .mobile-back-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
