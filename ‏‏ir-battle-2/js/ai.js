/**
 * IR-Battle - AI System
 * Controls AI opponent decision making and strategies
 */

import { TEAM } from './utils.js';
import { BehaviorTree, Selector, Sequence } from './behavior-tree.js';
import {
    // Conditions
    hasNeutralTowers,
    hasPowerAdvantage,
    isUnderAttack,
    hasWeakTowers,
    hasFewTowers,
    isInStrongPosition,
    hasEasyTargets,
    // Actions
    captureNeutralTower,
    defendAgainstAttack,
    reinforceWeakTower,
    attackWeakestEnemy,
    attackNearestEnemy,
    buildUpForces,
    // Factories
    createCondition,
    createAction
} from './ai-behaviors.js';

const AI_STRATEGY = {
    AGGRESSIVE: 'aggressive',
    DEFENSIVE: 'defensive',
    BALANCED: 'balanced'
};

const AI_DIFFICULTY = {
    EASY: { decisionInterval: 3000, name: 'קל' },
    MEDIUM: { decisionInterval: 2000, name: 'בינוני' },
    HARD: { decisionInterval: 1000, name: 'קשה' }
};

const AI_TYPE = {
    LEGACY: 'legacy',           // Original simple AI
    BEHAVIOR_TREE: 'tree'       // New behavior tree AI
};

export class AIController {
    constructor(team = TEAM.ENEMY, difficulty = 'MEDIUM', aiType = AI_TYPE.BEHAVIOR_TREE) {
        this.team = team;
        this.difficulty = AI_DIFFICULTY[difficulty];
        this.strategy = AI_STRATEGY.BALANCED;
        this.aiType = aiType;

        this.lastDecisionTime = Date.now();
        this.myTowers = [];
        this.enemyTowers = [];
        this.neutralTowers = [];

        // Initialize behavior tree if using new AI
        if (this.aiType === AI_TYPE.BEHAVIOR_TREE) {
            this.behaviorTree = this.createBehaviorTree();
        }
    }

    /**
     * Create the AI behavior tree
     * Priority order (using Selector - tries each until one succeeds):
     * 1. Defend if under attack
     * 2. Capture neutral towers if low on towers
     * 3. Attack aggressively if have power advantage
     * 4. Capture neutral towers (expansion)
     * 5. Reinforce weak towers
     * 6. Attack if in strong position
     * 7. Build up forces (wait/fallback)
     */
    createBehaviorTree() {
        const root = new Selector('AI Root');

        // 1. Emergency defense - if under attack, defend immediately
        const defendSequence = new Sequence('Defend Under Attack');
        defendSequence.addChild(createCondition('Is Under Attack?', isUnderAttack));
        defendSequence.addChild(createAction('Defend Against Attack', defendAgainstAttack));
        root.addChild(defendSequence);

        // 2. Early game expansion - capture neutrals if low on towers
        const earlyExpansion = new Sequence('Early Expansion');
        earlyExpansion.addChild(createCondition('Has Few Towers?', hasFewTowers));
        earlyExpansion.addChild(createCondition('Has Neutral Towers?', hasNeutralTowers));
        earlyExpansion.addChild(createAction('Capture Neutral Tower', captureNeutralTower));
        root.addChild(earlyExpansion);

        // 3. Aggressive assault - attack if have major advantage
        const aggressiveAssault = new Sequence('Aggressive Assault');
        aggressiveAssault.addChild(createCondition('Has Power Advantage?', hasPowerAdvantage));
        aggressiveAssault.addChild(createCondition('Has Easy Targets?', hasEasyTargets));
        aggressiveAssault.addChild(createAction('Attack Nearest Enemy', attackNearestEnemy));
        root.addChild(aggressiveAssault);

        // 4. Expansion - capture neutral towers
        const expansion = new Sequence('Expansion');
        expansion.addChild(createCondition('Has Neutral Towers?', hasNeutralTowers));
        expansion.addChild(createAction('Capture Neutral Tower', captureNeutralTower));
        root.addChild(expansion);

        // 5. Consolidation - reinforce weak positions
        const reinforcement = new Sequence('Reinforcement');
        reinforcement.addChild(createCondition('Has Weak Towers?', hasWeakTowers));
        reinforcement.addChild(createAction('Reinforce Weak Tower', reinforceWeakTower));
        root.addChild(reinforcement);

        // 6. Calculated attack - attack if in strong position
        const calculatedAttack = new Sequence('Calculated Attack');
        calculatedAttack.addChild(createCondition('Is In Strong Position?', isInStrongPosition));
        calculatedAttack.addChild(createAction('Attack Weakest Enemy', attackWeakestEnemy));
        root.addChild(calculatedAttack);

        // 7. Fallback - build up forces (essentially wait)
        root.addChild(createAction('Build Up Forces', buildUpForces));

        return new BehaviorTree(root);
    }

    update(towers, game) {
        const now = Date.now();

        // Make decisions at intervals based on difficulty
        if (now - this.lastDecisionTime >= this.difficulty.decisionInterval) {
            if (this.aiType === AI_TYPE.BEHAVIOR_TREE) {
                this.makeBehaviorTreeDecision(towers, game);
            } else {
                this.makeDecision(towers);
            }
            this.lastDecisionTime = now;
        }
    }

