# Getting Started with IR-Battle

## Setup Instructions

### Prerequisites
- Unity 2021.3 LTS or higher
- Basic understanding of Unity Editor
- Git (for version control)

### Initial Setup

1. **Open the Project**
   ```bash
   # Clone the repository
   git clone <repository-url>
   cd ir-battle

   # Open in Unity Hub
   # Add project and open with Unity 2021.3 or higher
   ```

2. **Import Required Packages**
   - Open Unity Package Manager (Window > Package Manager)
   - Ensure TextMeshPro is installed
   - Import any additional required packages

3. **Project Settings**
   - File > Build Settings
   - Select your target platform
   - Configure player settings as needed

## Creating Your First Scene

### Basic Scene Setup

1. **Create Main Scene**
   - Create new scene: `Assets/Scenes/MainGame.unity`
   - Add the scene to Build Settings

2. **Add Core Managers**
   ```
   Create Empty GameObject: "GameManager"
   - Add Component: GameManager
   - Add Component: PlayerController
   - Add Component: AIController
   ```

3. **Create Camera**
   ```
   Main Camera (should exist by default)
   - Add Component: CameraController
   - Add Component: InputManager
   - Position: (0, 20, -15)
   - Rotation: (45, 0, 0)
   ```

4. **Add Resource Manager**
   ```
   Create Empty GameObject: "ResourceManager"
   - Add Component: ResourceManager
   - Add Component: UpgradeSystem
   ```

5. **Create UI Canvas**
   ```
   Create UI > Canvas
   - Add Component: GameUI
   - Create child objects for UI panels
   ```

### Creating Towers

1. **Create Tower Prefab**
   ```
   Create 3D Object > Cylinder (for basic tower)
   Scale: (2, 3, 2)
   Add Component: Tower
   Add Component: TowerWorldUI
   ```

2. **Configure TowerData**
   ```
   Assets > Create > IR-Battle > Tower Data
   Name: "BasicTowerData"
   Configure properties:
   - Starting Units: 5
   - Max Units: 50
   - Generation Interval: 2 seconds
   ```

3. **Assign Data to Tower**
   - Drag TowerData to Tower component
   - Set starting team (Player, Enemy, or Neutral)
   - Set materials for different teams

4. **Place Towers in Scene**
   - Duplicate tower prefab
   - Place towers strategically around the map
   - Mix of Player, Enemy, and Neutral towers

### Creating Units

1. **Create Unit Prefab**
   ```
   Create 3D Object > Sphere (for basic unit)
   Scale: (0.5, 0.5, 0.5)
   Add Component: Rigidbody
   Add Component: Unit
   Add Component: Sphere Collider
   ```

2. **Configure UnitData**
   ```
   Assets > Create > IR-Battle > Unit Data
   Name: "BasicUnitData"
   Configure properties:
   - Unit Type: Basic
   - Move Speed: 5
   - Health: 1
   ```

3. **Save as Prefab**
   - Drag to `Assets/Prefabs/Units/BasicUnit.prefab`
   - Delete from scene

### Setting Up UI

1. **Resource Display**
   ```
   Canvas > Text (TMP)
   Name: "ResourceText"
   Position: Top-left
   Text: "Resources: 0"
   ```

2. **Tower Info Panel**
   ```
   Canvas > Panel
   Name: "TowerInfoPanel"
   Add child text elements:
   - Tower Name
   - Unit Count
   - Team
   - Upgrade Button
   ```

3. **Connect UI to GameUI Script**
   - Select Canvas object
   - Drag UI elements to GameUI component fields

## Testing Your Scene

1. **Play Mode Test**
   - Press Play in Unity Editor
   - Click on player towers to select them
   - Right-click on other towers to deploy units
   - Watch units move and capture towers

2. **AI Testing**
   - Give AI some starting towers
   - Watch AI make decisions
   - Adjust AI difficulty in AIController component

## Common Issues and Solutions

### Units Not Moving
- Check that Unit has Rigidbody component
- Verify target tower is set correctly
- Ensure GameManager is in Playing state

### Towers Not Generating Units
- Verify TowerData is assigned
- Check that tower has a team (not Neutral, unless intended)
- Ensure GameManager CurrentState is Playing

### UI Not Updating
- Check that GameUI references are set
- Verify events are being subscribed to
- Look for errors in Console

### AI Not Working
- Ensure AIController is attached to GameManager
- Check that AI has towers assigned
- Verify decision interval is not too long

## Next Steps

1. **Customize Gameplay**
   - Adjust tower generation rates
   - Create new unit types
   - Add special abilities

2. **Improve Visuals**
   - Add better 3D models
   - Create materials and textures
   - Add particle effects

3. **Add Audio**
   - Import sound effects
   - Configure AudioManager
   - Add music tracks

4. **Polish UI**
   - Design better UI layouts
   - Add animations
   - Improve feedback

## Resources

- [Unity Documentation](https://docs.unity3d.com/)
- [TextMeshPro Documentation](https://docs.unity3d.com/Packages/com.unity.textmeshpro@latest)
- See `ARCHITECTURE.md` for detailed system documentation
- See `API_REFERENCE.md` for code documentation

## Getting Help

- Check the Console for error messages
- Review component settings in Inspector
- Consult ARCHITECTURE.md for system overview
- Open an issue on GitHub for bugs
