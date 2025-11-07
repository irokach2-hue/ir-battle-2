using UnityEngine;
using System.Collections.Generic;
using IRBattle.Core;

namespace IRBattle.Economy
{
    /// <summary>
    /// Manages resources for players
    /// </summary>
    public class ResourceManager : MonoBehaviour
    {
        public static ResourceManager Instance { get; private set; }

        [Header("Resource Generation")]
        [SerializeField] private float resourceGenerationInterval = 5f;
        [SerializeField] private int resourcesPerTower = 5;

        private Dictionary<TeamType, int> teamResources = new Dictionary<TeamType, int>();
        private float nextGenerationTime;

        // Events
        public delegate void ResourcesChanged(TeamType team, int newAmount);
        public event ResourcesChanged OnResourcesChanged;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;

            InitializeResources();
        }

        private void InitializeResources()
        {
            teamResources[TeamType.Player] = 0;
            teamResources[TeamType.Enemy] = 0;
            nextGenerationTime = Time.time + resourceGenerationInterval;
        }

        private void Update()
        {
            if (GameManager.Instance.CurrentState != GameState.Playing)
                return;

            if (Time.time >= nextGenerationTime)
            {
                GenerateResources();
                nextGenerationTime = Time.time + resourceGenerationInterval;
            }
        }

        private void GenerateResources()
        {
            // Generate resources based on owned towers
            List<Tower> allTowers = GameManager.Instance.GetAllTowers();

            foreach (Tower tower in allTowers)
            {
                if (tower.CurrentTeam != TeamType.Neutral)
                {
                    AddResources(tower.CurrentTeam, resourcesPerTower);
                }
            }
        }

        public void AddResources(TeamType team, int amount)
        {
            if (!teamResources.ContainsKey(team))
                teamResources[team] = 0;

            teamResources[team] += amount;
            OnResourcesChanged?.Invoke(team, teamResources[team]);
        }

        public bool TrySpendResources(TeamType team, int amount)
        {
            if (!teamResources.ContainsKey(team))
                return false;

            if (teamResources[team] >= amount)
            {
                teamResources[team] -= amount;
                OnResourcesChanged?.Invoke(team, teamResources[team]);
                return true;
            }

            return false;
        }

        public int GetResources(TeamType team)
        {
            if (teamResources.TryGetValue(team, out int amount))
                return amount;
            return 0;
        }

        public void SetResources(TeamType team, int amount)
        {
            teamResources[team] = amount;
            OnResourcesChanged?.Invoke(team, amount);
        }
    }
}
