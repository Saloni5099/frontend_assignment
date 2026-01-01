/**
 * Utility functions for processing mindmap data
 */

/**
 * Converts flat node structure to ReactFlow format
 * @param {Array} nodes - Array of node objects from JSON
 * @param {string} currentLevelId - ID of the current level node (optional)
 * @returns {Object} - Object with nodes and edges arrays for ReactFlow
 */
export const processMindmapData = (nodes, currentLevelId = null) => {
  const processedNodes = [];
  const processedEdges = [];
  const nodeMap = new Map();
  
  // First pass: create all nodes
  nodes.forEach((node) => {
    const reactFlowNode = {
      id: node.id,
      type: 'mindmapNode',
      data: {
        label: node.label,
        description: node.description,
        summary: node.summary,
        metadata: node.metadata || {},
        isCurrentLevel: node.id === currentLevelId,
      },
      position: { x: 0, y: 0 }, // Will be calculated by layout
    };
    
    processedNodes.push(reactFlowNode);
    nodeMap.set(node.id, { ...node, reactFlowNode });
  });
  
  // Second pass: create edges and calculate positions
  const rootNodes = nodes.filter((node) => !node.parentId);
  const layoutedNodes = layoutNodes(rootNodes, nodeMap, processedNodes);
  
  // Create edges
  nodes.forEach((node) => {
    if (node.parentId) {
      processedEdges.push({
        id: `e${node.parentId}-${node.id}`,
        source: node.parentId,
        target: node.id,
        type: 'smoothstep',
        animated: false,
        style: { 
          stroke: 'rgba(255, 255, 255, 0.4)', 
          strokeWidth: 2 
        },
      });
    }
  });
  
  return {
    nodes: layoutedNodes,
    edges: processedEdges,
  };
};

/**
 * Calculate hierarchical layout positions for nodes
 * @param {Array} rootNodes - Root level nodes
 * @param {Map} nodeMap - Map of all nodes
 * @param {Array} allNodes - All processed nodes
 * @returns {Array} - Nodes with calculated positions
 */
const layoutNodes = (rootNodes, nodeMap, allNodes) => {
  const HORIZONTAL_SPACING = 350;
  const VERTICAL_SPACING = 180;
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const START_X = viewportWidth / 2 - 100;
  const START_Y = viewportHeight / 2 - 100;
  
  const positionedNodes = [];
  const visited = new Set();
  
  const layoutNode = (nodeId, x, y, level = 0) => {
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    
    const nodeData = nodeMap.get(nodeId);
    if (!nodeData) return;
    
    // Update position
    nodeData.reactFlowNode.position = { x, y };
    positionedNodes.push(nodeData.reactFlowNode);
    
    // Get children
    const children = Array.from(nodeMap.values()).filter(
      (n) => n.parentId === nodeId
    );
    
    if (children.length === 0) return;
    
    // Layout children in a circular or vertical pattern
    const totalHeight = (children.length - 1) * VERTICAL_SPACING;
    const startY = y - totalHeight / 2;
    
    children.forEach((child, index) => {
      const childY = startY + index * VERTICAL_SPACING;
      const childX = x + HORIZONTAL_SPACING;
      layoutNode(child.id, childX, childY, level + 1);
    });
  };
  
  // Layout root nodes (usually just one for drill-down view)
  rootNodes.forEach((rootNode, index) => {
    layoutNode(rootNode.id, START_X, START_Y + index * VERTICAL_SPACING * 2, 0);
  });
  
  return positionedNodes;
};

/**
 * Find all descendant node IDs
 * @param {string} nodeId - Parent node ID
 * @param {Array} allNodes - All nodes from data
 * @returns {Array} - Array of descendant node IDs
 */
export const getDescendantIds = (nodeId, allNodes) => {
  const descendants = [];
  const children = allNodes.filter((node) => node.parentId === nodeId);
  
  children.forEach((child) => {
    descendants.push(child.id);
    descendants.push(...getDescendantIds(child.id, allNodes));
  });
  
  return descendants;
};

/**
 * Find all ancestor node IDs
 * @param {string} nodeId - Child node ID
 * @param {Array} allNodes - All nodes from data
 * @returns {Array} - Array of ancestor node IDs
 */
export const getAncestorIds = (nodeId, allNodes) => {
  const ancestors = [];
  const node = allNodes.find((n) => n.id === nodeId);
  
  if (node && node.parentId) {
    ancestors.push(node.parentId);
    ancestors.push(...getAncestorIds(node.parentId, allNodes));
  }
  
  return ancestors;
};

