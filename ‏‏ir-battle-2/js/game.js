/**
 * IR-Battle - Main Game Controller
 * Manages game state, game loop, and coordinates all systems
 */

import { TEAM, GAME_STATE, getTeamNameHebrew } from './utils.js';
import { Tower } from './tower.js';
import { UnitManager } from './unit.js';
import { AIController } from './ai.js';
import { Renderer } from './renderer.js';
import { InputManager } from './input.js';

class Game {
    constructor() {
        this.state = GAME_STATE.MENU;

        // Get canvas and UI elements
        this.canvas = document.getElementById('game-canvas');
        this.setupUI();

        // Initialize systems
        this.renderer = new Renderer(this.canvas);
        this.input = new InputManager(this.canvas, this.renderer);
        this.unitManager = new UnitManager();
        this.ai = new AIController(TEAM.ENEMY, 'MEDIUM');

        // Game state
        this.towers = [];
        this.selectedTower = null;
        this.playerResources = 100;

        // Timing
        this.lastFrameTime = Date.now();
        this.animationFrameId = null;

        // Setup input handlers
        this.setupInputHandlers();

        // Initialize game
        this.init();
    }

    setupUI() {
        // HUD elements
        this.ui = {
            playerResources: document.getElementById('player-resources'),
            playerTowers: document.getElementById('player-towers'),
            pauseBtn: document.getElementById('pause-btn'),
            restartBtn: document.getElementById('restart-btn'),
            instructions: document.getElementById('instructions'),
            closeInstructions: document.getElementById('close-instructions'),
            gameOver: document.getElementById('game-over'),
            gameOverTitle: document.getElementById('game-over-title'),
            gameOverMessage: document.getElementById('game-over-message'),
            playAgainBtn: document.getElementById('play-again-btn'),
            loading: document.getElementById('loading'),
            mobileHint: document.getElementById('mobile-action-hint'),
            mobileHintText: document.getElementById('mobile-hint-text')
        };

        // Button handlers
        this.ui.pauseBtn.addEventListener('click', () => this.togglePause());
        this.ui.restartBtn.addEventListener('click', () => this.restart());
        this.ui.closeInstructions.addEventListener('click', () => this.startGame());
        this.ui.playAgainBtn.addEventListener('click', () => this.restart());
    }

    setupInputHandlers() {
        // Left click - select tower OR deploy units (mobile-friendly)
        this.input.on('leftclick', ({ x, y }) => {
            const tower = this.getTowerAtPosition(x, y);

            if (!tower) {
                // Clicked on empty space - deselect
                this.deselectTower();
                return;
            }

            if (this.selectedTower) {
                // We have a selected tower
                if (tower === this.selectedTower) {
                    // Clicked on same tower - deselect
                    this.deselectTower();
                } else {
                    // Clicked on different tower - deploy units
                    this.deployUnits(this.selectedTower, tower);
                }
            } else {
                // No selected tower
                if (tower.team === TEAM.PLAYER) {
                    // Select player's tower
                    this.selectTower(tower);
                }
                // If it's not a player tower and nothing selected, do nothing
            }
        });

        // Right click - deploy units (desktop)
        this.input.on('rightclick', ({ x, y }) => {
            if (!this.selectedTower) return;

            const targetTower = this.getTowerAtPosition(x, y);
            if (targetTower && targetTower !== this.selectedTower) {
                this.deployUnits(this.selectedTower, targetTower);
            }
        });

        // Escape - deselect
        this.input.on('escape', () => {
            this.deselectTower();
        });
    }

    init() {
        // Create towers
        this.createTowers();

        // Calculate game bounds and set camera limits
        this.calculateGameBounds();

        // Center camera on game area
        this.centerCamera();

        // Hide loading screen after a short delay
        setTimeout(() => {
            this.ui.loading.classList.add('hidden');
        }, 500);
    }

    createTowers() {
        const centerX = this.renderer.width / 2;
        const centerY = this.renderer.height / 2;

        // Create towers in a strategic layout
        const towerPositions = [
            // Player towers (left side)
            { x: centerX - 300, y: centerY, team: TEAM.PLAYER },
            { x: centerX - 250, y: centerY - 150, team: TEAM.PLAYER },

            // Enemy towers (right side)
            { x: centerX + 300, y: centerY, team: TEAM.ENEMY },
            { x: centerX + 250, y: centerY + 150, team: TEAM.ENEMY },

            // Neutral towers (middle)
            { x: centerX, y: centerY - 100, team: TEAM.NEUTRAL },
            { x: centerX, y: centerY + 100, team: TEAM.NEUTRAL },
            { x: centerX - 100, y: centerY, team: TEAM.NEUTRAL },
            { x: centerX + 100, y: centerY, team: TEAM.NEUTRAL }
        ];

        towerPositions.forEach((pos, index) => {
            const tower = new Tower(pos.x, pos.y, pos.team, index);

            // Listen to tower events
            tower.on('unitsDeployed', ({ target, count }) => {
                this.unitManager.spawnUnitsFromTower(tower, target, count);
            });

            tower.on('captured', ({ oldTeam, newTeam }) => {
                this.onTowerCaptured(tower, oldTeam, newTeam);
            });

            this.towers.push(tower);
        });
    }

