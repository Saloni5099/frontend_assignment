import React from 'react';
import { Handle, Position } from 'reactflow';

/**
 * Custom node component for the mindmap
 */
const MindmapNode = ({ data, selected }) => {
  const isCurrentLevel = data.isCurrentLevel || false;
  
  return (
    <div
      className={`mindmap-node ${selected ? 'selected' : ''} ${isCurrentLevel ? 'current-level' : ''}`}
      style={{
        padding: isCurrentLevel ? '20px 24px' : '12px 16px',
        borderRadius: isCurrentLevel ? '50%' : '12px',
        background: isCurrentLevel 
          ? 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'
          : selected 
            ? '#3b82f6' 
            : '#10b981',
        border: `2px solid ${selected ? '#2563eb' : isCurrentLevel ? '#3b82f6' : '#059669'}`,
        color: '#ffffff',
        boxShadow: selected || isCurrentLevel
          ? '0 4px 16px rgba(59, 130, 246, 0.4)'
          : '0 2px 8px rgba(0, 0, 0, 0.2)',
        minWidth: isCurrentLevel ? '200px' : '150px',
        minHeight: isCurrentLevel ? '200px' : 'auto',
        textAlign: 'center',
        fontSize: isCurrentLevel ? '18px' : '14px',
        fontWeight: isCurrentLevel ? '600' : '500',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        wordWrap: 'break-word',
        lineHeight: '1.4',
      }}
    >
      <Handle type="target" position={Position.Left} style={{ background: '#ffffff', width: '8px', height: '8px' }} />
      <div style={{ padding: isCurrentLevel ? '10px' : '0' }}>{data.label}</div>
      <Handle type="source" position={Position.Right} style={{ background: '#ffffff', width: '8px', height: '8px' }} />
    </div>
  );
};

export default MindmapNode;

