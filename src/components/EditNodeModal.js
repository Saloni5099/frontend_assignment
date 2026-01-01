import React, { useState, useEffect } from 'react';

/**
 * Modal component for editing node information
 */
const EditNodeModal = ({ node, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    label: '',
    description: '',
    summary: '',
    metadata: {},
  });

  useEffect(() => {
    if (node) {
      setFormData({
        label: node.data.label || '',
        description: node.data.description || '',
        summary: node.data.summary || '',
        metadata: node.data.metadata || {},
      });
    }
  }, [node]);

  if (!node) return null;

  const handleChange = (field, value) => {
    if (field.startsWith('metadata.')) {
      const metaKey = field.split('.')[1];
      setFormData({
        ...formData,
        metadata: {
          ...formData.metadata,
          [metaKey]: value,
        },
      });
    } else {
      setFormData({
        ...formData,
        [field]: value,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(node.id, formData);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Node</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="label">Label</label>
            <input
              id="label"
              type="text"
              value={formData.label}
              onChange={(e) => handleChange('label', e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="summary">Summary</label>
            <input
              id="summary"
              type="text"
              value={formData.summary}
              onChange={(e) => handleChange('summary', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows="4"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              type="text"
              value={formData.metadata.category || ''}
              onChange={(e) => handleChange('metadata.category', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              value={formData.metadata.priority || ''}
              onChange={(e) => handleChange('metadata.priority', e.target.value)}
            >
              <option value="">Select Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              value={formData.metadata.notes || ''}
              onChange={(e) => handleChange('metadata.notes', e.target.value)}
              rows="3"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditNodeModal;

