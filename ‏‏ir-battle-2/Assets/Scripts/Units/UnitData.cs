using UnityEngine;
using IRBattle.Core;

namespace IRBattle
{
    /// <summary>
    /// ScriptableObject that defines unit properties
    /// </summary>
    [CreateAssetMenu(fileName = "New Unit Data", menuName = "IR-Battle/Unit Data")]
    public class UnitData : ScriptableObject
    {
        [Header("Basic Properties")]
        public string unitName = "Basic Unit";
        public UnitType unitType = UnitType.Basic;

        [Header("Stats")]
        public float moveSpeed = 5f;
        public int health = 1;
        public int attackPower = 1;

        [Header("Visual")]
        public GameObject prefab;
        public Color teamColor = Color.white;

        [Header("Cost")]
        public int spawnCost = 10;
    }
}
