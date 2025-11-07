using UnityEngine;
using UnityEngine.UI;
using TMPro;
using IRBattle.Core;
using IRBattle.Economy;

namespace IRBattle.UI
{
    /// <summary>
    /// Main UI controller for the game
    /// </summary>
    public class GameUI : MonoBehaviour
    {
        [Header("Resource Display")]
        [SerializeField] private TextMeshProUGUI resourceText;

        [Header("Tower Info Panel")]
        [SerializeField] private GameObject towerInfoPanel;
        [SerializeField] private TextMeshProUGUI towerNameText;
        [SerializeField] private TextMeshProUGUI towerUnitCountText;
        [SerializeField] private TextMeshProUGUI towerTeamText;
        [SerializeField] private Button upgradeButton;
        [SerializeField] private TextMeshProUGUI upgradeCostText;

        [Header("Game State")]
        [SerializeField] private GameObject pausePanel;
        [SerializeField] private GameObject victoryPanel;
        [SerializeField] private GameObject defeatPanel;

        [Header("HUD")]
        [SerializeField] private TextMeshProUGUI gameStateText;

        private PlayerController player;
        private Tower selectedTower;

        private void Start()
        {
            Initialize();
        }

        private void Initialize()
        {
            player = FindObjectOfType<PlayerController>();

            if (player != null)
            {
                player.OnResourcesChanged += UpdateResourceDisplay;
                player.OnTowerSelected += OnTowerSelected;
            }

            if (ResourceManager.Instance != null)
            {
                ResourceManager.Instance.OnResourcesChanged += OnResourcesChanged;
            }

            if (GameManager.Instance != null)
            {
                GameManager.Instance.OnGameStateChanged += OnGameStateChanged;
            }

            if (upgradeButton != null)
            {
                upgradeButton.onClick.AddListener(OnUpgradeButtonClicked);
            }

            HideTowerInfo();
            HideAllPanels();
        }

        private void UpdateResourceDisplay(int amount)
        {
            if (resourceText != null)
            {
                resourceText.text = $"Resources: {amount}";
            }
        }

        private void OnResourcesChanged(TeamType team, int amount)
        {
            if (team == TeamType.Player && resourceText != null)
            {
                resourceText.text = $"Resources: {amount}";
            }
        }

        private void OnTowerSelected(Tower tower)
        {
            selectedTower = tower;

            if (tower == null)
            {
                HideTowerInfo();
            }
            else
            {
                ShowTowerInfo(tower);
            }
        }

        private void ShowTowerInfo(Tower tower)
        {
            if (towerInfoPanel == null)
                return;

            towerInfoPanel.SetActive(true);

            if (towerNameText != null)
                towerNameText.text = tower.name;

            if (towerUnitCountText != null)
                towerUnitCountText.text = $"Units: {tower.CurrentUnitCount}";

            if (towerTeamText != null)
                towerTeamText.text = $"Team: {tower.CurrentTeam}";

            UpdateUpgradeButton(tower);

            // Subscribe to tower events
            tower.OnUnitCountChanged += OnSelectedTowerUnitsChanged;
        }

        private void HideTowerInfo()
        {
            if (towerInfoPanel != null)
                towerInfoPanel.SetActive(false);

            if (selectedTower != null)
            {
                selectedTower.OnUnitCountChanged -= OnSelectedTowerUnitsChanged;
            }
        }

        private void OnSelectedTowerUnitsChanged(int newCount)
        {
            if (towerUnitCountText != null && selectedTower != null)
            {
                towerUnitCountText.text = $"Units: {newCount}";
            }
        }

        private void UpdateUpgradeButton(Tower tower)
        {
            if (upgradeButton == null)
                return;

            bool canUpgrade = tower.CanUpgrade();
            upgradeButton.gameObject.SetActive(canUpgrade);

            if (canUpgrade && upgradeCostText != null)
            {
                UpgradeSystem upgradeSystem = FindObjectOfType<UpgradeSystem>();
                if (upgradeSystem != null)
                {
                    int cost = upgradeSystem.GetUpgradeCost(tower.CurrentTier);
                    upgradeCostText.text = $"Upgrade ({cost})";
                }
            }
        }

        private void OnUpgradeButtonClicked()
        {
            if (selectedTower == null || player == null)
                return;

            UpgradeSystem upgradeSystem = FindObjectOfType<UpgradeSystem>();
            if (upgradeSystem != null)
            {
                upgradeSystem.TryUpgradeTower(selectedTower, player.Team);
                UpdateUpgradeButton(selectedTower);
            }
        }

        private void OnGameStateChanged(GameState newState)
        {
            HideAllPanels();

            switch (newState)
            {
                case GameState.Paused:
                    if (pausePanel != null)
                        pausePanel.SetActive(true);
                    break;
                case GameState.Victory:
                    if (victoryPanel != null)
                        victoryPanel.SetActive(true);
                    break;
                case GameState.Defeat:
                    if (defeatPanel != null)
                        defeatPanel.SetActive(true);
                    break;
            }

            if (gameStateText != null)
            {
                gameStateText.text = newState.ToString();
            }
        }

        private void HideAllPanels()
        {
            if (pausePanel != null)
                pausePanel.SetActive(false);
            if (victoryPanel != null)
                victoryPanel.SetActive(false);
            if (defeatPanel != null)
                defeatPanel.SetActive(false);
        }

        public void OnResumeButtonClicked()
        {
            if (GameManager.Instance != null)
                GameManager.Instance.ResumeGame();
        }

        public void OnRestartButtonClicked()
        {
            if (GameManager.Instance != null)
                GameManager.Instance.RestartGame();
        }

        public void OnQuitButtonClicked()
        {
            Application.Quit();
        }
    }
}
