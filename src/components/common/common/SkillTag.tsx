import React from 'react';

interface SkillTagProps {
  name: string;
  level?: string;
  size?: 'sm' | 'md';
}

export const SkillTag: React.FC<SkillTagProps> = ({
  name,
  level,
  size = 'md'
}) => {
  const isSm = size === 'sm';

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      backgroundColor: 'var(--bg-page-subtle)',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-pill)',
      padding: isSm ? '2px 8px' : '4px 10px',
      fontSize: isSm ? '11px' : '12px',
      fontWeight: 500,
      fontFamily: 'var(--font-sans)',
      whiteSpace: 'nowrap'
    }}>
      <span>{name}</span>
      {level && (
        <span style={{
          fontSize: '9px',
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.03em'
        }}>
          • {level[0]}
        </span>
      )}
    </span>
  );
};
