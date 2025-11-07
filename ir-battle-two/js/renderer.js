/**
 * IR-Battle - Renderer
 * Handles all game rendering using Canvas API
 */

import { TEAM, TEAM_COLORS, TEAM_COLORS_LIGHT, formatNumber } from './utils.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        // Camera
        this.camera = {
            x: 0,
            y: 0,
            zoom: 1
        };

        // Game bounds (will be set by game)
        this.gameBounds = null;

        // Setup canvas size
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Grid properties
        this.gridSize = 50;
        this.gridColor = 'rgba(255, 255, 255, 0.05)';
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.scale(dpr, dpr);

        this.width = rect.width;
        this.height = rect.height;
    }

    clear() {
        this.ctx.fillStyle = '#0a0e27';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    // Apply camera transform
    applyCameraTransform() {
        this.ctx.save();
        this.ctx.translate(this.camera.x, this.camera.y);
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
    }

    // Remove camera transform
    removeCameraTransform() {
        this.ctx.restore();
    }

    drawGrid() {
        this.applyCameraTransform();

        if (this.gameBounds) {
            // Draw game area background (slightly lighter than outer space)
            this.ctx.fillStyle = 'rgba(15, 20, 40, 0.8)';
            this.ctx.fillRect(
                this.gameBounds.minX,
                this.gameBounds.minY,
                this.gameBounds.maxX - this.gameBounds.minX,
                this.gameBounds.maxY - this.gameBounds.minY
            );

            // Draw grid only within game bounds
            this.ctx.strokeStyle = this.gridColor;
            this.ctx.lineWidth = 1 / this.camera.zoom;

            const startX = Math.ceil(this.gameBounds.minX / this.gridSize) * this.gridSize;
            const startY = Math.ceil(this.gameBounds.minY / this.gridSize) * this.gridSize;
            const endX = Math.floor(this.gameBounds.maxX / this.gridSize) * this.gridSize;
            const endY = Math.floor(this.gameBounds.maxY / this.gridSize) * this.gridSize;

            // Vertical lines
            for (let x = startX; x <= endX; x += this.gridSize) {
                this.ctx.beginPath();
                this.ctx.moveTo(x, this.gameBounds.minY);
                this.ctx.lineTo(x, this.gameBounds.maxY);
                this.ctx.stroke();
            }

            // Horizontal lines
            for (let y = startY; y <= endY; y += this.gridSize) {
                this.ctx.beginPath();
                this.ctx.moveTo(this.gameBounds.minX, y);
                this.ctx.lineTo(this.gameBounds.maxX, y);
                this.ctx.stroke();
            }

            // Draw game area border
            this.ctx.strokeStyle = 'rgba(100, 150, 255, 0.4)';
            this.ctx.lineWidth = 3 / this.camera.zoom;
            this.ctx.strokeRect(
                this.gameBounds.minX,
                this.gameBounds.minY,
                this.gameBounds.maxX - this.gameBounds.minX,
                this.gameBounds.maxY - this.gameBounds.minY
            );

            // Draw outer glow for border
            this.ctx.strokeStyle = 'rgba(100, 150, 255, 0.15)';
            this.ctx.lineWidth = 8 / this.camera.zoom;
            this.ctx.strokeRect(
                this.gameBounds.minX,
                this.gameBounds.minY,
                this.gameBounds.maxX - this.gameBounds.minX,
                this.gameBounds.maxY - this.gameBounds.minY
            );
        }

        this.removeCameraTransform();
    }

    drawTower(tower) {
        this.applyCameraTransform();

        const x = tower.position.x;
        const y = tower.position.y;
        const radius = tower.getVisualRadius();

        // Enhanced shadow - elliptical for depth
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        this.ctx.save();
        this.ctx.translate(x + 2, y + 4);
        this.ctx.scale(1, 0.3);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();

        // Enhanced gradient with 3 color stops
        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );

        // Define enhanced color schemes
        const colorSchemes = {
            'player': {
                light: '#7FE87F',
                mid: '#4CAF50',
                dark: '#2E7D32',
                border: '#1B5E20'
            },
            'enemy': {
                light: '#FF9999',
                mid: '#F44336',
                dark: '#C62828',
                border: '#8B0000'
            },
            'neutral': {
                light: '#BDBDBD',
                mid: '#9E9E9E',
                dark: '#616161',
                border: '#424242'
            }
        };

        const scheme = colorSchemes[tower.team];
        gradient.addColorStop(0, scheme.light);
        gradient.addColorStop(0.7, scheme.mid);
        gradient.addColorStop(1, scheme.dark);

        // Draw main tower circle
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Enhanced border
        this.ctx.strokeStyle = tower.selected ? '#FFD700' : scheme.border;
        this.ctx.lineWidth = tower.selected ? 3 : 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.stroke();

        // Inner depth circle
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 0.85, 0, Math.PI * 2);
        this.ctx.stroke();

        // Top highlight (ellipse) - positioned higher to avoid text overlap
        const highlightGradient = this.ctx.createRadialGradient(
            x - radius * 0.15, y - radius * 0.5, 0,
            x - radius * 0.15, y - radius * 0.5, radius * 0.5
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        this.ctx.fillStyle = highlightGradient;
        this.ctx.save();
        this.ctx.translate(x, y - radius * 0.5);
        this.ctx.scale(1.1, 0.5);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, radius * 0.45, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();

        // Tier 3 special pulse animation
        if (tower.tier === 3) {
            const pulsePhase = (Date.now() % 2000) / 2000;
            const pulseAlpha = Math.sin(pulsePhase * Math.PI * 2) * 0.3 + 0.4;
            const pulseRadius = radius + 5 + (Math.sin(pulsePhase * Math.PI * 2) * 10);

            this.ctx.strokeStyle = `rgba(255, 235, 59, ${pulseAlpha})`;
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.arc(x, y, pulseRadius, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        // Selection glow
        if (tower.selected) {
            this.ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
            this.ctx.lineWidth = 6;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
            this.ctx.stroke();

            this.ctx.strokeStyle = 'rgba(255, 215, 0, 0.2)';
            this.ctx.lineWidth = 12;
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius + 8, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        // Tier indicator (concentric circles)
        if (tower.tier > 1) {
            for (let i = 1; i < tower.tier; i++) {
                this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(x, y, radius - (i * 8), 0, Math.PI * 2);
                this.ctx.stroke();
            }
        }

        // Unit count text with enhanced styling
        const fontSize = Math.max(Math.floor(radius * 0.6), 16);
        this.ctx.font = `bold ${fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Multi-layer shadow for maximum visibility
        // Outer dark shadow
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.lineWidth = 5;
        this.ctx.strokeText(formatNumber(tower.unitCount), x, y);

        // Inner colored stroke
        this.ctx.strokeStyle = scheme.dark;
        this.ctx.lineWidth = 3;
        this.ctx.strokeText(formatNumber(tower.unitCount), x, y);

        // Bright white text
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillText(formatNumber(tower.unitCount), x, y);

        // Tower ID (small text below) with better visibility
        this.ctx.font = '11px Arial';
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.strokeText(`#${tower.id + 1}`, x, y + radius + 14);

        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        this.ctx.fillText(`#${tower.id + 1}`, x, y + radius + 14);

        // Tier 3 crown indicator
        if (tower.tier === 3) {
            this.ctx.font = '20px Arial';
            this.ctx.fillText('👑', x, y - radius - 12);
        }

        this.removeCameraTransform();
    }

    drawUnit(unit) {
        this.applyCameraTransform();

        const x = unit.position.x;
        const y = unit.position.y;

        // Unit shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.beginPath();
        this.ctx.arc(x + 1, y + 1, unit.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Unit body
        this.ctx.fillStyle = TEAM_COLORS[unit.team];
        this.ctx.beginPath();
        this.ctx.arc(x, y, unit.radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Unit border
        this.ctx.strokeStyle = TEAM_COLORS_LIGHT[unit.team];
        this.ctx.lineWidth = 1;
        this.ctx.stroke();

        this.removeCameraTransform();
    }

    drawConnection(from, to, progress = 1) {
        this.applyCameraTransform();

        const x1 = from.position.x;
        const y1 = from.position.y;
        const x2 = to.position.x;
        const y2 = to.position.y;

        // Draw line
        this.ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 * progress})`;
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        this.removeCameraTransform();
    }

    drawParticle(particle) {
        this.applyCameraTransform();

        const x = particle.position.x;
        const y = particle.position.y;

        this.ctx.fillStyle = particle.color;
        this.ctx.globalAlpha = particle.alpha;
        this.ctx.beginPath();
        this.ctx.arc(x, y, particle.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1;

        this.removeCameraTransform();
    }

    // Screen to world coordinates
    screenToWorld(screenX, screenY) {
        return {
            x: (screenX - this.camera.x) / this.camera.zoom,
            y: (screenY - this.camera.y) / this.camera.zoom
        };
    }

    // World to screen coordinates
    worldToScreen(worldX, worldY) {
        return {
            x: worldX * this.camera.zoom + this.camera.x,
            y: worldY * this.camera.zoom + this.camera.y
        };
    }

    // Set game bounds (called by game)
    setGameBounds(bounds) {
        this.gameBounds = bounds;
    }

    // Clamp camera position to stay within game bounds
    clampCamera() {
        if (!this.gameBounds) return;

        // Calculate the visible world area at current zoom
        const visibleWorldWidth = this.width / this.camera.zoom;
        const visibleWorldHeight = this.height / this.camera.zoom;

        // Calculate game world size
        const gameWorldWidth = this.gameBounds.maxX - this.gameBounds.minX;
        const gameWorldHeight = this.gameBounds.maxY - this.gameBounds.minY;

        // If the visible area is larger than the game area, center it
        if (visibleWorldWidth >= gameWorldWidth) {
            // Center horizontally
            const centerX = (this.gameBounds.minX + this.gameBounds.maxX) / 2;
            this.camera.x = this.width / 2 - centerX * this.camera.zoom;
        } else {
            // Clamp to prevent showing area outside game bounds
            const minCamX = this.width - this.gameBounds.maxX * this.camera.zoom;
            const maxCamX = -this.gameBounds.minX * this.camera.zoom;
            this.camera.x = Math.max(minCamX, Math.min(maxCamX, this.camera.x));
        }

        if (visibleWorldHeight >= gameWorldHeight) {
            // Center vertically
            const centerY = (this.gameBounds.minY + this.gameBounds.maxY) / 2;
            this.camera.y = this.height / 2 - centerY * this.camera.zoom;
        } else {
            // Clamp to prevent showing area outside game bounds
            const minCamY = this.height - this.gameBounds.maxY * this.camera.zoom;
            const maxCamY = -this.gameBounds.minY * this.camera.zoom;
            this.camera.y = Math.max(minCamY, Math.min(maxCamY, this.camera.y));
        }
    }

    // Set camera position
    setCamera(x, y, zoom = 1) {
        this.camera.x = x;
        this.camera.y = y;
        this.camera.zoom = zoom;
        this.clampCamera();
    }

    // Move camera
    moveCamera(dx, dy) {
        this.camera.x += dx;
        this.camera.y += dy;
        this.clampCamera();
    }

    // Get camera center in world coordinates
    getCameraCenter() {
        return {
            x: (this.width / 2 - this.camera.x) / this.camera.zoom,
            y: (this.height / 2 - this.camera.y) / this.camera.zoom
        };
    }
}