    startGame() {
        this.ui.instructions.classList.add('hidden');
        this.state = GAME_STATE.PLAYING;
        this.gameLoop();
    }

    gameLoop() {
        if (this.state !== GAME_STATE.PLAYING) return;

        const now = Date.now();
        const deltaTime = now - this.lastFrameTime;
        this.lastFrameTime = now;

        // Update
        this.update(deltaTime);

        // Render
        this.render();

        // Continue loop
        this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
    }

    update(deltaTime) {
        // Update camera movement
        this.input.updateCameraMovement(deltaTime);

        // Update towers
        this.towers.forEach(tower => tower.update(deltaTime));

        // Update units
        this.unitManager.update(deltaTime);

        // Update AI
        this.ai.update(this.towers, this);

        // Execute decision (only for legacy AI, behavior tree executes immediately)
        if (this.ai.aiType === 'legacy') {
            this.ai.executeDecision(this);
        }

        // Update UI
        this.updateUI();

        // Check win/loss conditions
        this.checkGameOver();
    }

    render() {
        // Clear screen
        this.renderer.clear();

        // Draw grid
        this.renderer.drawGrid();

        // Draw connections for selected tower
        if (this.selectedTower) {
            this.towers.forEach(tower => {
                if (tower !== this.selectedTower) {
                    this.renderer.drawConnection(this.selectedTower, tower, 0.5);
                }
            });
        }

        // Draw units FIRST (under towers, so they don't hide tower numbers)
        this.unitManager.getAllUnits().forEach(unit => {
            this.renderer.drawUnit(unit);
        });

        // Draw towers LAST (over units, so tower numbers are always visible)
        this.towers.forEach(tower => {
            this.renderer.drawTower(tower);
        });
    }

    deployUnits(fromTower, toTower, count = null) {
        const deployed = fromTower.deployUnits(toTower, count);
        if (deployed > 0) {
            // Units are spawned via tower's event

            // Show mobile success hint
            if (this.ui.mobileHint && this.ui.mobileHintText) {
                this.ui.mobileHintText.textContent = `✅ נשלחו ${deployed} יחידות!`;
                this.ui.mobileHint.classList.remove('hidden');

                // Auto-hide after 2 seconds
                setTimeout(() => {
                    this.ui.mobileHint.classList.add('hidden');
                }, 2000);
            }
        }
    }

    selectTower(tower) {
        // Deselect previous
        if (this.selectedTower) {
            this.selectedTower.selected = false;
        }

        this.selectedTower = tower;
        tower.selected = true;

        // Show mobile hint
        if (this.ui.mobileHint && this.ui.mobileHintText) {
            this.ui.mobileHintText.textContent = '🎯 לחץ על מגדל אחר לשליחת יחידות';
            this.ui.mobileHint.classList.remove('hidden');

            // Auto-hide after 3 seconds
            setTimeout(() => {
                if (this.selectedTower) {
                    this.ui.mobileHint.classList.add('hidden');
                }
            }, 3000);
        }
    }

    deselectTower() {
        if (this.selectedTower) {
            this.selectedTower.selected = false;
            this.selectedTower = null;
        }

        // Hide mobile hint
        if (this.ui.mobileHint) {
            this.ui.mobileHint.classList.add('hidden');
        }
    }

    getTowerAtPosition(x, y) {
        return this.towers.find(tower => tower.containsPoint(x, y));
    }

    onTowerCaptured(tower, oldTeam, newTeam) {
        console.log(`Tower ${tower.id} captured: ${oldTeam} → ${newTeam}`);

        // Check if player lost all towers
        if (oldTeam === TEAM.PLAYER) {
            const playerTowers = this.towers.filter(t => t.team === TEAM.PLAYER);
            if (playerTowers.length === 0) {
                this.gameOver(false);
            }
        }

        // Check if enemy lost all towers
        if (oldTeam === TEAM.ENEMY) {
            const enemyTowers = this.towers.filter(t => t.team === TEAM.ENEMY);
            if (enemyTowers.length === 0) {
                this.gameOver(true);
            }
        }
    }

