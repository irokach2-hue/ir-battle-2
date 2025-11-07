using UnityEngine;
using System.Collections.Generic;
using System.Linq;
using IRBattle.Core;

namespace IRBattle
{
    /// <summary>
    /// Controls the AI opponent's decision making
    /// </summary>
    public class AIController : MonoBehaviour
    {
        [Header("AI Settings")]
        [SerializeField] private float decisionInterval = 2f;
        [SerializeField] private AIDifficulty difficulty = AIDifficulty.Medium;

        [Header("Strategy Weights")]
        [SerializeField] private float aggressiveWeight = 1f;
        [SerializeField] private float defensiveWeight = 1f;
        [SerializeField] private float expansionWeight = 1f;

        private TeamType team;
        private int currentResources;
        private float nextDecisionTime;

        // AI state
        private AIStrategy currentStrategy = AIStrategy.Balanced;
        private List<Tower> myTowers = new List<Tower>();
        private List<Tower> enemyTowers = new List<Tower>();
        private List<Tower> neutralTowers = new List<Tower>();

        public void Initialize(TeamType aiTeam, int startingResources)
        {
            team = aiTeam;
            currentResources = startingResources;
            nextDecisionTime = Time.time + decisionInterval;

            Debug.Log($"AI Controller initialized as {team} with {startingResources} resources");
        }

        private void Update()
        {
            if (GameManager.Instance.CurrentState != GameState.Playing)
                return;

            if (Time.time >= nextDecisionTime)
            {
                MakeDecision();
                nextDecisionTime = Time.time + GetDecisionInterval();
            }
        }

        private void MakeDecision()
        {
            UpdateTowerLists();
            EvaluateStrategy();
            ExecuteStrategy();
        }

        private void UpdateTowerLists()
        {
            myTowers.Clear();
            enemyTowers.Clear();
            neutralTowers.Clear();

            List<Tower> allTowers = GameManager.Instance.GetAllTowers();

            foreach (Tower tower in allTowers)
            {
                if (tower.CurrentTeam == team)
                    myTowers.Add(tower);
                else if (tower.CurrentTeam == TeamType.Neutral)
                    neutralTowers.Add(tower);
                else
                    enemyTowers.Add(tower);
            }
        }

        private void EvaluateStrategy()
        {
            // Evaluate current situation and choose strategy
            float myPower = CalculateTotalPower(myTowers);
            float enemyPower = CalculateTotalPower(enemyTowers);

            if (myPower > enemyPower * 1.5f)
            {
                currentStrategy = AIStrategy.Aggressive;
            }
            else if (myPower < enemyPower * 0.7f)
            {
                currentStrategy = AIStrategy.Defensive;
            }
            else
            {
                currentStrategy = AIStrategy.Balanced;
            }
        }

        private float CalculateTotalPower(List<Tower> towers)
        {
            float power = 0f;
            foreach (Tower tower in towers)
            {
                power += tower.CurrentUnitCount;
            }
            return power;
        }

        private void ExecuteStrategy()
        {
            switch (currentStrategy)
            {
                case AIStrategy.Aggressive:
                    ExecuteAggressiveStrategy();
                    break;
                case AIStrategy.Defensive:
                    ExecuteDefensiveStrategy();
                    break;
                case AIStrategy.Balanced:
                    ExecuteBalancedStrategy();
                    break;
            }
        }

        private void ExecuteAggressiveStrategy()
        {
            // Attack weakest enemy tower with strongest friendly tower
            if (myTowers.Count == 0 || enemyTowers.Count == 0)
                return;

            Tower strongestTower = GetStrongestTower(myTowers);
            Tower weakestEnemy = GetWeakestTower(enemyTowers);

            if (strongestTower != null && weakestEnemy != null)
            {
                if (strongestTower.CurrentUnitCount > weakestEnemy.CurrentUnitCount + 5)
                {
                    int unitsToSend = strongestTower.CurrentUnitCount * 2 / 3;
                    strongestTower.DeployUnits(weakestEnemy, unitsToSend);
                }
            }
        }

        private void ExecuteDefensiveStrategy()
        {
            // Consolidate forces - send units to towers under threat
            if (myTowers.Count <= 1)
                return;

            // Find towers with low unit counts
            Tower weakestMyTower = GetWeakestTower(myTowers);
            Tower strongestMyTower = GetStrongestTower(myTowers);

            if (weakestMyTower != null && strongestMyTower != null && weakestMyTower != strongestMyTower)
            {
                if (strongestMyTower.CurrentUnitCount > 10)
                {
                    int unitsToSend = strongestMyTower.CurrentUnitCount / 4;
                    strongestMyTower.DeployUnits(weakestMyTower, unitsToSend);
                }
            }
        }

        private void ExecuteBalancedStrategy()
        {
            // Mix of expansion and aggression
            if (neutralTowers.Count > 0 && myTowers.Count > 0)
            {
                // Try to capture neutral towers
                Tower nearestNeutral = GetNearestTower(myTowers[0], neutralTowers);
                Tower strongestTower = GetStrongestTower(myTowers);

                if (nearestNeutral != null && strongestTower != null)
                {
                    int unitsNeeded = nearestNeutral.CurrentUnitCount + 3;
                    if (strongestTower.CurrentUnitCount > unitsNeeded)
                    {
                        strongestTower.DeployUnits(nearestNeutral, unitsNeeded);
                        return;
                    }
                }
            }

            // If no neutral towers, attack enemy
            if (enemyTowers.Count > 0 && myTowers.Count > 0)
            {
                ExecuteAggressiveStrategy();
            }
        }

        private Tower GetStrongestTower(List<Tower> towers)
        {
            if (towers.Count == 0)
                return null;

            return towers.OrderByDescending(t => t.CurrentUnitCount).First();
        }

        private Tower GetWeakestTower(List<Tower> towers)
        {
            if (towers.Count == 0)
                return null;

            return towers.OrderBy(t => t.CurrentUnitCount).First();
        }

        private Tower GetNearestTower(Tower from, List<Tower> towers)
        {
            if (towers.Count == 0 || from == null)
                return null;

            return towers.OrderBy(t => Vector3.Distance(from.transform.position, t.transform.position)).First();
        }

        private float GetDecisionInterval()
        {
            switch (difficulty)
            {
                case AIDifficulty.Easy:
                    return decisionInterval * 1.5f;
                case AIDifficulty.Hard:
                    return decisionInterval * 0.7f;
                default:
                    return decisionInterval;
            }
        }

        // Properties
        public TeamType Team => team;
        public AIStrategy CurrentStrategy => currentStrategy;
    }

    public enum AIStrategy
    {
        Aggressive,
        Defensive,
        Balanced
    }

    public enum AIDifficulty
    {
        Easy,
        Medium,
        Hard
    }
}
