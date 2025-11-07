namespace IRBattle.Core
{
    /// <summary>
    /// Possible game states
    /// </summary>
    public enum GameState
    {
        Menu,
        Playing,
        Paused,
        Victory,
        Defeat
    }

    /// <summary>
    /// Team types in the game
    /// </summary>
    public enum TeamType
    {
        Neutral,
        Player,
        Enemy
    }

    /// <summary>
    /// Types of units
    /// </summary>
    public enum UnitType
    {
        Basic,
        Fast,
        Tank,
        Ranged,
        Special
    }

    /// <summary>
    /// Tower upgrade tiers
    /// </summary>
    public enum TowerTier
    {
        Tier1,
        Tier2,
        Tier3
    }

    /// <summary>
    /// Types of resources
    /// </summary>
    public enum ResourceType
    {
        Gold,
        Mana
    }

    /// <summary>
    /// Unit movement states
    /// </summary>
    public enum UnitState
    {
        Idle,
        MovingToTower,
        Attacking,
        Dead
    }
}