    checkGameOver() {
        const playerTowers = this.towers.filter(t => t.team === TEAM.PLAYER);
        const enemyTowers = this.towers.filter(t => t.team === TEAM.ENEMY);

        if (playerTowers.length === 0 && this.state === GAME_STATE.PLAYING) {
            this.gameOver(false);
        } else if (enemyTowers.length === 0 && this.state === GAME_STATE.PLAYING) {
            this.gameOver(true);
        }
    }

    gameOver(victory) {
        this.state = victory ? GAME_STATE.VICTORY : GAME_STATE.DEFEAT;

        // Show game over screen
        this.ui.gameOverTitle.textContent = victory ? '🎉 ניצחון!' : '😞 הפסד';
        this.ui.gameOverMessage.textContent = victory
            ? 'כל הכבוד! כבשת את כל המגדלים של האויב!'
            : 'האויב כבש את כל המגדלים שלך. נסה שוב!';

        this.ui.gameOver.classList.remove('hidden');
    }

    togglePause() {
        if (this.state === GAME_STATE.PLAYING) {
            this.state = GAME_STATE.PAUSED;
            this.ui.pauseBtn.textContent = '▶ המשך';
        } else if (this.state === GAME_STATE.PAUSED) {
            this.state = GAME_STATE.PLAYING;
            this.ui.pauseBtn.textContent = '⏸ השהה';
            this.lastFrameTime = Date.now();
            this.gameLoop();
        }
    }

    restart() {
        // Reset game state
        this.state = GAME_STATE.MENU;

        // Clear existing data
        this.towers = [];
        this.unitManager.clear();
        this.selectedTower = null;
        this.playerResources = 100;

        // Hide overlays
        this.ui.gameOver.classList.add('hidden');

        // Recreate game
        this.init();
        this.startGame();
    }

    calculateGameBounds() {
        // Calculate bounds of all towers
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        this.towers.forEach(t => {
            const radius = t.getVisualRadius ? t.getVisualRadius() : t.radius;
            minX = Math.min(minX, t.position.x - radius);
            maxX = Math.max(maxX, t.position.x + radius);
            minY = Math.min(minY, t.position.y - radius);
            maxY = Math.max(maxY, t.position.y + radius);
        });

        // Minimal padding - just enough for visual breathing room
        const padding = 30;

        // Store game bounds for camera limits and visual border
        this.gameBounds = {
            minX: minX - padding,
            maxX: maxX + padding,
            minY: minY - padding,
            maxY: maxY + padding
        };

        // Set camera bounds in renderer
        this.renderer.setGameBounds(this.gameBounds);
    }

    centerCamera() {
        // Use already calculated game bounds
        const { minX, maxX, minY, maxY } = this.gameBounds;

        // Calculate required width and height in world coordinates
        const requiredWidth = maxX - minX;
        const requiredHeight = maxY - minY;

        // Reserve space for HUD and controls - differentiate between portrait and landscape
        const isMobile = 'ontouchstart' in window;
        const isPortrait = window.innerHeight > window.innerWidth;

        let hudHeight, controlsHeight;
        if (isMobile) {
            if (isPortrait) {
                // Portrait: HUD is tall (flex-column), controls at bottom
                hudHeight = 140;
                controlsHeight = 80;
            } else {
                // Landscape: HUD is short (flex-row), controls at side
                hudHeight = 50;
                controlsHeight = 0;
            }
        } else {
            // Desktop
            hudHeight = 80;
            controlsHeight = 0;
        }

        const availableHeight = this.renderer.height - hudHeight - controlsHeight;
        const availableWidth = this.renderer.width;

        // Calculate zoom to fill the screen completely (no margins)
        const zoomX = availableWidth / requiredWidth;
        const zoomY = availableHeight / requiredHeight;
        const zoom = Math.min(zoomX, zoomY); // Fill screen, allow zoom in if needed

        // Calculate the center point of game bounds in world coordinates
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        // Calculate camera position to center the play area perfectly
        // Position so that the center of the game bounds appears in the center of available viewport
        const viewportCenterY = hudHeight + availableHeight / 2;

        const camX = this.renderer.width / 2 - centerX * zoom;
        const camY = viewportCenterY - centerY * zoom;

        this.renderer.setCamera(camX, camY, zoom);
    }

    updateUI() {
        // Update resource display
        this.ui.playerResources.textContent = this.playerResources;

        // Update tower count
        const playerTowerCount = this.towers.filter(t => t.team === TEAM.PLAYER).length;
        this.ui.playerTowers.textContent = playerTowerCount;
    }
}

// Start game when page loads
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    window.game = game; // For debugging
});
