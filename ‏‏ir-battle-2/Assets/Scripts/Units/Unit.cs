using UnityEngine;
using IRBattle.Core;

namespace IRBattle
{
    /// <summary>
    /// Represents a unit that moves between towers
    /// </summary>
    [RequireComponent(typeof(Rigidbody))]
    public class Unit : MonoBehaviour
    {
        [Header("Movement")]
        [SerializeField] private float moveSpeed = 5f;
        [SerializeField] private float rotationSpeed = 10f;

        [Header("Visual")]
        [SerializeField] private MeshRenderer unitRenderer;

        private TeamType team;
        private Tower targetTower;
        private UnitType unitType;
        private UnitState currentState = UnitState.Idle;
        private Rigidbody rb;

        private void Awake()
        {
            rb = GetComponent<Rigidbody>();
            rb.useGravity = true;
            rb.constraints = RigidbodyConstraints.FreezeRotation;
        }

        public void Initialize(TeamType unitTeam, Tower target, UnitType type)
        {
            team = unitTeam;
            targetTower = target;
            unitType = type;
            currentState = UnitState.MovingToTower;

            // Apply unit type modifiers
            ApplyUnitTypeModifiers();
        }

        private void ApplyUnitTypeModifiers()
        {
            switch (unitType)
            {
                case UnitType.Fast:
                    moveSpeed *= 1.5f;
                    break;
                case UnitType.Tank:
                    moveSpeed *= 0.7f;
                    break;
                case UnitType.Ranged:
                    moveSpeed *= 0.9f;
                    break;
            }
        }

        private void Update()
        {
            if (currentState == UnitState.Dead)
                return;

            if (targetTower == null)
            {
                Die();
                return;
            }

            MoveToTarget();
        }

        private void MoveToTarget()
        {
            Vector3 direction = (targetTower.transform.position - transform.position);
            direction.y = 0; // Keep movement horizontal
            float distance = direction.magnitude;

            // Check if reached target
            if (distance < 1f)
            {
                ReachTarget();
                return;
            }

            // Move towards target
            direction.Normalize();
            transform.position += direction * moveSpeed * Time.deltaTime;

            // Rotate towards target
            if (direction != Vector3.zero)
            {
                Quaternion targetRotation = Quaternion.LookRotation(direction);
                transform.rotation = Quaternion.Slerp(
                    transform.rotation,
                    targetRotation,
                    rotationSpeed * Time.deltaTime
                );
            }
        }

        private void ReachTarget()
        {
            if (targetTower != null)
            {
                targetTower.OnUnitArrived(this);
            }
        }

        private void Die()
        {
            currentState = UnitState.Dead;
            Destroy(gameObject);
        }

        private void OnCollisionEnter(Collision collision)
        {
            // Handle collision with other units if needed
            Unit otherUnit = collision.gameObject.GetComponent<Unit>();
            if (otherUnit != null && otherUnit.team != team)
            {
                // Simple collision - both units die
                otherUnit.Die();
                Die();
            }
        }

        // Properties
        public TeamType Team => team;
        public UnitType UnitType => unitType;
        public UnitState CurrentState => currentState;
    }
}
