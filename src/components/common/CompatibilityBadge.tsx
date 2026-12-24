import React, { useState } from 'react';
import { Sparkles, HelpCircle } from 'lucide-react';
import { MatchScoreResult } from '../../types';
import { WhyMatchModal } from './WhyMatchModal';

interface CompatibilityBadgeProps {
  result: MatchScoreResult;
  targetName: string;
  isTeam?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showDetailsButton?: boolean;
}

export const CompatibilityBadge: React.FC<CompatibilityBadgeProps> = ({
  result,
  targetName,
  isTeam = false,
  size = 'md',
  showDetailsButton = true
}) => {
  const [modalOpen, setModalOpen] = useState(false);

  const score = result.score;
  const isHigh = score >= 85;
  const isMedium = score >= 70 && score < 85;

  const bgColor = isHigh ? '#EDF4ED' : (isMedium ? '#FEF3C7' : '#F1F1F0');
  const textColor = isHigh ? '#2D5A27' : (isMedium ? '#92400E' : '#555');
  const borderColor = isHigh ? 'rgba(56, 102, 65, 0.2)' : (isMedium ? 'rgba(217, 119, 6, 0.2)' : 'rgba(0,0,0,0.08)');

  const padding = size === 'sm' ? '3px 8px' : (size === 'lg' ? '6px 14px' : '4px 10px');
  const fontSize = size === 'sm' ? '11px' : (size === 'lg' ? '14px' : '12px');

  return (
    <>
      <div
        onClick={(e) => {
          if (showDetailsButton) {
            e.stopPropagation();
            setModalOpen(true);
          }
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          backgroundColor: bgColor,
          color: textColor,
          border: `1px solid ${borderColor}`,
          borderRadius: 'var(--radius-pill)',
          padding,
          fontSize,
          fontWeight: 700,
          cursor: showDetailsButton ? 'pointer' : 'default',
          transition: 'all 0.15s ease',
          userSelect: 'none'
        }}
        title="Click to view explainable match breakdown"
      >
        <Sparkles size={size === 'sm' ? 11 : 13} />
        <span>{score}% Match</span>
        {showDetailsButton && (
          <HelpCircle size={size === 'sm' ? 10 : 12} style={{ opacity: 0.7, marginLeft: '1px' }} />
        )}
      </div>

      <WhyMatchModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        result={result}
        targetName={targetName}
        isTeam={isTeam}
      />
    </>
  );
};
