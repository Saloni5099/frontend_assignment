## Setup Instructions

1. Install Node.js (v18+ recommended)
2. Unzip the project
3. Run:
   npm install
   npm start

# Interactive Mindmap UI

A fully interactive, data-driven mindmap visualization built with React.js. This application allows users to explore hierarchical data structures through an intuitive visual interface with rich interaction capabilities.

## 🎯 Features

### Core Functionality
- **Data-Driven Visualization**: Entire mindmap is generated from a JSON data file
- **Hierarchical Layout**: Automatic positioning of nodes in a tree structure
- **Interactive Exploration**: Click, hover, and edit nodes seamlessly

### Interactive Features
- **Hover Interactions**: Quick summary and metadata appear on hover
- **Click Interactions**: 
  - Select nodes to view detailed information
  - Highlight related nodes and edges
  - Double-click to collapse/expand branches
- **Edit Functionality**: Update node information directly in the UI
- **View Controls**: Fit to View and Reset View buttons for navigation
- **Side Panel**: Detailed information display for selected nodes

## 🛠️ Technologies Used

### Core Framework
- **React.js 18.2.0**: Modern React with hooks for component state management
- **React DOM**: Rendering engine for React components

### Visualization Library
- **ReactFlow 11.10.1**: A powerful library for building node-based graphs and diagrams
  - **Why ReactFlow?**: 
    - Built specifically for React
    - Excellent performance with large graphs
    - Built-in features: zoom, pan, minimap, controls
    - Highly customizable nodes and edges
    - Smooth animations and interactions
    - Active community and good documentation

### Build Tools
- **React Scripts 5.0.1**: Create React App tooling for development and production builds

## 📦 Project Structure

```
Frontend_development_project/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/
│   │   ├── MindmapNode.js   # Custom node component
│   │   ├── SidePanel.js     # Detailed info panel
│   │   ├── EditNodeModal.js # Edit node dialog
│   │   └── HoverTooltip.js  # Hover tooltip component
│   ├── data/
│   │   └── mindmapData.json # Mindmap data source
│   ├── utils/
│   │   └── mindmapUtils.js  # Data processing utilities
│   ├── App.js               # Main application component
│   ├── App.css              # Application styles
│   ├── index.js             # Application entry point
│   └── index.css            # Global styles
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## 🏗️ Architecture

### Component Hierarchy

```
App (Root Component)
├── Toolbar
│   ├── Title
│   └── Action Buttons (Fit to View, Reset View)
├── ReactFlow (Mindmap Visualization)
│   ├── Background
│   ├── Controls
│   ├── MiniMap
│   └── Custom Nodes (MindmapNode)
├── HoverTooltip (Conditional)
├── SidePanel
│   ├── Header
│   └── Content (Node Details)
└── EditNodeModal (Conditional)
```

### State Management

The application uses React's built-in state management with hooks:

- **useState**: For component-level state (selected node, hover state, edit mode)
- **useNodesState / useEdgesState**: ReactFlow hooks for managing graph nodes and edges
- **useRef**: For accessing ReactFlow instance methods (fitView, setViewport)
- **useCallback**: For memoizing event handlers to prevent unnecessary re-renders

### Data Flow

```
JSON File (mindmapData.json)
    ↓
processMindmapData() [Utility Function]
    ↓
ReactFlow Nodes & Edges
    ↓
User Interactions (Click, Hover, Edit)
    ↓
State Updates
    ↓
