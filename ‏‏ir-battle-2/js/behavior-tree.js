/**
 * IR-Battle - Behavior Tree System
 * A modular AI system based on behavior trees
 */

// Behavior tree node status
export const NodeStatus = {
    SUCCESS: 'success',
    FAILURE: 'failure',
    RUNNING: 'running'
};

// ============================================================================
// BASE NODES
// ============================================================================

/**
 * Base class for all behavior tree nodes
 */
export class BehaviorNode {
    constructor(name = 'Node') {
        this.name = name;
        this.blackboard = null; // Shared data storage
    }

    /**
     * Execute this node
     * @param {Object} context - Game context (towers, game instance, etc.)
     * @returns {string} NodeStatus
     */
    tick(context) {
        throw new Error('tick() must be implemented by subclass');
    }

    setBlackboard(blackboard) {
        this.blackboard = blackboard;
    }
}

// ============================================================================
// COMPOSITE NODES (have multiple children)
// ============================================================================

/**
 * Selector node - tries children until one succeeds (OR logic)
 * Returns SUCCESS if any child succeeds
 * Returns FAILURE if all children fail
 */
export class Selector extends BehaviorNode {
    constructor(name = 'Selector', children = []) {
        super(name);
        this.children = children;
    }

    tick(context) {
        for (const child of this.children) {
            const status = child.tick(context);

            if (status === NodeStatus.SUCCESS) {
                return NodeStatus.SUCCESS;
            }

            if (status === NodeStatus.RUNNING) {
                return NodeStatus.RUNNING;
            }
        }

        return NodeStatus.FAILURE;
    }

    addChild(child) {
        this.children.push(child);
        if (this.blackboard) {
            child.setBlackboard(this.blackboard);
        }
        return this;
    }

    setBlackboard(blackboard) {
        super.setBlackboard(blackboard);
        this.children.forEach(child => child.setBlackboard(blackboard));
    }
}

/**
 * Sequence node - tries children until one fails (AND logic)
 * Returns SUCCESS if all children succeed
 * Returns FAILURE if any child fails
 */
export class Sequence extends BehaviorNode {
    constructor(name = 'Sequence', children = []) {
        super(name);
        this.children = children;
    }

    tick(context) {
        for (const child of this.children) {
            const status = child.tick(context);

            if (status === NodeStatus.FAILURE) {
                return NodeStatus.FAILURE;
            }

            if (status === NodeStatus.RUNNING) {
                return NodeStatus.RUNNING;
            }
        }

        return NodeStatus.SUCCESS;
    }

    addChild(child) {
        this.children.push(child);
        if (this.blackboard) {
            child.setBlackboard(this.blackboard);
        }
        return this;
    }

    setBlackboard(blackboard) {
        super.setBlackboard(blackboard);
        this.children.forEach(child => child.setBlackboard(blackboard));
    }
}

// ============================================================================
// DECORATOR NODES (have single child, modify behavior)
// ============================================================================

/**
 * Inverter node - inverts child's result
 * SUCCESS -> FAILURE
 * FAILURE -> SUCCESS
 * RUNNING -> RUNNING
 */
export class Inverter extends BehaviorNode {
    constructor(name = 'Inverter', child = null) {
        super(name);
        this.child = child;
    }

    tick(context) {
        if (!this.child) return NodeStatus.FAILURE;

        const status = this.child.tick(context);

        if (status === NodeStatus.SUCCESS) {
            return NodeStatus.FAILURE;
        }
        if (status === NodeStatus.FAILURE) {
            return NodeStatus.SUCCESS;
        }
        return NodeStatus.RUNNING;
    }

    setBlackboard(blackboard) {
        super.setBlackboard(blackboard);
        if (this.child) {
            this.child.setBlackboard(blackboard);
        }
    }
}

/**
 * Succeeder node - always returns SUCCESS regardless of child result
 */
export class Succeeder extends BehaviorNode {
    constructor(name = 'Succeeder', child = null) {
        super(name);
        this.child = child;
    }

    tick(context) {
        if (!this.child) return NodeStatus.SUCCESS;
        this.child.tick(context);
        return NodeStatus.SUCCESS;
    }

