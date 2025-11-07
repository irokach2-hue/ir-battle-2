/**
 * IR-Battle - Utility Functions
 * Helper functions and constants used throughout the game
 */

// Game Constants
export const TEAM = {
    NEUTRAL: 'neutral',
    PLAYER: 'player',
    ENEMY: 'enemy'
};

export const GAME_STATE = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    VICTORY: 'victory',
    DEFEAT: 'defeat'
};

export const TOWER_TIER = {
    TIER1: 1,
    TIER2: 2,
    TIER3: 3
};

// Team Colors
export const TEAM_COLORS = {
    [TEAM.PLAYER]: '#4CAF50',      // Green
    [TEAM.ENEMY]: '#F44336',       // Red
    [TEAM.NEUTRAL]: '#9E9E9E'      // Gray
};

export const TEAM_COLORS_LIGHT = {
    [TEAM.PLAYER]: '#81C784',
    [TEAM.ENEMY]: '#E57373',
    [TEAM.NEUTRAL]: '#BDBDBD'
};

// Helper Functions
export function distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

export function lerp(start, end, t) {
    return start + (end - start) * t;
}

export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

export function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

export function randomInt(min, max) {
    return Math.floor(randomRange(min, max + 1));
}

// Vector operations
export class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(v) {
        return new Vector2(this.x + v.x, this.y + v.y);
    }

    subtract(v) {
        return new Vector2(this.x - v.x, this.y - v.y);
    }

    multiply(scalar) {
        return new Vector2(this.x * scalar, this.y * scalar);
    }

    divide(scalar) {
        return new Vector2(this.x / scalar, this.y / scalar);
    }

    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    normalize() {
        const mag = this.magnitude();
        if (mag === 0) return new Vector2(0, 0);
        return this.divide(mag);
    }

    distance(v) {
        return distance(this.x, this.y, v.x, v.y);
    }

    clone() {
        return new Vector2(this.x, this.y);
    }
}

// Event Emitter for game events
export class EventEmitter {
    constructor() {
        this.events = {};
    }

    on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(callback);
    }

    off(event, callback) {
        if (!this.events[event]) return;
        this.events[event] = this.events[event].filter(cb => cb !== callback);
    }

    emit(event, data) {
        if (!this.events[event]) return;
        this.events[event].forEach(callback => callback(data));
    }
}

// Format numbers for display
export function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return Math.floor(num).toString();
}

// Get team name in Hebrew
export function getTeamNameHebrew(team) {
    switch(team) {
        case TEAM.PLAYER: return 'שחקן';
        case TEAM.ENEMY: return 'אויב';
        case TEAM.NEUTRAL: return 'ניטרלי';
        default: return 'לא ידוע';
    }
}

// Check if point is inside circle
export function pointInCircle(px, py, cx, cy, radius) {
    return distance(px, py, cx, cy) <= radius;
}

// Get angle between two points
export function angleBetween(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1);
}

// Simple easing functions
export const Easing = {
    linear: t => t,
    easeInQuad: t => t * t,
    easeOutQuad: t => t * (2 - t),
    easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeInCubic: t => t * t * t,
    easeOutCubic: t => (--t) * t * t + 1
};
