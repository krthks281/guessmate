/**
 * MascotAnimator - SVG Mascot Animation System
 * Handles loading and animating SVG mascots with various emotion states
 *
 * @version 1.0.0
 * @requires anime.js (optional, for smooth animations)
 */

(function(global, factory) {
    if (typeof exports === 'object' && typeof module !== 'undefined') {
        module.exports = factory();
    } else if (typeof define === 'function' && define.amd) {
        define(factory);
    } else {
        global = global || self;
        global.MascotAnimator = factory();
    }
}(this, function() {
    'use strict';

    /**
     * Animation state configurations
     */
    const STATE_CONFIGS = {
        idle: {
            bodyBounce: { duration: 2000, intensity: 2 },
            blink: { interval: 3000, duration: 150 },
            breathe: { duration: 3000, intensity: 1 }
        },
        thinking: {
            headTilt: { angle: 8, duration: 800 },
            eyesLookUp: { duration: 500 },
            handToChin: { duration: 600 }
        },
        excited: {
            jump: { height: 15, duration: 400 },
            armsUp: { duration: 300 },
            bounce: { duration: 200, count: 3 }
        },
        encouraging: {
            nod: { angle: 10, duration: 400, count: 2 },
            thumbsUp: { duration: 500 },
            smile: { duration: 300 }
        },
        worried: {
            shake: { intensity: 3, duration: 100, count: 4 },
            eyebrowsFurrow: { duration: 300 },
            mouthFrown: { duration: 300 }
        },
        sad: {
            slump: { intensity: 5, duration: 800 },
            headDrop: { angle: 15, duration: 600 },
            mouthSad: { duration: 400 }
        },
        celebrating: {
            jump: { height: 20, duration: 300 },
            spin: { angle: 360, duration: 800 },
            armsWave: { duration: 400, count: 3 }
        }
    };

    /**
     * Default mascot paths
     */
    const DEFAULT_MASCOT_PATHS = {
        default: 'mascots/default-mascot.svg',
        hockey: 'mascots/hockey-mascot.svg',
        football: 'mascots/football-mascot.svg',
        basketball: 'mascots/basketball-mascot.svg',
        soccer: 'mascots/soccer-mascot.svg'
    };

    /**
     * MascotAnimator Class
     */
    class MascotAnimator {
        constructor(containerSelector, options = {}) {
            this.container = typeof containerSelector === 'string' ?
                document.querySelector(containerSelector) : containerSelector;

            this.options = {
                mascotPaths: { ...DEFAULT_MASCOT_PATHS, ...options.mascotPaths },
                basePath: options.basePath || './',
                useAnime: options.useAnime !== false && typeof anime !== 'undefined'
            };

            this.currentMascot = null;
            this.currentMascotName = null;
            this.animationState = 'idle';
            this.animations = {};
            this.elements = {};
            this.isLoaded = false;
        }

        /**
         * Load a mascot by name
         */
        async loadMascot(mascotName) {
            if (!this.container) {
                console.warn('MascotAnimator: No container found');
                return false;
            }

            this.currentMascotName = mascotName;
            const path = this.options.mascotPaths[mascotName] ||
                        this.options.mascotPaths[mascotName.toLowerCase()] ||
                        this.options.mascotPaths.default;

            const fullPath = this.options.basePath + path;

            try {
                const response = await fetch(fullPath);
                if (!response.ok) {
                    throw new Error(`Failed to load mascot: ${response.status}`);
                }

                const svgText = await response.text();
                this.container.innerHTML = svgText;
                this.currentMascot = this.container.querySelector('svg');
                this.isLoaded = true;

                // Cache SVG element references
                this.cacheElements();

                // Start idle animation
                this.setState('idle');

                return true;
            } catch (error) {
                console.error('MascotAnimator: Failed to load mascot:', error);
                this.isLoaded = false;
                return false;
            }
        }

        /**
         * Load mascot from custom SVG string
         */
        loadFromSVG(svgString) {
            if (!this.container) return false;

            this.container.innerHTML = svgString;
            this.currentMascot = this.container.querySelector('svg');
            this.isLoaded = true;
            this.cacheElements();
            this.setState('idle');

            return true;
        }

        /**
         * Cache references to animatable SVG elements
         */
        cacheElements() {
            if (!this.currentMascot) return;

            this.elements = {
                mascot: this.currentMascot.querySelector('#mascot'),
                head: this.currentMascot.querySelector('#head'),
                body: this.currentMascot.querySelector('#body'),
                face: this.currentMascot.querySelector('#face'),
                eyes: this.currentMascot.querySelector('#eyes'),
                eyeLeft: this.currentMascot.querySelector('#eye-left'),
                eyeRight: this.currentMascot.querySelector('#eye-right'),
                pupilLeft: this.currentMascot.querySelector('#pupil-left'),
                pupilRight: this.currentMascot.querySelector('#pupil-right'),
                eyebrows: this.currentMascot.querySelector('#eyebrows'),
                eyebrowLeft: this.currentMascot.querySelector('#eyebrow-left'),
                eyebrowRight: this.currentMascot.querySelector('#eyebrow-right'),
                mouth: this.currentMascot.querySelector('#mouth'),
                mouthShape: this.currentMascot.querySelector('#mouth-shape'),
                cheeks: this.currentMascot.querySelector('#cheeks'),
                armLeft: this.currentMascot.querySelector('#arm-left'),
                armRight: this.currentMascot.querySelector('#arm-right'),
                legs: this.currentMascot.querySelector('#legs'),
                ball: this.currentMascot.querySelector('#ball'),
                stick: this.currentMascot.querySelector('#stick')
            };
        }

        /**
         * Set the animation state
         */
        setState(state) {
            if (this.animationState === state) return;

            this.stopAllAnimations();
            this.animationState = state;

            if (!this.isLoaded) return;

            switch (state) {
                case 'idle':
                    this.playIdleAnimation();
                    break;
                case 'thinking':
                    this.playThinkingAnimation();
                    break;
                case 'excited':
                    this.playExcitedAnimation();
                    break;
                case 'encouraging':
                    this.playEncouragingAnimation();
                    break;
                case 'worried':
                    this.playWorriedAnimation();
                    break;
                case 'sad':
                    this.playSadAnimation();
                    break;
                case 'celebrating':
                    this.playCelebratingAnimation();
                    break;
                case 'talking':
                    this.playTalkingAnimation();
                    break;
                default:
                    this.playIdleAnimation();
            }
        }

        /**
         * Stop all running animations
         */
        stopAllAnimations() {
            if (this.options.useAnime) {
                Object.values(this.animations).forEach(anim => {
                    if (anim && typeof anim.pause === 'function') {
                        anim.pause();
                    }
                });
            }

            this.animations = {};

            // Reset transforms
            if (this.elements) {
                Object.values(this.elements).forEach(el => {
                    if (el) {
                        el.style.transform = '';
                    }
                });
            }
        }

        /**
         * Idle animation - subtle breathing and occasional blinks
         */
        playIdleAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.idle;

            if (this.elements.body) {
                this.animations.breathe = anime({
                    targets: this.elements.body,
                    translateY: [-config.breathe.intensity, config.breathe.intensity],
                    duration: config.breathe.duration,
                    easing: 'easeInOutSine',
                    direction: 'alternate',
                    loop: true
                });
            }

            if (this.elements.head) {
                this.animations.headFloat = anime({
                    targets: this.elements.head,
                    translateY: [-1, 1],
                    rotate: [-1, 1],
                    duration: 2500,
                    easing: 'easeInOutSine',
                    direction: 'alternate',
                    loop: true
                });
            }

            this.startBlinking();
        }

        /**
         * Blinking animation
         */
        startBlinking() {
            if (!this.elements.eyeLeft || !this.elements.eyeRight || !this.options.useAnime) return;

            const blink = () => {
                if (this.animationState !== 'idle' && this.animationState !== 'thinking') return;

                anime({
                    targets: [this.elements.eyeLeft, this.elements.eyeRight],
                    scaleY: [1, 0.1, 1],
                    duration: 150,
                    easing: 'easeInOutQuad',
                    complete: () => {
                        const nextBlink = 2000 + Math.random() * 3000;
                        setTimeout(blink, nextBlink);
                    }
                });
            };

            setTimeout(blink, 1000 + Math.random() * 2000);
        }

        /**
         * Thinking animation
         */
        playThinkingAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.thinking;

            if (this.elements.head) {
                this.animations.headTilt = anime({
                    targets: this.elements.head,
                    rotate: config.headTilt.angle,
                    duration: config.headTilt.duration,
                    easing: 'easeOutBack'
                });
            }

            if (this.elements.pupilLeft && this.elements.pupilRight) {
                this.animations.eyesLook = anime({
                    targets: [this.elements.pupilLeft, this.elements.pupilRight],
                    translateY: -2,
                    duration: config.eyesLookUp.duration,
                    easing: 'easeOutQuad'
                });
            }

            this.startBlinking();
        }

        /**
         * Excited animation
         */
        playExcitedAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.excited;

            if (this.elements.mascot) {
                this.animations.jump = anime({
                    targets: this.elements.mascot,
                    translateY: [
                        { value: -config.jump.height, duration: config.jump.duration / 2, easing: 'easeOutQuad' },
                        { value: 0, duration: config.jump.duration / 2, easing: 'easeInQuad' }
                    ],
                    loop: 3
                });
            }

            if (this.elements.armLeft) {
                this.animations.armLeftUp = anime({
                    targets: this.elements.armLeft,
                    rotate: -30,
                    translateY: -10,
                    duration: config.armsUp.duration,
                    easing: 'easeOutBack'
                });
            }

            if (this.elements.armRight) {
                this.animations.armRightUp = anime({
                    targets: this.elements.armRight,
                    rotate: 30,
                    translateY: -10,
                    duration: config.armsUp.duration,
                    easing: 'easeOutBack'
                });
            }

            this.setMouthExpression('bigSmile');
            this.showCheeks();
        }

        /**
         * Encouraging animation
         */
        playEncouragingAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.encouraging;

            if (this.elements.head) {
                this.animations.nod = anime({
                    targets: this.elements.head,
                    rotate: [
                        { value: config.nod.angle, duration: config.nod.duration / 2 },
                        { value: -config.nod.angle / 2, duration: config.nod.duration / 2 },
                        { value: 0, duration: config.nod.duration / 2 }
                    ],
                    easing: 'easeInOutQuad',
                    loop: config.nod.count
                });
            }

            if (this.elements.armRight) {
                this.animations.thumbsUp = anime({
                    targets: this.elements.armRight,
                    rotate: -20,
                    translateY: -8,
                    duration: config.thumbsUp.duration,
                    easing: 'easeOutBack'
                });
            }

            this.setMouthExpression('smile');
        }

        /**
         * Worried animation
         */
        playWorriedAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.worried;

            if (this.elements.head) {
                this.animations.shake = anime({
                    targets: this.elements.head,
                    translateX: [
                        { value: -config.shake.intensity, duration: config.shake.duration },
                        { value: config.shake.intensity, duration: config.shake.duration },
                        { value: 0, duration: config.shake.duration }
                    ],
                    easing: 'easeInOutQuad',
                    loop: config.shake.count
                });
            }

            if (this.elements.eyebrowLeft) {
                anime({
                    targets: this.elements.eyebrowLeft,
                    rotate: 10,
                    translateY: 2,
                    duration: config.eyebrowsFurrow.duration,
                    easing: 'easeOutQuad'
                });
            }

            if (this.elements.eyebrowRight) {
                anime({
                    targets: this.elements.eyebrowRight,
                    rotate: -10,
                    translateY: 2,
                    duration: config.eyebrowsFurrow.duration,
                    easing: 'easeOutQuad'
                });
            }

            this.setMouthExpression('worried');
        }

        /**
         * Sad animation
         */
        playSadAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.sad;

            if (this.elements.body) {
                this.animations.slump = anime({
                    targets: this.elements.body,
                    translateY: config.slump.intensity,
                    duration: config.slump.duration,
                    easing: 'easeOutQuad'
                });
            }

            if (this.elements.head) {
                this.animations.headDrop = anime({
                    targets: this.elements.head,
                    rotate: config.headDrop.angle,
                    translateY: 5,
                    duration: config.headDrop.duration,
                    easing: 'easeOutQuad'
                });
            }

            this.setMouthExpression('sad');
        }

        /**
         * Celebrating animation
         */
        playCelebratingAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            const config = STATE_CONFIGS.celebrating;

            if (this.elements.mascot) {
                this.animations.celebrateJump = anime({
                    targets: this.elements.mascot,
                    translateY: [
                        { value: -config.jump.height, duration: config.jump.duration, easing: 'easeOutQuad' },
                        { value: 0, duration: config.jump.duration, easing: 'easeInQuad' }
                    ],
                    loop: true
                });
            }

            if (this.elements.armLeft) {
                this.animations.armLeftWave = anime({
                    targets: this.elements.armLeft,
                    rotate: [-40, -20],
                    duration: config.armsWave.duration,
                    direction: 'alternate',
                    loop: true,
                    easing: 'easeInOutQuad'
                });
            }

            if (this.elements.armRight) {
                this.animations.armRightWave = anime({
                    targets: this.elements.armRight,
                    rotate: [40, 20],
                    duration: config.armsWave.duration,
                    direction: 'alternate',
                    loop: true,
                    easing: 'easeInOutQuad'
                });
            }

            this.setMouthExpression('bigSmile');
            this.showCheeks();
        }

        /**
         * Talking animation
         */
        playTalkingAnimation() {
            if (!this.elements || !this.options.useAnime) return;

            if (this.elements.mouthShape) {
                this.animations.talking = anime({
                    targets: this.elements.mouthShape,
                    scaleY: [1, 1.3, 0.8, 1],
                    duration: 200,
                    loop: true,
                    easing: 'easeInOutQuad'
                });
            }

            if (this.elements.head) {
                this.animations.talkingHead = anime({
                    targets: this.elements.head,
                    rotate: [-2, 2],
                    translateY: [-1, 1],
                    duration: 400,
                    direction: 'alternate',
                    loop: true,
                    easing: 'easeInOutQuad'
                });
            }
        }

        /**
         * Set mouth expression
         */
        setMouthExpression(expression) {
            if (!this.elements.mouthShape || !this.options.useAnime) return;

            const mouthPaths = {
                neutral: 'M45 48 Q50 50 55 48',
                smile: 'M45 46 Q50 52 55 46',
                bigSmile: 'M43 44 Q50 54 57 44',
                sad: 'M45 50 Q50 46 55 50',
                worried: 'M45 49 Q50 47 55 49',
                open: 'M45 46 Q50 54 55 46'
            };

            if (mouthPaths[expression]) {
                anime({
                    targets: this.elements.mouthShape,
                    d: mouthPaths[expression],
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            }
        }

        /**
         * Show blushing cheeks
         */
        showCheeks(opacity = 0.6) {
            if (!this.elements.cheeks || !this.options.useAnime) return;

            anime({
                targets: this.elements.cheeks,
                opacity: opacity,
                duration: 300,
                easing: 'easeOutQuad'
            });
        }

        /**
         * Look at a specific direction
         */
        lookAt(direction) {
            if (!this.elements.pupilLeft || !this.elements.pupilRight || !this.options.useAnime) return;

            const offsets = {
                left: { x: -2, y: 0 },
                right: { x: 2, y: 0 },
                up: { x: 0, y: -2 },
                down: { x: 0, y: 2 },
                center: { x: 0, y: 0 }
            };

            const offset = offsets[direction] || offsets.center;

            anime({
                targets: [this.elements.pupilLeft, this.elements.pupilRight],
                translateX: offset.x,
                translateY: offset.y,
                duration: 200,
                easing: 'easeOutQuad'
            });
        }

        /**
         * Trigger a quick emotion reaction
         */
        react(emotion, duration = 2000) {
            this.setState(emotion);

            setTimeout(() => {
                if (this.animationState === emotion) {
                    this.setState('idle');
                }
            }, duration);
        }

        /**
         * Register custom mascot path
         */
        registerMascot(name, path) {
            this.options.mascotPaths[name] = path;
        }

        /**
         * Get current state
         */
        getState() {
            return this.animationState;
        }

        /**
         * Check if mascot is loaded
         */
        isReady() {
            return this.isLoaded;
        }

        /**
         * Destroy and cleanup
         */
        destroy() {
            this.stopAllAnimations();
            if (this.container) {
                this.container.innerHTML = '';
            }
            this.currentMascot = null;
            this.elements = {};
            this.isLoaded = false;
        }
    }

    // Expose state configs for customization
    MascotAnimator.STATE_CONFIGS = STATE_CONFIGS;
    MascotAnimator.DEFAULT_MASCOT_PATHS = DEFAULT_MASCOT_PATHS;

    return MascotAnimator;
}));
