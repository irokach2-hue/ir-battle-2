using UnityEngine;
using IRBattle.Core;

namespace IRBattle.Input
{
    /// <summary>
    /// Handles all player input
    /// </summary>
    public class InputManager : MonoBehaviour
    {
        public static InputManager Instance { get; private set; }

        [Header("Camera Control")]
        [SerializeField] private bool enableCameraControl = true;
        [SerializeField] private float cameraMoveSpeed = 10f;
        [SerializeField] private float cameraRotateSpeed = 100f;
        [SerializeField] private float zoomSpeed = 10f;

        [Header("Input Settings")]
        [SerializeField] private KeyCode pauseKey = KeyCode.Escape;
        [SerializeField] private KeyCode selectAllKey = KeyCode.A;

        // Camera reference
        private Camera mainCamera;
        private CameraController cameraController;

        // Events
        public delegate void MouseClickEvent(Vector3 worldPosition, int button);
        public event MouseClickEvent OnMouseClick;

        public delegate void KeyPressEvent(KeyCode key);
        public event KeyPressEvent OnKeyPress;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;

            mainCamera = Camera.main;
            cameraController = FindObjectOfType<CameraController>();
        }

        private void Update()
        {
            HandleMouseInput();
            HandleKeyboardInput();

            if (enableCameraControl)
            {
                HandleCameraControl();
            }
        }

        private void HandleMouseInput()
        {
            // Left click
            if (UnityEngine.Input.GetMouseButtonDown(0))
            {
                Vector3 worldPos = GetMouseWorldPosition();
                OnMouseClick?.Invoke(worldPos, 0);
            }

            // Right click
            if (UnityEngine.Input.GetMouseButtonDown(1))
            {
                Vector3 worldPos = GetMouseWorldPosition();
                OnMouseClick?.Invoke(worldPos, 1);
            }

            // Middle mouse or scroll for zoom
            float scroll = UnityEngine.Input.GetAxis("Mouse ScrollWheel");
            if (scroll != 0 && cameraController != null)
            {
                cameraController.Zoom(scroll * zoomSpeed);
            }
        }

        private void HandleKeyboardInput()
        {
            // Pause
            if (UnityEngine.Input.GetKeyDown(pauseKey))
            {
                if (GameManager.Instance != null)
                {
                    if (GameManager.Instance.CurrentState == GameState.Playing)
                        GameManager.Instance.PauseGame();
                    else if (GameManager.Instance.CurrentState == GameState.Paused)
                        GameManager.Instance.ResumeGame();
                }
            }

            // Select all towers
            if (UnityEngine.Input.GetKeyDown(selectAllKey))
            {
                OnKeyPress?.Invoke(selectAllKey);
            }
        }

        private void HandleCameraControl()
        {
            if (cameraController == null)
                return;

            // WASD movement
            Vector3 moveDir = Vector3.zero;

            if (UnityEngine.Input.GetKey(KeyCode.W))
                moveDir += Vector3.forward;
            if (UnityEngine.Input.GetKey(KeyCode.S))
                moveDir += Vector3.back;
            if (UnityEngine.Input.GetKey(KeyCode.A))
                moveDir += Vector3.left;
            if (UnityEngine.Input.GetKey(KeyCode.D))
                moveDir += Vector3.right;

            if (moveDir != Vector3.zero)
            {
                cameraController.Move(moveDir * cameraMoveSpeed * Time.deltaTime);
            }

            // Q/E rotation
            if (UnityEngine.Input.GetKey(KeyCode.Q))
                cameraController.Rotate(-cameraRotateSpeed * Time.deltaTime);
            if (UnityEngine.Input.GetKey(KeyCode.E))
                cameraController.Rotate(cameraRotateSpeed * Time.deltaTime);

            // Edge scrolling
            HandleEdgeScrolling();
        }

        private void HandleEdgeScrolling()
        {
            if (cameraController == null)
                return;

            float edgeThreshold = 10f;
            Vector3 mousePos = UnityEngine.Input.mousePosition;
            Vector3 moveDir = Vector3.zero;

            if (mousePos.x < edgeThreshold)
                moveDir += Vector3.left;
            if (mousePos.x > Screen.width - edgeThreshold)
                moveDir += Vector3.right;
            if (mousePos.y < edgeThreshold)
                moveDir += Vector3.back;
            if (mousePos.y > Screen.height - edgeThreshold)
                moveDir += Vector3.forward;

            if (moveDir != Vector3.zero)
            {
                cameraController.Move(moveDir * cameraMoveSpeed * Time.deltaTime);
            }
        }

        private Vector3 GetMouseWorldPosition()
        {
            Ray ray = mainCamera.ScreenPointToRay(UnityEngine.Input.mousePosition);
            RaycastHit hit;

            if (Physics.Raycast(ray, out hit))
            {
                return hit.point;
            }

            return Vector3.zero;
        }

        public Vector3 MouseWorldPosition => GetMouseWorldPosition();
    }
}