    /**
     * Make decision using behavior tree
     */
    makeBehaviorTreeDecision(towers, game) {
        if (!this.behaviorTree) return;

        // Prepare context for behavior tree
        const context = {
            towers: towers,
            aiTeam: this.team,
            game: game,
            units: game.unitManager ? game.unitManager.units : []
        };

        // Execute behavior tree
        this.behaviorTree.tick(context);
    }

    makeDecision(towers) {
        // Categorize towers
        this.updateTowerLists(towers);

        // No towers? Nothing to do
        if (this.myTowers.length === 0) return;

        // Evaluate and choose strategy
        this.evaluateStrategy();

        // Execute strategy
        this.executeStrategy();
    }

    updateTowerLists(towers) {
        this.myTowers = towers.filter(t => t.team === this.team);
        this.enemyTowers = towers.filter(t => t.team !== this.team && t.team !== TEAM.NEUTRAL);
        this.neutralTowers = towers.filter(t => t.team === TEAM.NEUTRAL);
    }

    evaluateStrategy() {
        const myPower = this.calculatePower(this.myTowers);
        const enemyPower = this.calculatePower(this.enemyTowers);

        // Choose strategy based on relative power
        if (myPower > enemyPower * 1.5) {
            this.strategy = AI_STRATEGY.AGGRESSIVE;
        } else if (myPower < enemyPower * 0.7) {
            this.strategy = AI_STRATEGY.DEFENSIVE;
        } else {
            this.strategy = AI_STRATEGY.BALANCED;
        }
    }

    calculatePower(towers) {
        return towers.reduce((sum, tower) => sum + tower.unitCount, 0);
    }

    executeStrategy() {
        switch (this.strategy) {
            case AI_STRATEGY.AGGRESSIVE:
                this.executeAggressiveStrategy();
                break;
            case AI_STRATEGY.DEFENSIVE:
                this.executeDefensiveStrategy();
                break;
            case AI_STRATEGY.BALANCED:
                this.executeBalancedStrategy();
                break;
        }
    }

    executeAggressiveStrategy() {
        // Attack weakest enemy with strongest tower
        if (this.enemyTowers.length === 0) return;

        const strongestTower = this.getStrongestTower(this.myTowers);
        const weakestEnemy = this.getWeakestTower(this.enemyTowers);

        if (!strongestTower || !weakestEnemy) return;

        // Only attack if we have advantage
        if (strongestTower.unitCount > weakestEnemy.unitCount + 5) {
            const unitsToSend = Math.floor(strongestTower.unitCount * 0.7);
            if (unitsToSend > 0) {
                return { from: strongestTower, to: weakestEnemy, count: unitsToSend };
            }
        }

        return null;
    }

    executeDefensiveStrategy() {
        // Reinforce weak towers
        if (this.myTowers.length <= 1) return null;

        const weakestTower = this.getWeakestTower(this.myTowers);
        const strongestTower = this.getStrongestTower(this.myTowers);

        if (!weakestTower || !strongestTower || weakestTower === strongestTower) return null;

        // Send reinforcements if strongest tower has enough units
        if (strongestTower.unitCount > 15) {
            const unitsToSend = Math.floor(strongestTower.unitCount * 0.3);
            return { from: strongestTower, to: weakestTower, count: unitsToSend };
        }

        return null;
    }

    executeBalancedStrategy() {
        // Prioritize neutral towers, then attack weak enemies

        // Try to capture neutral towers first
        if (this.neutralTowers.length > 0) {
            const nearestNeutral = this.getNearestTower(
                this.myTowers[0],
                this.neutralTowers
            );
            const strongestTower = this.getStrongestTower(this.myTowers);

            if (nearestNeutral && strongestTower) {
                const unitsNeeded = nearestNeutral.unitCount + 3;
                if (strongestTower.unitCount > unitsNeeded) {
                    return { from: strongestTower, to: nearestNeutral, count: unitsNeeded };
                }
            }
        }

        // If no neutral towers, attack enemy
        return this.executeAggressiveStrategy();
    }

    getStrongestTower(towers) {
        if (towers.length === 0) return null;
        return towers.reduce((strongest, tower) =>
            tower.unitCount > strongest.unitCount ? tower : strongest
        );
    }

    getWeakestTower(towers) {
        if (towers.length === 0) return null;
        return towers.reduce((weakest, tower) =>
            tower.unitCount < weakest.unitCount ? tower : weakest
        );
    }

    getNearestTower(fromTower, towers) {
        if (towers.length === 0 || !fromTower) return null;

        return towers.reduce((nearest, tower) => {
            const distToThis = fromTower.distanceTo(tower);
            const distToNearest = fromTower.distanceTo(nearest);
            return distToThis < distToNearest ? tower : nearest;
        });
    }

    // Execute the AI decision
    executeDecision(game) {
        const decision = this.executeStrategy();

        if (decision && decision.from && decision.to) {
            game.deployUnits(decision.from, decision.to, decision.count);
        }
    }
}

export { AI_STRATEGY, AI_DIFFICULTY, AI_TYPE };
