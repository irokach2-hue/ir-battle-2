/**
 * IR-Battle - Unit System
 * Manages unit movement, combat, and behavior
 */

import { TEAM, Vector2, distance } from './utils.js';

export class Unit {
    constructor(x, y, team, targetTower) {
        this.position = new Vector2(x, y);
        this.team = team;
        this.targetTower = targetTower;

        // Movement
        this.speed = 80; // pixels per second
        this.velocity = new Vector2(0, 0);

        // Visual
        this.radius = 5;
        this.alive = true;

        // Combat
        this.hasReachedTarget = false;
    }

    update(deltaTime) {
        if (!this.alive || !this.targetTower) return;

        // Move towards target
        const target = this.targetTower.position;
        const direction = target.subtract(this.position).normalize();

        // Update velocity
        this.velocity = direction.multiply(this.speed);

        // Update position
        const movement = this.velocity.multiply(deltaTime / 1000);
        this.position = this.position.add(movement);

        // Check if reached target
        const distToTarget = this.position.distance(target);

        // Get the tower's visual radius (accounting for growth)
        const towerRadius = this.targetTower.getVisualRadius
            ? this.targetTower.getVisualRadius()
            : this.targetTower.radius;

        // Disappear slightly before reaching the tower to avoid visual clutter
        // Units vanish just as they approach the tower edge
        const disappearDistance = towerRadius + 15;

        if (distToTarget < disappearDistance) {
            this.reachTarget();
        }
    }

    reachTarget() {
        if (this.hasReachedTarget) return;

        this.hasReachedTarget = true;
        const destroyed = this.targetTower.onUnitArrived(this);

        if (destroyed) {
            this.destroy();
        }
    }

    destroy() {
        this.alive = false;
    }

    // Check collision with another unit
    checkCollision(otherUnit) {
        if (!this.alive || !otherUnit.alive) return false;
        if (this.team === otherUnit.team) return false;

        const dist = this.position.distance(otherUnit.position);
        return dist < (this.radius + otherUnit.radius);
    }

    // Resolve collision (both units destroy each other)
    resolveCollision(otherUnit) {
        this.destroy();
        otherUnit.destroy();
    }
}

export class UnitManager {
    constructor() {
        this.units = [];
        this.nextId = 0;
    }

    createUnit(x, y, team, targetTower) {
        const unit = new Unit(x, y, team, targetTower);
        unit.id = this.nextId++;
        this.units.push(unit);
        return unit;
    }

    spawnUnitsFromTower(fromTower, toTower, count) {
        const spawnedUnits = [];

        for (let i = 0; i < count; i++) {
            // Spawn units in a circle around the tower
            const angle = (Math.PI * 2 * i) / count;
            const spawnRadius = fromTower.radius + 10;
            const x = fromTower.position.x + Math.cos(angle) * spawnRadius;
            const y = fromTower.position.y + Math.sin(angle) * spawnRadius;

            const unit = this.createUnit(x, y, fromTower.team, toTower);
            spawnedUnits.push(unit);
        }

        return spawnedUnits;
    }

    update(deltaTime) {
        // Update all units
        this.units.forEach(unit => unit.update(deltaTime));

        // Check unit-to-unit collisions
        for (let i = 0; i < this.units.length; i++) {
            for (let j = i + 1; j < this.units.length; j++) {
                const unit1 = this.units[i];
                const unit2 = this.units[j];

                if (unit1.checkCollision(unit2)) {
                    unit1.resolveCollision(unit2);
                }
            }
        }

        // Remove dead units
        this.units = this.units.filter(unit => unit.alive);
    }

    getUnitsByTeam(team) {
        return this.units.filter(unit => unit.team === team);
    }

    getAllUnits() {
        return this.units;
    }

    getUnitCount() {
        return this.units.length;
    }

    getUnitCountByTeam(team) {
        return this.getUnitsByTeam(team).length;
    }

    clear() {
        this.units = [];
    }
}
