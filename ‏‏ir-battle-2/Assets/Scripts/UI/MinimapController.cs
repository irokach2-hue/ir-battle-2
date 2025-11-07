using UnityEngine;
using System.Collections.Generic;

namespace IRBattle.UI
{
    /// <summary>
    /// Controls the minimap display
    /// </summary>
    public class MinimapController : MonoBehaviour
    {
        [Header("Minimap Camera")]
        [SerializeField] private Camera minimapCamera;

        [Header("Icon Settings")]
        [SerializeField] private GameObject towerIconPrefab;
        [SerializeField] private float iconHeight = 50f;

        private Dictionary<Tower, GameObject> towerIcons = new Dictionary<Tower, GameObject>();

        private void Start()
        {
            if (minimapCamera == null)
            {
                minimapCamera = GetComponent<Camera>();
            }

            InitializeMinimap();
        }

        private void InitializeMinimap()
        {
            // Find all towers and create icons for them
            Tower[] towers = FindObjectsOfType<Tower>();
            foreach (Tower tower in towers)
            {
                CreateTowerIcon(tower);
            }
        }

        private void CreateTowerIcon(Tower tower)
        {
            if (towerIconPrefab == null || tower == null)
                return;

            Vector3 iconPosition = tower.transform.position;
            iconPosition.y = iconHeight;

            GameObject icon = Instantiate(towerIconPrefab, iconPosition, Quaternion.identity);
            icon.transform.SetParent(transform);

            towerIcons[tower] = icon;

            // Subscribe to tower team changes to update icon color
            tower.OnTeamChanged += (team) => UpdateTowerIconColor(tower);
            UpdateTowerIconColor(tower);
        }

        private void UpdateTowerIconColor(Tower tower)
        {
            if (!towerIcons.TryGetValue(tower, out GameObject icon))
                return;

            // Update icon color based on team
            // This would require a component on the icon prefab to change color
        }

        private void Update()
        {
            // Update icon positions if towers move (usually they don't)
            foreach (var kvp in towerIcons)
            {
                if (kvp.Key != null && kvp.Value != null)
                {
                    Vector3 newPos = kvp.Key.transform.position;
                    newPos.y = iconHeight;
                    kvp.Value.transform.position = newPos;
                }
            }
        }
    }
}
