using UnityEngine;

namespace IRBattle
{
    /// <summary>
    /// Visualizes connections between towers
    /// </summary>
    public class TowerConnection : MonoBehaviour
    {
        [Header("Visual Settings")]
        [SerializeField] private LineRenderer lineRenderer;
        [SerializeField] private Color friendlyColor = Color.green;
        [SerializeField] private Color enemyColor = Color.red;
        [SerializeField] private float lineWidth = 0.1f;

        private Tower fromTower;
        private Tower toTower;

        public void Initialize(Tower from, Tower to, bool isFriendly)
        {
            fromTower = from;
            toTower = to;

            if (lineRenderer == null)
            {
                lineRenderer = gameObject.AddComponent<LineRenderer>();
            }

            lineRenderer.startWidth = lineWidth;
            lineRenderer.endWidth = lineWidth;
            lineRenderer.startColor = isFriendly ? friendlyColor : enemyColor;
            lineRenderer.endColor = isFriendly ? friendlyColor : enemyColor;

            UpdateLine();
        }

        private void Update()
        {
            if (fromTower != null && toTower != null)
            {
                UpdateLine();
            }
            else
            {
                Destroy(gameObject);
            }
        }

        private void UpdateLine()
        {
            lineRenderer.SetPosition(0, fromTower.transform.position);
            lineRenderer.SetPosition(1, toTower.transform.position);
        }
    }
}
