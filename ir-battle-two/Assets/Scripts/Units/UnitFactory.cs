using UnityEngine;
using IRBattle.Core;
using System.Collections.Generic;

namespace IRBattle
{
    /// <summary>
    /// Factory for creating different unit types
    /// </summary>
    public class UnitFactory : MonoBehaviour
    {
        [Header("Unit Prefabs")]
        [SerializeField] private GameObject basicUnitPrefab;
        [SerializeField] private GameObject fastUnitPrefab;
        [SerializeField] private GameObject tankUnitPrefab;
        [SerializeField] private GameObject rangedUnitPrefab;

        [Header("Unit Data")]
        [SerializeField] private List<UnitData> unitDataList;

        private Dictionary<UnitType, UnitData> unitDataDict;

        private void Awake()
        {
            InitializeUnitData();
        }

        private void InitializeUnitData()
        {
            unitDataDict = new Dictionary<UnitType, UnitData>();
            foreach (var data in unitDataList)
            {
                if (!unitDataDict.ContainsKey(data.unitType))
                {
                    unitDataDict.Add(data.unitType, data);
                }
            }
        }

        public GameObject CreateUnit(UnitType type, Vector3 position, TeamType team, Tower targetTower)
        {
            GameObject prefab = GetPrefabForType(type);
            if (prefab == null)
            {
                Debug.LogWarning($"No prefab found for unit type: {type}");
                return null;
            }

            GameObject unitObj = Instantiate(prefab, position, Quaternion.identity);
            Unit unit = unitObj.GetComponent<Unit>();

            if (unit != null)
            {
                unit.Initialize(team, targetTower, type);
            }

            return unitObj;
        }

        private GameObject GetPrefabForType(UnitType type)
        {
            switch (type)
            {
                case UnitType.Basic:
                    return basicUnitPrefab;
                case UnitType.Fast:
                    return fastUnitPrefab;
                case UnitType.Tank:
                    return tankUnitPrefab;
                case UnitType.Ranged:
                    return rangedUnitPrefab;
                default:
                    return basicUnitPrefab;
            }
        }

        public UnitData GetUnitData(UnitType type)
        {
            if (unitDataDict.TryGetValue(type, out UnitData data))
            {
                return data;
            }
            return null;
        }

        public int GetUnitCost(UnitType type)
        {
            UnitData data = GetUnitData(type);
            return data != null ? data.spawnCost : 0;
        }
    }
}
