using UnityEngine;

namespace IRBattle.Input
{
    /// <summary>
    /// Controls camera movement and zoom
    /// </summary>
    public class CameraController : MonoBehaviour
    {
        [Header("Movement Bounds")]
        [SerializeField] private Vector2 minBounds = new Vector2(-50, -50);
        [SerializeField] private Vector2 maxBounds = new Vector2(50, 50);

        [Header("Zoom Settings")]
        [SerializeField] private float minZoom = 5f;
        [SerializeField] private float maxZoom = 30f;
        [SerializeField] private float currentZoom = 15f;

        [Header("Smoothing")]
        [SerializeField] private float moveSmoothTime = 0.1f;
        [SerializeField] private float zoomSmoothTime = 0.1f;

        private Camera cam;
        private Vector3 targetPosition;
        private float targetZoom;
        private Vector3 moveVelocity;
        private float zoomVelocity;

        private void Start()
        {
            cam = GetComponent<Camera>();
            if (cam == null)
                cam = Camera.main;

            targetPosition = transform.position;
            targetZoom = currentZoom;

            if (cam != null && cam.orthographic)
            {
                cam.orthographicSize = currentZoom;
            }
        }

        private void LateUpdate()
        {
            // Smooth movement
            transform.position = Vector3.SmoothDamp(
                transform.position,
                targetPosition,
                ref moveVelocity,
                moveSmoothTime
            );

            // Smooth zoom
            if (cam != null && cam.orthographic)
            {
                cam.orthographicSize = Mathf.SmoothDamp(
                    cam.orthographicSize,
                    targetZoom,
                    ref zoomVelocity,
                    zoomSmoothTime
                );
            }
            else if (cam != null)
            {
                // For perspective camera, adjust position
                Vector3 pos = transform.position;
                pos.y = Mathf.SmoothDamp(pos.y, targetZoom, ref zoomVelocity, zoomSmoothTime);
                transform.position = pos;
            }
        }

        public void Move(Vector3 direction)
        {
            targetPosition += direction;

            // Clamp to bounds
            targetPosition.x = Mathf.Clamp(targetPosition.x, minBounds.x, maxBounds.x);
            targetPosition.z = Mathf.Clamp(targetPosition.z, minBounds.y, maxBounds.y);
        }

        public void Zoom(float delta)
        {
            targetZoom -= delta;
            targetZoom = Mathf.Clamp(targetZoom, minZoom, maxZoom);
        }

        public void Rotate(float angle)
        {
            targetPosition = transform.position;
            transform.RotateAround(targetPosition, Vector3.up, angle);
            targetPosition = transform.position;
        }

        public void FocusOnPosition(Vector3 position)
        {
            targetPosition = position;
            targetPosition.y = transform.position.y;
        }

        public void SetZoom(float zoom)
        {
            targetZoom = Mathf.Clamp(zoom, minZoom, maxZoom);
        }
    }
}
