using UnityEngine;
using System.Collections.Generic;
using IRBattle.Core;

namespace IRBattle
{
    /// <summary>
    /// Represents a capturable tower that generates and stores units
    /// </summary>
    public class Tower : MonoBehaviour
    {
        [Header("Tower Properties")]
        [SerializeField] private TowerData towerData;
        [SerializeField] private TeamType startingTeam = TeamType.Neutral;

        [Header("Visual")]
        [SerializeField] private MeshRenderer towerRenderer;
        [SerializeField] private Material playerMaterial;
        [SerializeField] private Material enemyMaterial;
        [SerializeField] private Material neutralMaterial;

        // Current state
        private TeamType currentTeam;
        private int currentUnitCount;
        private float nextGenerationTime;
        private TowerTier currentTier = TowerTier.Tier1;

        // Events
        public delegate void UnitCountChanged(int newCount);
        public event UnitCountChanged OnUnitCountChanged;

        public delegate void TeamChanged(TeamType newTeam);
        public event TeamChanged OnTeamChanged;

        private void Start()
        {
            Initialize();
        }

        private void Initialize()
        {
            currentTeam = startingTeam;
            currentUnitCount = towerData.startingUnits;
            nextGenerationTime = Time.time + towerData.generationInterval;

            UpdateVisuals();
            OnUnitCountChanged?.Invoke(currentUnitCount);
        }

        private void Update()
        {
            if (GameManager.Instance.CurrentState != GameState.Playing)
                return;

            // Generate units over time if owned by a team
            if (currentTeam != TeamType.Neutral && Time.time >= nextGenerationTime)
            {
                GenerateUnit();
                nextGenerationTime = Time.time + towerData.generationInterval;
            }
        }

        private void GenerateUnit()
        {
            if (currentUnitCount < towerData.maxUnits)
            {
                currentUnitCount++;
                OnUnitCountChanged?.Invoke(currentUnitCount);
            }
        }

        public void DeployUnits(Tower targetTower, int count)
        {
            if (count > currentUnitCount)
                count = currentUnitCount;

            if (count <= 0)
                return;

            // Remove units from this tower
            currentUnitCount -= count;
            OnUnitCountChanged?.Invoke(currentUnitCount);

            // Spawn units to move to target tower
            for (int i = 0; i < count; i++)
            {
                SpawnUnit(targetTower);
            }

            Debug.Log($"Deployed {count} units from {name} to {targetTower.name}");
        }

        private void SpawnUnit(Tower targetTower)
        {
            GameObject unitPrefab = GetUnitPrefabForTeam(currentTeam);
            if (unitPrefab == null)
            {
                Debug.LogWarning("No unit prefab assigned!");
                return;
            }

            Vector3 spawnPos = transform.position + Random.insideUnitSphere * 2f;
            spawnPos.y = transform.position.y;

            GameObject unitObj = Instantiate(unitPrefab, spawnPos, Quaternion.identity);
            if (GameManager.Instance.UnitParent != null)
                unitObj.transform.SetParent(GameManager.Instance.UnitParent);

            Unit unit = unitObj.GetComponent<Unit>();
            if (unit != null)
            {
                unit.Initialize(currentTeam, targetTower, towerData.unitType);
            }
        }

        public void OnUnitArrived(Unit unit)
        {
            if (unit.Team == currentTeam)
            {
                // Friendly unit arrived - add to count
                AddUnits(1);
                Destroy(unit.gameObject);
            }
            else
            {
                // Enemy unit arrived - battle
                if (currentUnitCount > 0)
                {
                    currentUnitCount--;
                    OnUnitCountChanged?.Invoke(currentUnitCount);
                    Destroy(unit.gameObject);
                }
                else
                {
                    // Tower captured!
                    CaptureTower(unit.Team);
                    Destroy(unit.gameObject);
                }
            }
        }

        private void AddUnits(int count)
        {
            currentUnitCount += count;
            if (currentUnitCount > towerData.maxUnits)
                currentUnitCount = towerData.maxUnits;

            OnUnitCountChanged?.Invoke(currentUnitCount);
        }

        private void CaptureTower(TeamType newTeam)
        {
            currentTeam = newTeam;
            UpdateVisuals();
            OnTeamChanged?.Invoke(newTeam);
            Debug.Log($"{name} captured by {newTeam}!");
        }

        private void UpdateVisuals()
        {
            if (towerRenderer == null)
                return;

            switch (currentTeam)
            {
                case TeamType.Player:
                    towerRenderer.material = playerMaterial;
                    break;
                case TeamType.Enemy:
                    towerRenderer.material = enemyMaterial;
                    break;
                case TeamType.Neutral:
                    towerRenderer.material = neutralMaterial;
                    break;
            }
        }

        private GameObject GetUnitPrefabForTeam(TeamType team)
        {
            // TODO: Load from resources or assign in inspector
            return Resources.Load<GameObject>("Prefabs/Unit");
        }

        public bool CanUpgrade()
        {
            return currentTier != TowerTier.Tier3;
        }

        public void Upgrade()
        {
            if (!CanUpgrade())
                return;

            currentTier++;
            Debug.Log($"{name} upgraded to {currentTier}");
            // TODO: Update tower visuals and stats
        }

        // Properties
        public TeamType CurrentTeam => currentTeam;
        public int CurrentUnitCount => currentUnitCount;
        public TowerTier CurrentTier => currentTier;
        public TowerData Data => towerData;
    }
}
