import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

import MindmapNode from './components/MindmapNode';
import SidePanel from './components/SidePanel';
import EditNodeModal from './components/EditNodeModal';
import HoverTooltip from './components/HoverTooltip';
import { processMindmapData, getDescendantIds, getAncestorIds } from './utils/mindmapUtils';
import mindmapData from './data/mindmapData.json';
import './App.css';

// Register custom node type
const nodeTypes = {
  mindmapNode: MindmapNode,
};

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [hoverPosition, setHoverPosition] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [nodeToEdit, setNodeToEdit] = useState(null);
  const [navigationPath, setNavigationPath] = useState([]); // Track navigation path for drill down/up
  const [expandedNodes, setExpandedNodes] = useState(new Set()); // Track which nodes are expanded
  const [originalData, setOriginalData] = useState(mindmapData.nodes);
  const reactFlowInstance = useRef(null);

  // Get current level node ID (last in path, or root if empty)
  const getCurrentLevelNodeId = useCallback(() => {
    if (navigationPath.length === 0) {
      // Show root nodes
      const rootNodes = originalData.filter((node) => !node.parentId);
      return rootNodes.length > 0 ? rootNodes[0].id : null;
    }
    return navigationPath[navigationPath.length - 1];
  }, [navigationPath, originalData]);

  // Get nodes to display based on current level
  const getVisibleNodes = useCallback(() => {
    const currentLevelId = getCurrentLevelNodeId();
    if (!currentLevelId) return [];

    // Get current level node
    const currentLevelNode = originalData.find((n) => n.id === currentLevelId);
    if (!currentLevelNode) return [];

    // Get direct children
    const children = originalData.filter((node) => node.parentId === currentLevelId);
    
    // If expanded, show all descendants; otherwise just direct children
    const nodesToShow = [currentLevelNode];
    
    if (expandedNodes.has(currentLevelId)) {
      // Show all descendants
      const getAllDescendants = (nodeId) => {
        const descendants = [];
        const directChildren = originalData.filter((n) => n.parentId === nodeId);
        directChildren.forEach((child) => {
          descendants.push(child);
          descendants.push(...getAllDescendants(child.id));
        });
        return descendants;
      };
      nodesToShow.push(...getAllDescendants(currentLevelId));
    } else {
      // Show only direct children
      nodesToShow.push(...children);
    }

    return nodesToShow;
  }, [getCurrentLevelNodeId, originalData, expandedNodes]);

  // Initialize mindmap from data
  useEffect(() => {
    const visibleNodesData = getVisibleNodes();
    if (visibleNodesData.length === 0) return;
    
    const currentLevelId = getCurrentLevelNodeId();
    const { nodes: processedNodes, edges: processedEdges } = processMindmapData(visibleNodesData, currentLevelId);
    
    // Center the current level node
    if (processedNodes.length > 0 && currentLevelId) {
      const centerX = window.innerWidth / 2 - 200;
      const centerY = window.innerHeight / 2 - 100;
      const currentLevelNode = processedNodes.find(n => n.id === currentLevelId);
      if (currentLevelNode) {
        const offsetX = centerX - currentLevelNode.position.x;
        const offsetY = centerY - currentLevelNode.position.y;
        processedNodes.forEach(node => {
          node.position.x += offsetX;
          node.position.y += offsetY;
        });
      }
    }
    
    setNodes(processedNodes);
    setEdges(processedEdges);
    
    // Fit view after a short delay to ensure nodes are rendered
    setTimeout(() => {
      if (reactFlowInstance.current) {
        reactFlowInstance.current.fitView({ padding: 0.2, duration: 400 });
      }
    }, 100);
  }, [originalData, getVisibleNodes, getCurrentLevelNodeId, setNodes, setEdges]);

  // Sync selectedNode with updated data when originalData changes
  useEffect(() => {
    if (selectedNode) {
      const updatedNodeData = originalData.find(n => n.id === selectedNode.id);
      if (updatedNodeData) {
        setSelectedNode((prev) => {
          if (prev && prev.id === selectedNode.id) {
            // Only update if data actually changed to avoid unnecessary re-renders
            if (
              updatedNodeData.label === prev.data.label &&
              updatedNodeData.description === prev.data.description &&
              updatedNodeData.summary === prev.data.summary &&
              JSON.stringify(updatedNodeData.metadata || {}) === JSON.stringify(prev.data.metadata || {})
            ) {
              return prev; // No change, return same object
            }
            
            return {
              ...prev,
              data: {
                label: updatedNodeData.label,
                description: updatedNodeData.description,
                summary: updatedNodeData.summary,
                metadata: updatedNodeData.metadata || {},
              },
            };
          }
          return prev;
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalData]);

  // Handle node click - drill down or select
  const onNodeClick = useCallback((event, node) => {
    event.stopPropagation();
    
    const currentLevelId = getCurrentLevelNodeId();
    
    // If clicking on current level node, drill down to show its children
    if (node.id === currentLevelId) {
      const hasChildren = originalData.some((n) => n.parentId === node.id);
      if (hasChildren) {
        setNavigationPath((prev) => [...prev, node.id]);
        setSelectedNode(null);
      }
    } else {
      // Clicking on a child node - select it
      setSelectedNode(node);
    }
  }, [getCurrentLevelNodeId, originalData]);

  // Handle node hover
  const onNodeMouseEnter = useCallback((event, node) => {
    setHoveredNode(node);
    setHoverPosition({ x: event.clientX, y: event.clientY });
  }, []);

  const onNodeMouseMove = useCallback((event) => {
    if (hoveredNode) {
      setHoverPosition({ x: event.clientX, y: event.clientY });
    }
  }, [hoveredNode]);

  const onNodeMouseLeave = useCallback(() => {
    setHoveredNode(null);
    setHoverPosition(null);
  }, []);

  // Handle pane click - deselect
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Drill up - go back one level
  const drillUp = useCallback(() => {
    if (navigationPath.length > 0) {
      setNavigationPath((prev) => prev.slice(0, -1));
      setSelectedNode(null);
    }
  }, [navigationPath]);

  // Drill down - go deeper into selected node
  const drillDown = useCallback(() => {
    if (selectedNode) {
      const hasChildren = originalData.some((n) => n.parentId === selectedNode.id);
      if (hasChildren) {
        setNavigationPath((prev) => [...prev, selectedNode.id]);
        setSelectedNode(null);
      }
    } else {
      // Drill down from current level
      const currentLevelId = getCurrentLevelNodeId();
      if (currentLevelId) {
        const hasChildren = originalData.some((n) => n.parentId === currentLevelId);
        if (hasChildren) {
          setNavigationPath((prev) => [...prev, currentLevelId]);
        }
      }
    }
  }, [selectedNode, originalData, getCurrentLevelNodeId]);

  // Expand all - show all descendants of current level
  const expandAll = useCallback(() => {
    const currentLevelId = getCurrentLevelNodeId();
    if (currentLevelId) {
      setExpandedNodes((prev) => new Set([...prev, currentLevelId]));
    }
  }, [getCurrentLevelNodeId]);

  // Collapse all - hide all descendants of current level
  const collapseAll = useCallback(() => {
    const currentLevelId = getCurrentLevelNodeId();
    if (currentLevelId) {
      setExpandedNodes((prev) => {
        const newSet = new Set(prev);
        newSet.delete(currentLevelId);
        return newSet;
      });
    }
  }, [getCurrentLevelNodeId]);

  // Fit to view
  const fitToView = useCallback(() => {
    if (reactFlowInstance.current) {
      reactFlowInstance.current.fitView({ padding: 0.2, duration: 800 });
    }
  }, []);

  // Reset view
  const resetView = useCallback(() => {
    if (reactFlowInstance.current) {
      reactFlowInstance.current.setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 800 });
    }
  }, []);

  // Add node - placeholder for future functionality
  const addNode = useCallback(() => {
    alert('Add Node functionality - to be implemented');
  }, []);

  // Full documentation - show all nodes
  const showFullDocumentation = useCallback(() => {
    setNavigationPath([]);
    setExpandedNodes(new Set());
    setSelectedNode(null);
  }, []);

  // Download - export current view
  const downloadData = useCallback(() => {
    const dataToExport = {
      currentPath: navigationPath,
      selectedNode: selectedNode?.id || null,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mindmap-export.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [navigationPath, selectedNode]);

  // Handle edit
  const handleEdit = useCallback((node) => {
    setNodeToEdit(node);
    setIsEditing(true);
  }, []);

  const handleSaveEdit = useCallback((nodeId, formData) => {
    // Update the original data (source of truth)
    setOriginalData((prevData) =>
      prevData.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              label: formData.label,
              description: formData.description,
              summary: formData.summary,
              metadata: formData.metadata,
            }
          : node
      )
    );
    
    // Update the ReactFlow nodes immediately for instant feedback
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                label: formData.label,
                description: formData.description,
                summary: formData.summary,
                metadata: formData.metadata,
              },
            }
          : node
      )
    );
    
    // Update the selectedNode if it's the one being edited
    setSelectedNode((prevSelected) => {
      if (prevSelected && prevSelected.id === nodeId) {
        return {
          ...prevSelected,
          data: {
            ...prevSelected.data,
            label: formData.label,
            description: formData.description,
            summary: formData.summary,
            metadata: formData.metadata,
          },
        };
      }
      return prevSelected;
    });
    
    setIsEditing(false);
    setNodeToEdit(null);
  }, [setNodes]);

  // Update node styles
  const nodesWithStyles = nodes.map((node) => {
    const isSelected = selectedNode?.id === node.id;
    const currentLevelId = getCurrentLevelNodeId();
    const isCurrentLevel = node.id === currentLevelId;
    
    return {
      ...node,
      selected: isSelected,
      style: {
        ...node.style,
      },
    };
  });

  // Get breadcrumb path
  const getBreadcrumbPath = useCallback(() => {
    const path = ['Root'];
    navigationPath.forEach((nodeId) => {
      const node = originalData.find((n) => n.id === nodeId);
      if (node) path.push(node.label);
    });
    return path;
  }, [navigationPath, originalData]);

  return (
    <div className="app-container">
      <div className="toolbar">
        <div className="toolbar-left">
          <button className="toolbar-btn expand-all" onClick={expandAll} title="Expand All">
            <span className="icon">📁</span>
            <span>Expand All</span>
          </button>
          <button className="toolbar-btn collapse-all" onClick={collapseAll} title="Collapse All">
            <span className="icon">📁</span>
            <span>Collapse All</span>
          </button>
          <button className="toolbar-btn drill-down" onClick={drillDown} title="Drill Down">
            <span className="icon">↓</span>
            <span>Drill Down</span>
          </button>
          <button className="toolbar-btn drill-up" onClick={drillUp} title="Drill Up" disabled={navigationPath.length === 0}>
            <span className="icon">↑</span>
            <span>Drill Up</span>
          </button>
          <button className="toolbar-btn fit-view" onClick={fitToView} title="Fit View">
            <span className="icon">🎯</span>
            <span>Fit View</span>
          </button>
          <button className="toolbar-btn add-node" onClick={addNode} title="Add Node">
            <span className="icon">+</span>
            <span>Add Node</span>
          </button>
          <button className="toolbar-btn full-doc" onClick={showFullDocumentation} title="Full Documentation">
            <span className="icon">📄</span>
            <span>Full Documentation</span>
          </button>
        </div>
        <div className="toolbar-right">
          <button className="toolbar-btn download" onClick={downloadData} title="Download">
            <span className="icon">💾</span>
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="mindmap-container">
        <ReactFlow
          nodes={nodesWithStyles}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onNodeMouseEnter={onNodeMouseEnter}
          onNodeMouseMove={onNodeMouseMove}
          onNodeMouseLeave={onNodeMouseLeave}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          attributionPosition="bottom-left"
          onInit={(instance) => {
            reactFlowInstance.current = instance;
          }}
        >
          <Background />
          <Controls />
          <MiniMap
            nodeColor="#e2e8f0"
            maskColor="rgba(0, 0, 0, 0.1)"
          />
        </ReactFlow>

        {hoveredNode && hoverPosition && (
          <HoverTooltip node={hoveredNode} position={hoverPosition} />
        )}
      </div>

      <SidePanel
        selectedNode={selectedNode}
        onClose={() => setSelectedNode(null)}
        onEdit={handleEdit}
        breadcrumbPath={getBreadcrumbPath()}
      />

      {isEditing && nodeToEdit && (
        <EditNodeModal
          node={nodeToEdit}
          onSave={handleSaveEdit}
          onClose={() => {
            setIsEditing(false);
            setNodeToEdit(null);
          }}
        />
      )}
    </div>
  );
}

export default App;

