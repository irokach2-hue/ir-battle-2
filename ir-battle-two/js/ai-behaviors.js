/**
 * IR-Battle - AI Behaviors
 * Specific conditions and actions for the game AI
 */

import { TEAM } from './utils.js';
import { Condition, Action } from './behavior-tree.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Categorize towers by team
 */
export function categorizeTowers(towers, aiTeam) {
    return {
        myTowers: towers.filter(t => t.team === aiTeam),
        enemyTowers: towers.filter(t => t.team !== aiTeam && t.team !== TEAM.NEUTRAL),
        neutralTowers: towers.filter(t => t.team === TEAM.NEUTRAL)
    };
}

/**
 * Calculate total power (unit count) of tower array
 */
export function calculatePower(towers) {
    return towers.reduce((sum, tower) => sum + tower.unitCount, 0);
}

/**
 * Get strongest tower from array
 */
export function getStrongestTower(towers) {
    if (towers.length === 0) return null;
    return towers.reduce((strongest, tower) =>
        tower.unitCount > strongest.unitCount ? tower : strongest
    );
}

/**
 * Get weakest tower from array
 */
export function getWeakestTower(towers) {
    if (towers.length === 0) return null;
    return towers.reduce((weakest, tower) =>
        tower.unitCount < weakest.unitCount ? tower : weakest
    );
}

/**
 * Get nearest tower to a given tower
 */
export function getNearestTower(fromTower, targetTowers) {
    if (targetTowers.length === 0 || !fromTower) return null;

    return targetTowers.reduce((nearest, tower) => {
        const distToThis = fromTower.distanceTo(tower);
        const distToNearest = fromTower.distanceTo(nearest);
        return distToThis < distToNearest ? tower : nearest;
    });
}

/**
 * Detect incoming attacks by checking units in flight
 */
export function detectIncomingThreats(context, aiTeam) {
    const { units } = context;
    const threats = [];

    if (!units || units.length === 0) return threats;

    // Check all units that are targeting AI towers
    for (const unit of units) {
        // Only consider enemy units
        if (unit.team === aiTeam) continue;

        // Check if the target is an AI tower
        if (unit.targetTower && unit.targetTower.team === aiTeam) {
            // Calculate distance to target
            const distToTarget = unit.position.distance(unit.targetTower.position);

            // Count units heading to this tower
            const existingThreat = threats.find(t => t.tower === unit.targetTower);
            if (existingThreat) {
                existingThreat.incomingUnits++;
            } else {
                threats.push({
                    tower: unit.targetTower,
                    incomingUnits: 1,
                    estimatedArrival: distToTarget / 80 // 80 pixels/sec (unit speed)
                });
            }
        }
    }

    return threats;
}

/**
 * Calculate if a tower can defend against an attack
 */
export function canDefendAgainst(tower, incomingUnits) {
    // Tower needs more units than incoming to survive
    return tower.unitCount > incomingUnits;
}

// ============================================================================
// CONDITION FUNCTIONS
// ============================================================================

/**
 * Check if there are neutral towers available
 */
export function hasNeutralTowers(context, blackboard) {
    const towers = categorizeTowers(context.towers, context.aiTeam);
    blackboard.setCache('categorizedTowers', towers);
    return towers.neutralTowers.length > 0;
}

/**
 * Check if AI has significant power advantage
 */
export function hasPowerAdvantage(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
        blackboard.setCache('categorizedTowers', towers);
    }

    const myPower = calculatePower(towers.myTowers);
    const enemyPower = calculatePower(towers.enemyTowers);

    blackboard.setCache('myPower', myPower);
    blackboard.setCache('enemyPower', enemyPower);

    return myPower > enemyPower * 1.5;
}

/**
 * Check if AI is under attack
 */
export function isUnderAttack(context, blackboard) {
    const threats = detectIncomingThreats(context, context.aiTeam);
    blackboard.setCache('threats', threats);

    // Consider under attack if any tower is threatened
    return threats.length > 0;
}

/**
 * Check if AI has weak towers that need reinforcement
 */
export function hasWeakTowers(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
        blackboard.setCache('categorizedTowers', towers);
    }

    if (towers.myTowers.length === 0) return false;

    const weakestTower = getWeakestTower(towers.myTowers);
    const averagePower = calculatePower(towers.myTowers) / towers.myTowers.length;

    // Consider weak if below 60% of average
    return weakestTower.unitCount < averagePower * 0.6;
}

/**
 * Check if AI has resources to upgrade
 */
export function canAffordUpgrade(context, blackboard) {
    // For now, just check if we have resources
    // TODO: Implement when resource system is active
    return false; // Disabled for now
}

/**
 * Check if AI has few towers (vulnerable)
 */
export function hasFewTowers(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
        blackboard.setCache('categorizedTowers', towers);
    }

    return towers.myTowers.length <= 2;
}

/**
 * Check if AI is in a strong position
 */
export function isInStrongPosition(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
        blackboard.setCache('categorizedTowers', towers);
    }

    // Strong if: more towers than enemy AND decent total power
    const myPower = calculatePower(towers.myTowers);
    const enemyPower = calculatePower(towers.enemyTowers);

    return towers.myTowers.length > towers.enemyTowers.length && myPower > enemyPower;
}

/**
 * Check if there are easy targets (weak enemy towers)
 */