    setBlackboard(blackboard) {
        super.setBlackboard(blackboard);
        if (this.child) {
            this.child.setBlackboard(blackboard);
        }
    }
}

/**
 * Repeater node - repeats child N times or until failure
 */
export class Repeater extends BehaviorNode {
    constructor(name = 'Repeater', child = null, maxRepeats = -1) {
        super(name);
        this.child = child;
        this.maxRepeats = maxRepeats; // -1 = infinite
        this.currentRepeat = 0;
    }

    tick(context) {
        if (!this.child) return NodeStatus.FAILURE;

        while (this.maxRepeats === -1 || this.currentRepeat < this.maxRepeats) {
            const status = this.child.tick(context);

            if (status === NodeStatus.RUNNING) {
                return NodeStatus.RUNNING;
            }

            if (status === NodeStatus.FAILURE) {
                this.currentRepeat = 0;
                return NodeStatus.FAILURE;
            }

            this.currentRepeat++;
        }

        this.currentRepeat = 0;
        return NodeStatus.SUCCESS;
    }

    setBlackboard(blackboard) {
        super.setBlackboard(blackboard);
        if (this.child) {
            this.child.setBlackboard(blackboard);
        }
    }
}

// ============================================================================
// LEAF NODES (actual conditions and actions)
// ============================================================================

/**
 * Condition node - evaluates a condition function
 */
export class Condition extends BehaviorNode {
    constructor(name = 'Condition', conditionFn = null) {
        super(name);
        this.conditionFn = conditionFn;
    }

    tick(context) {
        if (!this.conditionFn) return NodeStatus.FAILURE;

        const result = this.conditionFn(context, this.blackboard);
        return result ? NodeStatus.SUCCESS : NodeStatus.FAILURE;
    }
}

/**
 * Action node - performs an action
 */
export class Action extends BehaviorNode {
    constructor(name = 'Action', actionFn = null) {
        super(name);
        this.actionFn = actionFn;
    }

    tick(context) {
        if (!this.actionFn) return NodeStatus.FAILURE;

        const result = this.actionFn(context, this.blackboard);

        // Action can return boolean or NodeStatus
        if (typeof result === 'boolean') {
            return result ? NodeStatus.SUCCESS : NodeStatus.FAILURE;
        }

        return result || NodeStatus.SUCCESS;
    }
}

// ============================================================================
// BLACKBOARD (shared memory for the tree)
// ============================================================================

/**
 * Blackboard - shared data storage for the behavior tree
 */
export class Blackboard {
    constructor() {
        this.data = new Map();
    }

    set(key, value) {
        this.data.set(key, value);
    }

    get(key, defaultValue = null) {
        return this.data.has(key) ? this.data.get(key) : defaultValue;
    }

    has(key) {
        return this.data.has(key);
    }

    delete(key) {
        this.data.delete(key);
    }

    clear() {
        this.data.clear();
    }

    // Store calculated data that might be reused
    setCache(key, value) {
        this.set(`_cache_${key}`, value);
    }

    getCache(key) {
        return this.get(`_cache_${key}`);
    }

    clearCache() {
        const cacheKeys = Array.from(this.data.keys()).filter(k => k.startsWith('_cache_'));
        cacheKeys.forEach(k => this.delete(k));
    }
}

// ============================================================================
// BEHAVIOR TREE (main controller)
// ============================================================================

/**
 * BehaviorTree - manages the execution of the behavior tree
 */
export class BehaviorTree {
    constructor(rootNode = null) {
        this.root = rootNode;
        this.blackboard = new Blackboard();

        if (this.root) {
            this.root.setBlackboard(this.blackboard);
        }
    }

    setRoot(node) {
        this.root = node;
        if (this.root) {
            this.root.setBlackboard(this.blackboard);
        }
    }

    tick(context) {
        if (!this.root) {
            console.warn('BehaviorTree: No root node set');
            return NodeStatus.FAILURE;
        }

        // Clear cache before each tick
        this.blackboard.clearCache();

        return this.root.tick(context);
    }

    getBlackboard() {
        return this.blackboard;
    }
}
