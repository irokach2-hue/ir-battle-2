# IR-Battle API Reference

## Core Classes

### GameManager

Main game controller and singleton.

**Location**: `Assets/Scripts/Core/GameManager.cs`

#### Properties
- `static GameManager Instance` - Singleton instance
- `GameState CurrentState` - Current game state
- `Transform TowerParent` - Parent transform for towers
- `Transform UnitParent` - Parent transform for units

#### Methods
- `void ChangeGameState(GameState newState)` - Changes the game state
- `List<Tower> GetAllTowers()` - Returns all towers in scene
- `List<Tower> GetTowersByTeam(TeamType team)` - Returns towers owned by specific team
- `void PauseGame()` - Pauses the game
- `void ResumeGame()` - Resumes the game
- `void RestartGame()` - Restarts the current scene

#### Events
- `event GameStateChanged OnGameStateChanged` - Fired when game state changes

---

### Tower

Represents a capturable tower in the game.

**Location**: `Assets/Scripts/Towers/Tower.cs`

#### Properties
- `TeamType CurrentTeam` - Current team that owns the tower
- `int CurrentUnitCount` - Number of units in the tower
- `TowerTier CurrentTier` - Current upgrade tier
- `TowerData Data` - Configuration data for this tower

#### Methods
- `void DeployUnits(Tower targetTower, int count)` - Deploys units to target tower
- `void OnUnitArrived(Unit unit)` - Called when a unit reaches this tower
- `bool CanUpgrade()` - Returns true if tower can be upgraded
- `void Upgrade()` - Upgrades the tower to next tier

#### Events
- `event UnitCountChanged OnUnitCountChanged` - Fired when unit count changes
- `event TeamChanged OnTeamChanged` - Fired when tower is captured

---

### Unit

Represents a moving unit.

**Location**: `Assets/Scripts/Units/Unit.cs`

#### Properties
- `TeamType Team` - Team this unit belongs to
- `UnitType UnitType` - Type of unit
- `UnitState CurrentState` - Current state of unit

#### Methods
- `void Initialize(TeamType unitTeam, Tower target, UnitType type)` - Initializes the unit

---

### PlayerController

Controls human player actions.

**Location**: `Assets/Scripts/Core/PlayerController.cs`

#### Properties
- `int CurrentResources` - Player's current resources
- `TeamType Team` - Player's team
- `Tower SelectedTower` - Currently selected tower

#### Methods
- `void Initialize(TeamType playerTeam, int startingResources)` - Initializes the player
- `void SelectTower(Tower tower)` - Selects a tower
- `void DeselectTower()` - Deselects current tower
- `void TryDeployUnits(Tower fromTower, Tower toTower, int unitCount)` - Attempts to deploy units
- `bool TrySpendResources(int amount)` - Attempts to spend resources
- `void AddResources(int amount)` - Adds resources to player

#### Events
- `event ResourcesChanged OnResourcesChanged` - Fired when resources change
- `event TowerSelected OnTowerSelected` - Fired when tower selection changes

---

### AIController

Controls AI opponent.

**Location**: `Assets/Scripts/AI/AIController.cs`

#### Properties
- `TeamType Team` - AI team
- `AIStrategy CurrentStrategy` - Current AI strategy

#### Methods
- `void Initialize(TeamType aiTeam, int startingResources)` - Initializes the AI

---

### ResourceManager

Manages resources for all teams.

**Location**: `Assets/Scripts/Economy/ResourceManager.cs`

#### Properties
- `static ResourceManager Instance` - Singleton instance

#### Methods
- `void AddResources(TeamType team, int amount)` - Adds resources to team
- `bool TrySpendResources(TeamType team, int amount)` - Attempts to spend resources
- `int GetResources(TeamType team)` - Gets current resources for team
- `void SetResources(TeamType team, int amount)` - Sets resources for team

#### Events
- `event ResourcesChanged OnResourcesChanged` - Fired when team resources change

---

## Enumerations

### GameState
```csharp
public enum GameState
{
    Menu,      // Main menu
    Playing,   // Active gameplay
    Paused,    // Game paused
    Victory,   // Player won
    Defeat     // Player lost
}
```

### TeamType
```csharp
public enum TeamType
{
    Neutral,   // Unowned
    Player,    // Human player
    Enemy      // AI opponent
}
```


### UnitType
```csharp
public enum UnitType
{
    Basic,     // Standard unit
    Fast,      // High speed, low health
    Tank,      // High health, low speed
    Ranged,    // Attacks from distance
    Special    // Unique abilities
}
```

### TowerTier
```csharp
public enum TowerTier
{
    Tier1,     // Basic tower
    Tier2,     // Upgraded once
    Tier3      // Fully upgraded
}
```

### UnitState
```csharp
public enum UnitState
{
    Idle,          // Not doing anything
    MovingToTower, // Moving to target
    Attacking,     // In combat
    Dead           // Destroyed
}
```

