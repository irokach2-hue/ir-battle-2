# IR-Battle Architecture

## Overview
IR-Battle is a tactical strategy game inspired by Tower War, built with Unity. The game features tower capture mechanics, unit deployment, and AI opponents.

## Project Structure

```
Assets/
├── Scripts/
│   ├── Core/              # Core game systems
│   │   ├── GameManager.cs       # Main game controller
│   │   ├── GameEnums.cs         # Game-wide enumerations
│   │   └── PlayerController.cs  # Human player logic
│   ├── Towers/            # Tower-related scripts
│   │   ├── Tower.cs             # Main tower behavior
│   │   ├── TowerData.cs         # Tower configuration data
│   │   └── TowerConnection.cs   # Visual connections between towers
│   ├── Units/             # Unit systems
│   │   ├── Unit.cs              # Unit movement and behavior
│   │   ├── UnitData.cs          # Unit configuration data
│   │   └── UnitFactory.cs       # Unit creation system
│   ├── AI/                # AI systems
│   │   ├── AIController.cs      # AI decision making
│   │   └── AIBehaviorTree.cs    # Behavior tree implementation
│   ├── Economy/           # Resource management
│   │   ├── ResourceManager.cs   # Resource generation and tracking
│   │   └── UpgradeSystem.cs     # Tower upgrade logic
│   ├── UI/                # User interface
│   │   ├── GameUI.cs            # Main UI controller
│   │   ├── TowerWorldUI.cs      # 3D tower UI
│   │   └── MinimapController.cs # Minimap display
│   ├── Input/             # Input handling
│   │   ├── InputManager.cs      # Input processing
│   │   └── CameraController.cs  # Camera movement
│   └── Utilities/         # Helper classes
│       ├── ObjectPool.cs        # Object pooling system
│       ├── AudioManager.cs      # Audio management
│       ├── Extensions.cs        # Extension methods
│       └── Singleton.cs         # Singleton pattern
├── Prefabs/               # Game prefabs
├── Scenes/                # Unity scenes
├── Materials/             # Materials and shaders
├── Textures/              # Texture assets
└── Audio/                 # Sound and music
```

## Core Systems

### 1. Game Manager
- Controls overall game flow and state
- Manages transitions between game states (Menu, Playing, Paused, Victory, Defeat)
- Tracks all towers in the scene
- Provides centralized access to game objects

### 2. Tower System
- **Tower**: Main tower behavior including:
  - Unit generation over time
  - Unit storage with max capacity
  - Team ownership
  - Unit deployment to other towers
  - Capture mechanics
- **TowerData**: ScriptableObject for tower configuration
- **TowerConnection**: Visual feedback for tower connections

### 3. Unit System
- **Unit**: Individual unit behavior including:
  - Movement towards target towers
  - Team affiliation
  - Unit-to-unit combat
  - Tower arrival logic
- **UnitFactory**: Creates units of different types
- **UnitData**: Configuration for different unit types

### 4. AI System
- **AIController**: Main AI brain with multiple strategies:
  - Aggressive: Attack weak enemy towers
  - Defensive: Consolidate forces
  - Balanced: Mix of expansion and aggression
- **AIBehaviorTree**: Flexible behavior tree implementation
- Difficulty levels affect decision-making speed

### 5. Economy System
- **ResourceManager**: Handles resource generation and spending
- Resources generated periodically based on owned towers
- **UpgradeSystem**: Manages tower upgrades and costs

### 6. UI System
- **GameUI**: Main UI panels and HUD
- **TowerWorldUI**: Floating UI above towers
- **MinimapController**: Strategic overview

### 7. Input System
- **InputManager**: Centralized input handling
- **CameraController**: Camera movement, rotation, and zoom
- Support for keyboard and mouse input

## Game Flow

1. **Initialization**
   - GameManager initializes
   - Towers are discovered and cataloged
   - Players (human and AI) are initialized with starting resources

2. **Game Loop**
   - Towers generate units over time
   - Players select towers and deploy units
   - AI makes strategic decisions periodically
   - Units move towards targets
   - Combat occurs when units reach towers
   - Resources are generated based on tower ownership

3. **Win Conditions**
   - Victory: Capture all enemy towers
   - Defeat: Lose all your towers

## Key Design Patterns

- **Singleton**: Used for global managers (GameManager, ResourceManager)
- **Factory**: UnitFactory for creating different unit types
- **Observer**: Event-driven architecture for UI updates
- **Strategy**: AI strategies for different playstyles
- **Object Pooling**: Performance optimization for frequently spawned objects

## Data Flow

```
Player Input → InputManager → PlayerController → Tower → Unit
                                                     ↓
                                              Target Tower
                                                     ↓
                                            Combat Resolution
                                                     ↓
                                         Tower Ownership Change
                                                     ↓
                                          UI Update via Events
```

## Extension Points

The architecture is designed to be extensible:

1. **New Unit Types**: Create new UnitData assets and add to UnitFactory
2. **New Tower Types**: Extend TowerData with new properties
3. **New AI Behaviors**: Add new strategies to AIController
4. **New Game Modes**: Extend GameState enum and add logic to GameManager
5. **Power-ups**: Add new scripts that interact with towers or units

## Performance Considerations

- Object pooling for frequently spawned units
- Event-driven updates instead of polling
- Efficient tower-to-tower pathfinding
- LOD system for distant units (future enhancement)

## Dependencies

- Unity 2021.3 or higher (recommended)
- TextMeshPro for UI text
- Standard Unity packages
