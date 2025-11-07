using UnityEngine;
using TMPro;

namespace IRBattle.UI
{
    /// <summary>
    /// World-space UI for towers (floating above them)
    /// </summary>
    public class TowerWorldUI : MonoBehaviour
    {
        [Header("References")]
        [SerializeField] private Tower tower;
        [SerializeField] private TextMeshProUGUI unitCountText;
        [SerializeField] private Canvas canvas;

        [Header("Settings")]
        [SerializeField] private float heightOffset = 2f;

        private Camera mainCamera;

        private void Start()
        {
            mainCamera = Camera.main;

            if (tower == null)
                tower = GetComponentInParent<Tower>();

            if (tower != null)
            {
                tower.OnUnitCountChanged += UpdateUnitCount;
                UpdateUnitCount(tower.CurrentUnitCount);
            }

            if (canvas != null)
            {
                canvas.worldCamera = mainCamera;
            }
        }

        private void Update()
        {
            // Make UI face camera
            if (mainCamera != null && canvas != null)
            {
                canvas.transform.LookAt(mainCamera.transform);
                canvas.transform.Rotate(0, 180, 0);
            }
        }

        private void UpdateUnitCount(int count)
        {
            if (unitCountText != null)
            {
                unitCountText.text = count.ToString();
            }
        }

        private void OnDestroy()
        {
            if (tower != null)
            {
                tower.OnUnitCountChanged -= UpdateUnitCount;
            }
        }
    }
}
