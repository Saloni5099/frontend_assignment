import React from 'react';

/**
 * Side panel component for displaying detailed node information
 */
const SidePanel = ({ selectedNode, onClose, onEdit, breadcrumbPath = ['Root'] }) => {
  const displayNode = selectedNode || null;
  const { label, description, summary, metadata } = displayNode?.data || {};

  return (
    <div className="side-panel">
      <div className="side-panel-header">
        <div>
          <h2>Architecture Documentation</h2>
          <p className="subtitle">Interactive component visualization</p>
        </div>
        <button className="theme-toggle" aria-label="Theme toggle">
          <span>☀️</span>
        </button>
      </div>
      <div className="side-panel-content">
        <div className="breadcrumb">
          {breadcrumbPath.map((item, index) => (
            <span key={index} className="breadcrumb-item">
              {item}
              {index < breadcrumbPath.length - 1 && <span className="breadcrumb-separator"> / </span>}
            </span>
          ))}
        </div>

        {displayNode ? (
          <>
            <div className="detail-section">
              <div className="title-row">
                <h3>{label}</h3>
                <button className="edit-btn-small" onClick={() => onEdit(displayNode)} title="Edit">
                  <span>✏️</span> Edit
                </button>
              </div>
            </div>

            <div className="detail-section">
              <div className="summary-header">
                <h4>SUMMARY:</h4>
                <button className="edit-btn-small" onClick={() => onEdit(displayNode)} title="Edit">
                  <span>✏️</span> Edit
                </button>
              </div>
              <p className="summary-text">{summary || description || 'No summary available'}</p>
            </div>

            {description && description !== summary && (
              <div className="detail-section">
                <h4>Description</h4>
                <p>{description}</p>
              </div>
            )}

            {metadata && Object.keys(metadata).length > 0 && (
              <div className="detail-section">
                <h4>Metadata</h4>
                <div className="metadata-grid">
                  {Object.entries(metadata).map(([key, value]) => (
                    <div key={key} className="metadata-item">
                      <span className="metadata-key">{key}:</span>
                      <span className="metadata-value">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p>Click on a node to view its details</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidePanel;

