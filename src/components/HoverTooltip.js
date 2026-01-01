import React from 'react';

/**
 * Tooltip component that appears on hover
 */
const HoverTooltip = ({ node, position }) => {
  if (!node || !position) return null;

  const { summary, metadata } = node.data;

  return (
    <div
      className="hover-tooltip"
      style={{
        position: 'fixed',
        left: `${position.x + 20}px`,
        top: `${position.y + 20}px`,
        zIndex: 1000,
        background: '#1e293b',
        color: '#ffffff',
        padding: '12px 16px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        maxWidth: '300px',
        fontSize: '13px',
        pointerEvents: 'none',
      }}
    >
      <div style={{ fontWeight: '600', marginBottom: '8px' }}>
        {node.data.label}
      </div>
      {summary && (
        <div style={{ marginBottom: '4px', opacity: 0.9 }}>{summary}</div>
      )}
      {metadata && metadata.category && (
        <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '4px' }}>
          Category: {metadata.category}
        </div>
      )}
    </div>
  );
};

export default HoverTooltip;