### AIStrategy
```csharp
public enum AIStrategy
{
    Aggressive,  // Attack enemy towers
    Defensive,   // Consolidate forces
    Balanced     // Mix of both
}
```

### AIDifficulty
```csharp
public enum AIDifficulty
{
    Easy,      // Slower decisions
    Medium,    // Normal speed
    Hard       // Fast decisions
}
```

---

## ScriptableObject Data

### TowerData

**Location**: `Assets/Scripts/Towers/TowerData.cs`

Configuration for tower behavior.

#### Fields
- `string towerName` - Display name
- `int startingUnits` - Initial unit count
- `int maxUnits` - Maximum unit capacity
- `float generationInterval` - Time between unit generation
- `UnitType unitType` - Type of units generated
- `int tier2UpgradeCost` - Cost to upgrade to tier 2
- `int tier3UpgradeCost` - Cost to upgrade to tier 3

#### Methods
- `float GetGenerationInterval(TowerTier tier)` - Returns generation interval for tier
- `int GetUpgradeCost(TowerTier currentTier)` - Returns upgrade cost

### UnitData

**Location**: `Assets/Scripts/Units/UnitData.cs`

Configuration for unit behavior.

#### Fields
- `string unitName` - Display name
- `UnitType unitType` - Type of unit
- `float moveSpeed` - Movement speed
- `int health` - Hit points
- `int attackPower` - Damage dealt
- `GameObject prefab` - Visual prefab
- `int spawnCost` - Resource cost to spawn

---

## Utility Classes

### ObjectPool

**Location**: `Assets/Scripts/Utilities/ObjectPool.cs`

Object pooling for performance.

#### Methods
- `GameObject SpawnFromPool(string tag, Vector3 position, Quaternion rotation)` - Spawns pooled object
- `void ReturnToPool(string tag, GameObject obj)` - Returns object to pool

### AudioManager

**Location**: `Assets/Scripts/Utilities/AudioManager.cs`

Manages all game audio.

#### Methods
- `void PlaySound(string soundName)` - Plays sound effect
- `void StopSound(string soundName)` - Stops sound
- `void PlayMusic(string musicName)` - Plays music track
- `void SetMasterVolume(float volume)` - Sets master volume (0-1)
- `void SetMusicVolume(float volume)` - Sets music volume (0-1)
- `void SetSFXVolume(float volume)` - Sets SFX volume (0-1)

### Extensions

**Location**: `Assets/Scripts/Utilities/Extensions.cs`

Useful extension methods.

#### Vector3 Extensions
- `Vector3 WithX(float x)` - Returns vector with new X value
- `Vector3 WithY(float y)` - Returns vector with new Y value
- `Vector3 WithZ(float z)` - Returns vector with new Z value
- `Vector3 Flat()` - Returns vector with Y=0

#### Transform Extensions
- `void Reset()` - Resets transform to default
- `void SetPositionX/Y/Z(float value)` - Sets position component

#### List Extensions
- `T GetRandomElement<T>()` - Returns random element
- `void Shuffle<T>()` - Shuffles list

#### Color Extensions
- `Color WithAlpha(float alpha)` - Returns color with new alpha

---

## UI Classes

### GameUI

**Location**: `Assets/Scripts/UI/GameUI.cs`

Main UI controller.

#### Methods
- `void OnResumeButtonClicked()` - Resumes game
- `void OnRestartButtonClicked()` - Restarts game
- `void OnQuitButtonClicked()` - Quits application

### InputManager

**Location**: `Assets/Scripts/Input/InputManager.cs`

Handles player input.

#### Properties
- `static InputManager Instance` - Singleton instance
- `Vector3 MouseWorldPosition` - Mouse position in world space

#### Events
- `event MouseClickEvent OnMouseClick` - Fired on mouse click
- `event KeyPressEvent OnKeyPress` - Fired on key press

---

## Usage Examples

### Creating a Tower Programmatically
```csharp
GameObject towerObj = new GameObject("Tower");
Tower tower = towerObj.AddComponent<Tower>();
// Configure tower data
TowerData data = ScriptableObject.CreateInstance<TowerData>();
data.startingUnits = 10;
data.maxUnits = 50;
// Assign to tower
```

### Deploying Units
```csharp
Tower fromTower = GetComponent<Tower>();
Tower toTower = targetTowerObject.GetComponent<Tower>();
fromTower.DeployUnits(toTower, 10);
```

### Subscribing to Events
```csharp
void Start()
{
    tower.OnUnitCountChanged += HandleUnitCountChanged;
}

void HandleUnitCountChanged(int newCount)
{
    Debug.Log($"Units: {newCount}");
}
```

### Playing Audio
```csharp
AudioManager.Instance.PlaySound("UnitDeploy");
AudioManager.Instance.PlayMusic("BattleTheme");
```
