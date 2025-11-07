/**
 * IR-Battle - Input Handler
 * Manages mouse, keyboard, and touch input
 */

import { EventEmitter } from './utils.js';

export class InputManager extends EventEmitter {
    constructor(canvas, renderer) {
        super();

        this.canvas = canvas;
        this.renderer = renderer;

        // Mouse state
        this.mouse = {
            x: 0,
            y: 0,
            worldX: 0,
            worldY: 0,
            down: false,
            button: -1
        };

        // Keyboard state
        this.keys = {};

        // Camera control
        this.cameraMoveSpeed = 300; // pixels per second

        // Touch state
        this.touches = {};
        this.lastTouchDistance = 0;
        this.isPanning = false;
        this.lastPanPosition = { x: 0, y: 0 };
        this.touchStartTime = 0;
        this.touchStartPos = { x: 0, y: 0 };

        // Mobile button states
        this.mobileButtonStates = {
            up: false,
            down: false,
            left: false,
            right: false
        };

        // Setup event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: false });

        // Keyboard events
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Mobile control buttons
        this.setupMobileControls();
    }

    setupMobileControls() {
        // Fullscreen button
        const fullscreenBtn = document.getElementById('mobile-fullscreen');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.toggleFullscreen();
            });
        }
    }

    toggleFullscreen() {
        const elem = document.documentElement;

        if (!document.fullscreenElement &&
            !document.webkitFullscreenElement &&
            !document.mozFullScreenElement &&
            !document.msFullscreenElement) {
            // Enter fullscreen
            if (elem.requestFullscreen) {
                elem.requestFullscreen();
            } else if (elem.webkitRequestFullscreen) {
                elem.webkitRequestFullscreen();
            } else if (elem.mozRequestFullScreen) {
                elem.mozRequestFullScreen();
            } else if (elem.msRequestFullscreen) {
                elem.msRequestFullscreen();
            }

            // Add active class
            const btn = document.getElementById('mobile-fullscreen');
            if (btn) btn.classList.add('active');
        } else {
            // Exit fullscreen
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }

            // Remove active class
            const btn = document.getElementById('mobile-fullscreen');
            if (btn) btn.classList.remove('active');
        }
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;

        const worldPos = this.renderer.screenToWorld(this.mouse.x, this.mouse.y);
        this.mouse.worldX = worldPos.x;
        this.mouse.worldY = worldPos.y;

        this.emit('mousemove', { ...this.mouse });
    }

    handleMouseDown(e) {
        e.preventDefault();
        this.mouse.down = true;
        this.mouse.button = e.button;

        if (e.button === 0) { // Left click
            this.emit('leftclick', { x: this.mouse.worldX, y: this.mouse.worldY });
        } else if (e.button === 2) { // Right click
            this.emit('rightclick', { x: this.mouse.worldX, y: this.mouse.worldY });
        }
    }

    handleMouseUp(e) {
        this.mouse.down = false;
        this.mouse.button = -1;
    }

    handleWheel(e) {
        e.preventDefault();
        const delta = -Math.sign(e.deltaY);
        this.emit('zoom', { delta });
    }

    // Touch support
    handleTouchStart(e) {
        e.preventDefault();

        this.touchStartTime = Date.now();

        if (e.touches.length === 1) {
            // Single touch - potential tap or pan
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;

            this.touchStartPos = { x, y };
            this.lastPanPosition = { x, y };
            this.isPanning = false;
        } else if (e.touches.length === 2) {
            // Two finger touch - pinch to zoom
            this.lastTouchDistance = this.getTouchDistance(e.touches);
            this.isPanning = false;
        }
    }

    handleTouchMove(e) {
        e.preventDefault();

        if (e.touches.length === 1 && !this.isPanning) {
            // Check if we should start panning
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;

            const dx = x - this.touchStartPos.x;
            const dy = y - this.touchStartPos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // If moved more than 10 pixels, start panning
            if (distance > 10) {
                this.isPanning = true;
            }
        }

        if (e.touches.length === 1 && this.isPanning) {
            // Pan camera
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;

            const dx = x - this.lastPanPosition.x;
            const dy = y - this.lastPanPosition.y;

            this.renderer.moveCamera(dx, dy);

            this.lastPanPosition = { x, y };
        } else if (e.touches.length === 2) {
            // Pinch to zoom
            const currentDistance = this.getTouchDistance(e.touches);
            const delta = currentDistance - this.lastTouchDistance;

            if (Math.abs(delta) > 5) {
                this.emit('zoom', { delta: Math.sign(delta) * 0.5 });
                this.lastTouchDistance = currentDistance;
            }
        }
    }

    handleTouchEnd(e) {
        e.preventDefault();

        if (e.touches.length === 0 && !this.isPanning) {
            // It was a tap (not a pan)
            const touchDuration = Date.now() - this.touchStartTime;

            // Only register as click if touch was quick (less than 200ms)
            if (touchDuration < 200) {
                const rect = this.canvas.getBoundingClientRect();
                const x = this.touchStartPos.x;
                const y = this.touchStartPos.y;

                const worldPos = this.renderer.screenToWorld(x, y);
                this.emit('leftclick', { x: worldPos.x, y: worldPos.y });
            }
        }

        this.isPanning = false;
    }

    getTouchDistance(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    handleKeyDown(e) {
        this.keys[e.key.toLowerCase()] = true;

        // Emit specific key events
        if (e.key === 'Escape') {
            this.emit('escape');
        }
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    isKeyDown(key) {
        return this.keys[key.toLowerCase()] || false;
    }

    // Update camera based on WASD keys
    updateCameraMovement(deltaTime) {
        const speed = this.cameraMoveSpeed * (deltaTime / 1000);

        let dx = 0;
        let dy = 0;

        // Keyboard controls (desktop only)
        if (this.isKeyDown('w')) dy += speed;
        if (this.isKeyDown('s')) dy -= speed;
        if (this.isKeyDown('a')) dx += speed;
        if (this.isKeyDown('d')) dx -= speed;

        if (dx !== 0 || dy !== 0) {
            this.renderer.moveCamera(dx, dy);
            return true;
        }

        return false;
    }

    getMouseWorldPosition() {
        return {
            x: this.mouse.worldX,
            y: this.mouse.worldY
        };
    }
}
