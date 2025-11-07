using UnityEngine;
using System.Collections.Generic;

namespace IRBattle.Core
{
    /// <summary>
    /// Main game manager that controls the overall game state and flow
    /// </summary>
    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        [Header("Game Settings")]
        [SerializeField] private int startingResources = 100;
        [SerializeField] private float gameSpeed = 1f;

        [Header("References")]
        [SerializeField] private Transform towerParent;
        [SerializeField] private Transform unitParent;

        // Game State
        private GameState currentState = GameState.Menu;
        private List<Tower> allTowers = new List<Tower>();

        // Players
        private PlayerController humanPlayer;
        private AIController aiPlayer;

        // Events
        public delegate void GameStateChanged(GameState newState);
        public event GameStateChanged OnGameStateChanged;

        private void Awake()
        {
            // Singleton pattern
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
        }

        private void Start()
        {
            InitializeGame();
        }

        private void InitializeGame()
        {
            Debug.Log("IR-Battle: Initializing game...");

            // Find all towers in scene
            FindAllTowers();

            // Initialize players
            humanPlayer = GetComponent<PlayerController>();
            aiPlayer = GetComponent<AIController>();

            if (humanPlayer != null)
                humanPlayer.Initialize(TeamType.Player, startingResources);

            if (aiPlayer != null)
                aiPlayer.Initialize(TeamType.Enemy, startingResources);

            ChangeGameState(GameState.Playing);
        }

        private void FindAllTowers()
        {
            Tower[] towers = FindObjectsOfType<Tower>();
            allTowers.AddRange(towers);
            Debug.Log($"Found {allTowers.Count} towers in scene");
        }

        public void ChangeGameState(GameState newState)
        {
            currentState = newState;
            OnGameStateChanged?.Invoke(newState);
            Debug.Log($"Game state changed to: {newState}");

            switch (newState)
            {
                case GameState.Playing:
                    Time.timeScale = gameSpeed;
                    break;
                case GameState.Paused:
                    Time.timeScale = 0f;
                    break;
                case GameState.Victory:
                    HandleVictory();
                    break;
                case GameState.Defeat:
                    HandleDefeat();
                    break;
            }
        }

        private void HandleVictory()
        {
            Debug.Log("Victory!");
            Time.timeScale = 0f;
            // TODO: Show victory UI
        }

        private void HandleDefeat()
        {
            Debug.Log("Defeat!");
            Time.timeScale = 0f;
            // TODO: Show defeat UI
        }

        public void PauseGame()
        {
            ChangeGameState(GameState.Paused);
        }

        public void ResumeGame()
        {
            ChangeGameState(GameState.Playing);
        }

        public void RestartGame()
        {
            Time.timeScale = 1f;
            UnityEngine.SceneManagement.SceneManager.LoadScene(
                UnityEngine.SceneManagement.SceneManager.GetActiveScene().name
            );
        }

        public List<Tower> GetAllTowers() => allTowers;

        public List<Tower> GetTowersByTeam(TeamType team)
        {
            return allTowers.FindAll(t => t.CurrentTeam == team);
        }

        public GameState CurrentState => currentState;

        public Transform TowerParent => towerParent;
        public Transform UnitParent => unitParent;
    }
}
