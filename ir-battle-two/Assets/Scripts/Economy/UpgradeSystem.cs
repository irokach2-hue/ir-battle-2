using UnityEngine;
using IRBattle.Core;

namespace IRBattle.Economy
{
    /// <summary>
    /// Handles tower upgrades and their costs
    /// </summary>
    public class UpgradeSystem : MonoBehaviour
    {
        [Header("Upgrade Costs")]
        [SerializeField] private int tier2Cost = 100;
        [SerializeField] private int tier3Cost = 250;

        [Header("Special Upgrades")]
        [SerializeField] private int increasedProductionCost = 50;
        [SerializeField] private int increasedCapacityCost = 75;

        public bool TryUpgradeTower(Tower tower, TeamType team)
        {
            if (tower == null || tower.CurrentTeam != team)
                return false;

            if (!tower.CanUpgrade())
            {
                Debug.Log("Tower is already max tier!");
                return false;
            }

            int cost = GetUpgradeCost(tower.CurrentTier);

            if (ResourceManager.Instance.TrySpendResources(team, cost))
            {
                tower.Upgrade();
                Debug.Log($"Tower upgraded to {tower.CurrentTier} for {cost} resources");
                return true;
            }
            else
            {
                Debug.Log("Not enough resources to upgrade!");
                return false;
            }
        }

        public int GetUpgradeCost(TowerTier currentTier)
        {
            switch (currentTier)
            {
                case TowerTier.Tier1:
                    return tier2Cost;
                case TowerTier.Tier2:
                    return tier3Cost;
                default:
                    return 0;
            }
        }

        public bool CanAffordUpgrade(Tower tower, TeamType team)
        {
            if (!tower.CanUpgrade())
                return false;

            int cost = GetUpgradeCost(tower.CurrentTier);
            return ResourceManager.Instance.GetResources(team) >= cost;
        }
    }
}
