using UnityEngine;

namespace IRBattle.Core
{
    /// <summary>
    /// Controls the human player's actions and resources
    /// </summary>
    public class PlayerController : MonoBehaviour
    {
        [Header("Player Info")]
        [SerializeField] private string playerName = "Player";

        private TeamType team;
        private int currentResources;
        private Tower selectedTower;

        // Events
        public delegate void ResourcesChanged(int newAmount);
        public event ResourcesChanged OnResourcesChanged;

        public delegate void TowerSelected(Tower tower);
        public event TowerSelected OnTowerSelected;

        public void Initialize(TeamType playerTeam, int startingResources)
        {
            team = playerTeam;
            currentResources = startingResources;
            OnResourcesChanged?.Invoke(currentResources);
            Debug.Log($"{playerName} initialized with {startingResources} resources");
        }

        private void Update()
        {
            if (GameManager.Instance.CurrentState != GameState.Playing)
                return;

            HandleInput();
        }

        private void HandleInput()
        {
            // Handle tower selection with mouse click
            if (Input.GetMouseButtonDown(0))
            {
                Ray ray = Camera.main.ScreenPointToRay(Input.mousePosition);
                RaycastHit hit;

                if (Physics.Raycast(ray, out hit))
                {
                    Tower tower = hit.collider.GetComponent<Tower>();
                    if (tower != null && tower.CurrentTeam == team)
                    {
                        SelectTower(tower);
                    }
                }
            }

            // Handle unit deployment with right click
            if (Input.GetMouseButtonDown(1) && selectedTower != null)
            {
                Ray ray = Camera.main.ScreenPointToRay(Input.mousePosition);
                RaycastHit hit;

                if (Physics.Raycast(ray, out hit))
                {
                    Tower targetTower = hit.collider.GetComponent<Tower>();
                    if (targetTower != null && targetTower != selectedTower)
                    {
                        TryDeployUnits(selectedTower, targetTower);
                    }
                }
            }

            // Deselect tower with Escape
            if (Input.GetKeyDown(KeyCode.Escape))
            {
                DeselectTower();
            }
        }

        public void SelectTower(Tower tower)
        {
            if (tower.CurrentTeam != team)
                return;

            selectedTower = tower;
            OnTowerSelected?.Invoke(tower);
            Debug.Log($"Selected tower: {tower.name}");
        }

        public void DeselectTower()
        {
            selectedTower = null;
            OnTowerSelected?.Invoke(null);
        }

        public void TryDeployUnits(Tower fromTower, Tower toTower, int unitCount = -1)
        {
            if (fromTower == null || toTower == null)
                return;

            if (fromTower.CurrentTeam != team)
                return;

            // Deploy half the units by default
            if (unitCount == -1)
                unitCount = fromTower.CurrentUnitCount / 2;

            if (unitCount <= 0)
                return;

            fromTower.DeployUnits(toTower, unitCount);
        }

        public bool TrySpendResources(int amount)
        {
            if (currentResources >= amount)
            {
                currentResources -= amount;
                OnResourcesChanged?.Invoke(currentResources);
                return true;
            }
            return false;
        }

        public void AddResources(int amount)
        {
            currentResources += amount;
            OnResourcesChanged?.Invoke(currentResources);
        }

        public int CurrentResources => currentResources;
        public TeamType Team => team;
        public Tower SelectedTower => selectedTower;
    }
}
