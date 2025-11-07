/**
 * IR-Battle - Tower System
 * Manages tower behavior, unit generation, and capture mechanics
 */

import { TEAM, TOWER_TIER, Vector2, EventEmitter } from './utils.js';

export class Tower extends EventEmitter {
    constructor(x, y, team = TEAM.NEUTRAL, id) {
        super();

        this.id = id;
        this.position = new Vector2(x, y);
        this.team = team;
        this.tier = TOWER_TIER.TIER1;

        // Unit management
        this.unitCount = team === TEAM.NEUTRAL ? 10 : 20;
        this.maxUnits = 100;
        this.generationInterval = 2000; // ms
        this.lastGenerationTime = Date.now();

        // Upgrade costs
        this.upgradeCosts = {
            [TOWER_TIER.TIER1]: 100,
            [TOWER_TIER.TIER2]: 250
        };

        // Visual properties
        this.radius = 30;
        this.selected = false;

        // Animation
        this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update(deltaTime) {
        // Generate units over time if owned
        if (this.team !== TEAM.NEUTRAL) {
            const now = Date.now();
            if (now - this.lastGenerationTime >= this.getGenerationInterval()) {
                this.generateUnit();
                this.lastGenerationTime = now;
            }
        }

        // Update pulse animation
        this.pulsePhase += deltaTime * 0.002;
    }

    generateUnit() {
        if (this.unitCount < this.maxUnits) {
            this.unitCount++;
            this.emit('unitCountChanged', this.unitCount);
        }
    }

    deployUnits(targetTower, count = null) {
        // Deploy half units by default
        if (count === null) {
            count = Math.floor(this.unitCount / 2);
        }

        count = Math.min(count, this.unitCount);

        if (count <= 0) return [];

        this.unitCount -= count;
        this.emit('unitCountChanged', this.unitCount);
        this.emit('unitsDeployed', { target: targetTower, count });

        return count;
    }

    onUnitArrived(unit) {
        if (unit.team === this.team) {
            // Friendly unit - add to count
            this.addUnits(1);
        } else {
            // Enemy unit - battle
            if (this.unitCount > 0) {
                this.unitCount--;
                this.emit('unitCountChanged', this.unitCount);
                return true; // Unit destroyed
            } else {
                // Tower captured!
                this.capture(unit.team);
                return true;
            }
        }
        return false;
    }

    addUnits(count) {
        this.unitCount = Math.min(this.unitCount + count, this.maxUnits);
        this.emit('unitCountChanged', this.unitCount);
    }

    capture(newTeam) {
        const oldTeam = this.team;
        this.team = newTeam;
        this.unitCount = 1; // Start with 1 unit after capture
        this.emit('captured', { oldTeam, newTeam });
        this.emit('teamChanged', newTeam);
    }

    canUpgrade() {
        return this.tier < TOWER_TIER.TIER3;
    }

    getUpgradeCost() {
        return this.upgradeCosts[this.tier] || 0;
    }

    upgrade() {
        if (this.canUpgrade()) {
            this.tier++;
            this.emit('upgraded', this.tier);
            return true;
        }
        return false;
    }

    getGenerationInterval() {
        // Faster generation for higher tiers
        const multipliers = {
            [TOWER_TIER.TIER1]: 1.0,
            [TOWER_TIER.TIER2]: 0.66,
            [TOWER_TIER.TIER3]: 0.5
        };
        return this.generationInterval * multipliers[this.tier];
    }

    getGrowthTier() {
        // Tower growth tiers based on unit count
        if (this.unitCount < 7) return 1;
        if (this.unitCount < 15) return 2;
        if (this.unitCount < 30) return 3;
        if (this.unitCount < 45) return 4;
        if (this.unitCount < 100) return 5;
        return 6;
    }

    getMaxTargets() {
        // Number of towers you can send units to simultaneously
        const tier = this.getGrowthTier();
        return Math.min(tier, 5); // Maximum 5 targets
    }

    getVisualRadius() {
        // Base radius increases with growth tier
        const tier = this.getGrowthTier();
        const baseRadius = 25 + (tier * 5); // 30, 35, 40, 45, 50, 55

        // Pulse animation
        const pulse = Math.sin(this.pulsePhase) * 2;
        return baseRadius + pulse;
    }

    containsPoint(x, y) {
        const dx = x - this.position.x;
        const dy = y - this.position.y;
        const radius = this.getVisualRadius();
        return (dx * dx + dy * dy) <= (radius * radius);
    }

    distanceTo(tower) {
        return this.position.distance(tower.position);
    }

    // Serialize for saving
    serialize() {
        return {
            id: this.id,
            x: this.position.x,
            y: this.position.y,
            team: this.team,
            tier: this.tier,
            unitCount: this.unitCount
        };
    }

    // Deserialize from saved data
    static deserialize(data) {
        const tower = new Tower(data.x, data.y, data.team, data.id);
        tower.tier = data.tier;
        tower.unitCount = data.unitCount;
        return tower;
    }
}

// Tower configuration presets
export const TOWER_CONFIGS = {
    STANDARD: {
        maxUnits: 100,
        generationInterval: 2000,
        radius: 30
    },
    FAST: {
        maxUnits: 75,
        generationInterval: 1500,
        radius: 25
    },
    FORTRESS: {
        maxUnits: 150,
        generationInterval: 2500,
        radius: 40
    }
};
