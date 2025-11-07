using UnityEngine;
using IRBattle.Core;

namespace IRBattle
{
    /// <summary>
    /// ScriptableObject that defines tower properties
    /// </summary>
    [CreateAssetMenu(fileName = "New Tower Data", menuName = "IR-Battle/Tower Data")]
    public class TowerData : ScriptableObject
    {
        [Header("Basic Properties")]
        public string towerName = "Tower";
        public int startingUnits = 5;
        public int maxUnits = 50;

        [Header("Generation")]
        [Tooltip("Time in seconds between unit generation")]
        public float generationInterval = 2f;

        [Header("Unit Properties")]
        public UnitType unitType = UnitType.Basic;

        [Header("Upgrade Costs")]
        public int tier2UpgradeCost = 100;
        public int tier3UpgradeCost = 250;

        [Header("Tier Bonuses")]
        [Tooltip("Multiplier for generation speed at tier 2")]
        public float tier2GenerationMultiplier = 1.5f;
        [Tooltip("Multiplier for generation speed at tier 3")]
        public float tier3GenerationMultiplier = 2f;

        public float GetGenerationInterval(TowerTier tier)
        {
            switch (tier)
            {
                case TowerTier.Tier2:
                    return generationInterval / tier2GenerationMultiplier;
                case TowerTier.Tier3:
                    return generationInterval / tier3GenerationMultiplier;
                default:
                    return generationInterval;
            }
        }

        public int GetUpgradeCost(TowerTier currentTier)
        {
            switch (currentTier)
            {
                case TowerTier.Tier1:
                    return tier2UpgradeCost;
                case TowerTier.Tier2:
                    return tier3UpgradeCost;
                default:
                    return 0;
            }
        }
    }
}