export function hasEasyTargets(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
        blackboard.setCache('categorizedTowers', towers);
    }

    if (towers.enemyTowers.length === 0) return false;

    const strongestMine = getStrongestTower(towers.myTowers);
    const weakestEnemy = getWeakestTower(towers.enemyTowers);

    if (!strongestMine || !weakestEnemy) return false;

    // Easy target if we have 2x their units
    return strongestMine.unitCount > weakestEnemy.unitCount * 2;
}

// ============================================================================
// ACTION FUNCTIONS
// ============================================================================

/**
 * Capture a neutral tower
 */
export function captureNeutralTower(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
    }

    if (towers.neutralTowers.length === 0 || towers.myTowers.length === 0) {
        return false;
    }

    const strongestTower = getStrongestTower(towers.myTowers);
    const nearestNeutral = getNearestTower(strongestTower, towers.neutralTowers);

    if (!nearestNeutral || !strongestTower) return false;

    // Send enough units to capture + buffer
    const unitsNeeded = nearestNeutral.unitCount + 5;

    if (strongestTower.unitCount > unitsNeeded) {
        context.game.deployUnits(strongestTower, nearestNeutral, unitsNeeded);
        return true;
    }

    return false;
}

/**
 * Defend against incoming attack
 */
export function defendAgainstAttack(context, blackboard) {
    const threats = blackboard.getCache('threats');
    if (!threats || threats.length === 0) return false;

    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
    }

    // Sort threats by urgency (soonest arrival first)
    threats.sort((a, b) => a.estimatedArrival - b.estimatedArrival);

    // Try to defend the most urgent threat
    const mostUrgentThreat = threats[0];

    // Check if tower can defend itself
    if (canDefendAgainst(mostUrgentThreat.tower, mostUrgentThreat.incomingUnits)) {
        return false; // No need to defend, tower is strong enough
    }

    // Find nearest friendly tower to send reinforcements
    const otherTowers = towers.myTowers.filter(t => t !== mostUrgentThreat.tower);
    if (otherTowers.length === 0) return false;

    const reinforcementTower = getNearestTower(mostUrgentThreat.tower, otherTowers);

    if (!reinforcementTower) return false;

    // Send reinforcements
    const unitsNeeded = mostUrgentThreat.incomingUnits - mostUrgentThreat.tower.unitCount + 5;
    const unitsToSend = Math.min(
        Math.floor(reinforcementTower.unitCount * 0.5),
        unitsNeeded
    );

    if (unitsToSend > 0) {
        context.game.deployUnits(reinforcementTower, mostUrgentThreat.tower, unitsToSend);
        return true;
    }

    return false;
}

/**
 * Reinforce weak tower
 */
export function reinforceWeakTower(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
    }

    if (towers.myTowers.length <= 1) return false;

    const weakestTower = getWeakestTower(towers.myTowers);
    const strongestTower = getStrongestTower(towers.myTowers);

    if (!weakestTower || !strongestTower || weakestTower === strongestTower) {
        return false;
    }

    // Only reinforce if strongest has plenty of units
    if (strongestTower.unitCount > 20) {
        const unitsToSend = Math.floor(strongestTower.unitCount * 0.3);
        context.game.deployUnits(strongestTower, weakestTower, unitsToSend);
        return true;
    }

    return false;
}

/**
 * Attack weakest enemy tower
 */
export function attackWeakestEnemy(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
    }

    if (towers.enemyTowers.length === 0 || towers.myTowers.length === 0) {
        return false;
    }

    const strongestTower = getStrongestTower(towers.myTowers);
    const weakestEnemy = getWeakestTower(towers.enemyTowers);

    if (!strongestTower || !weakestEnemy) return false;

    // Only attack if we have advantage
    const unitsNeeded = weakestEnemy.unitCount + 8;

    if (strongestTower.unitCount > unitsNeeded) {
        context.game.deployUnits(strongestTower, weakestEnemy, unitsNeeded);
        return true;
    }

    return false;
}

/**
 * Attack nearest enemy (aggressive)
 */
export function attackNearestEnemy(context, blackboard) {
    let towers = blackboard.getCache('categorizedTowers');
    if (!towers) {
        towers = categorizeTowers(context.towers, context.aiTeam);
    }

    if (towers.enemyTowers.length === 0 || towers.myTowers.length === 0) {
        return false;
    }

    const strongestTower = getStrongestTower(towers.myTowers);
    const nearestEnemy = getNearestTower(strongestTower, towers.enemyTowers);

    if (!strongestTower || !nearestEnemy) return false;

    // More aggressive - send 70% of units
    const unitsToSend = Math.floor(strongestTower.unitCount * 0.7);

    if (unitsToSend > nearestEnemy.unitCount) {
        context.game.deployUnits(strongestTower, nearestEnemy, unitsToSend);
        return true;
    }

    return false;
}

/**
 * Build up forces (do nothing, let units accumulate)
 */
export function buildUpForces(context, blackboard) {
    // This is essentially a "wait" action
    // Return success to indicate the AI chose to wait
    return true;
}

/**
 * Upgrade a tower (when resources are available)
 */
export function upgradeTower(context, blackboard) {
    // TODO: Implement when upgrade system is active
    return false; // Disabled for now
}

// ============================================================================
// BEHAVIOR FACTORIES (create condition/action nodes easily)
// ============================================================================

export function createCondition(name, conditionFn) {
    return new Condition(name, conditionFn);
}

export function createAction(name, actionFn) {
    return new Action(name, actionFn);
}