UI Re-render
```

## 📊 Data Flow Architecture

### 1. Data Loading
- **Source**: `src/data/mindmapData.json`
- **Format**: JSON array of node objects
- **Structure**:
  ```json
  {
    "id": "unique-id",
    "label": "Node Title",
    "description": "Detailed description",
    "summary": "Quick summary",
    "metadata": {
      "category": "Category",
      "priority": "High/Medium/Low",
      "notes": "Additional notes"
    },
    "parentId": "parent-node-id" // Optional, for hierarchy
  }
  ```

### 2. Data Processing
The `processMindmapData()` function in `src/utils/mindmapUtils.js`:

1. **Creates ReactFlow Nodes**:
   - Converts JSON nodes to ReactFlow node format
   - Adds custom node type (`mindmapNode`)
   - Includes all data (label, description, summary, metadata)

2. **Calculates Layout**:
   - Identifies root nodes (nodes without `parentId`)
   - Recursively positions child nodes
   - Uses hierarchical spacing (horizontal: 300px, vertical: 150px)

3. **Creates Edges**:
   - Generates edges between parent and child nodes
   - Applies styling (smoothstep type, colors)

### 3. Rendering
- ReactFlow renders nodes and edges
- Custom `MindmapNode` component handles node appearance
- Nodes are positioned based on calculated layout

### 4. User Interactions

#### Hover Flow:
```
Mouse Enter Node
    ↓
onNodeMouseEnter() → Updates hoveredNode state
    ↓
HoverTooltip Component Renders
    ↓
Displays: Label, Summary, Category
```

#### Click Flow:
```
Click Node
    ↓
onNodeClick() → Updates selectedNode state
    ↓
Calculates Related Nodes (descendants + ancestors)
    ↓
Updates highlightedNodes & highlightedEdges
    ↓
SidePanel Renders with Node Details
    ↓
Nodes/Edges Update Styles (highlighting)
```

#### Edit Flow:
```
Click "Edit Node" Button
    ↓
Opens EditNodeModal
    ↓
User Modifies Form Data
    ↓
onSave() → Updates originalData state
    ↓
Re-processes Mindmap Data
    ↓
UI Updates with New Data
```

### 5. Data-Driven Updates

**Key Feature**: The entire visualization is regenerated when `originalData` changes:

```javascript
useEffect(() => {
  const { nodes, edges } = processMindmapData(originalData);
  setNodes(nodes);
  setEdges(edges);
}, [originalData]);
```

This means:
- ✅ Adding a node to JSON → New node appears
- ✅ Updating text in JSON → UI reflects changes
- ✅ Changing hierarchy → Structure updates automatically
- ✅ No UI code changes needed for data updates

## 🎨 Key Design Decisions

### 1. ReactFlow Selection
- **Performance**: Handles large graphs efficiently
- **Features**: Built-in zoom, pan, minimap, controls
- **Customization**: Easy to create custom node types
- **Maintenance**: Well-maintained library with active development

### 2. Hierarchical Layout Algorithm
- **Custom Implementation**: Built layout algorithm for precise control
- **Spacing**: Configurable horizontal/vertical spacing
- **Scalability**: Recursive algorithm handles any depth

### 3. State Management Approach
- **Local State**: Used React hooks instead of Redux/Context
  - Simpler for this use case
  - No unnecessary complexity
  - Better performance for component-scoped state

### 4. Edit Functionality
- **In-Memory Updates**: Edits update state immediately
- **Data Source**: Updates the original data structure
- **Re-rendering**: Triggers automatic re-processing and re-render

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm start
   ```

3. **Open Browser**:
   Navigate to `http://localhost:3000`

### Modifying the Mindmap Data

To update the mindmap, simply edit `src/data/mindmapData.json`:

1. **Add a New Node**:
   ```json
   {
     "id": "13",
     "label": "New Node",
     "description": "Node description",
     "summary": "Quick summary",
     "metadata": { "category": "New Category" },
     "parentId": "2"  // Optional: links to parent
   }
   ```

### Interactive Controls

- **Click Node**: Select and view details in side panel
- **Double-Click Node**: Collapse/expand children
- **Hover Node**: See quick summary tooltip
- **Click "Edit Node"**: Open edit modal
- **Fit to View**: Zoom to show all nodes
- **Reset View**: Return to default zoom/position
- **Click Background**: Deselect nodes



✅ **Technical Requirements**
- React.js framework
- Frontend only (no backend)



**Note**: This implementation demonstrates a production-ready approach to building interactive data visualizations with React, focusing on maintainability, scalability, and user experience.

