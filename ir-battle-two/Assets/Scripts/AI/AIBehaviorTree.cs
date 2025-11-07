using UnityEngine;
using System.Collections.Generic;

namespace IRBattle.AI
{
    /// <summary>
    /// Simple behavior tree implementation for AI decision making
    /// </summary>
    public abstract class AINode
    {
        public abstract NodeState Evaluate();
    }

    public enum NodeState
    {
        Success,
        Failure,
        Running
    }

    /// <summary>
    /// Sequence node - executes children in order until one fails
    /// </summary>
    public class SequenceNode : AINode
    {
        private List<AINode> children = new List<AINode>();

        public SequenceNode(params AINode[] nodes)
        {
            children.AddRange(nodes);
        }

        public override NodeState Evaluate()
        {
            foreach (AINode child in children)
            {
                NodeState state = child.Evaluate();
                if (state != NodeState.Success)
                    return state;
            }
            return NodeState.Success;
        }
    }

    /// <summary>
    /// Selector node - executes children until one succeeds
    /// </summary>
    public class SelectorNode : AINode
    {
        private List<AINode> children = new List<AINode>();

        public SelectorNode(params AINode[] nodes)
        {
            children.AddRange(nodes);
        }

        public override NodeState Evaluate()
        {
            foreach (AINode child in children)
            {
                NodeState state = child.Evaluate();
                if (state != NodeState.Failure)
                    return state;
            }
            return NodeState.Failure;
        }
    }

    /// <summary>
    /// Condition node - checks a condition
    /// </summary>
    public class ConditionNode : AINode
    {
        private System.Func<bool> condition;

        public ConditionNode(System.Func<bool> conditionFunc)
        {
            condition = conditionFunc;
        }

        public override NodeState Evaluate()
        {
            return condition() ? NodeState.Success : NodeState.Failure;
        }
    }

    /// <summary>
    /// Action node - performs an action
    /// </summary>
    public class ActionNode : AINode
    {
        private System.Func<NodeState> action;

        public ActionNode(System.Func<NodeState> actionFunc)
        {
            action = actionFunc;
        }

        public override NodeState Evaluate()
        {
            return action();
        }
    }
}
