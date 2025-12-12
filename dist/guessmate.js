/**
 * Guessmate - Interactive Game Companion
 * A standalone, customizable mascot companion for web games and applications
 *
 * @version 1.0.0
 * @author Karthikeyan Saravanan
 * @license MIT
 */

(function(global, factory) {
    // UMD pattern for compatibility with various module systems
    if (typeof exports === 'object' && typeof module !== 'undefined') {
        module.exports = factory();
    } else if (typeof define === 'function' && define.amd) {
        define(factory);
    } else {
        global = global || self;
        global.Guessmate = factory();
    }
}(this, function() {
    'use strict';

    /**
     * Default configuration
     */
    const DEFAULT_CONFIG = {
        // Appearance
        theme: 'default',
        position: 'bottom-left',
        size: 'medium',

        // Mascot settings
        mascot: 'default',
        mascotPath: './mascots/',

        // Speech bubble
        speechBubble: {
            enabled: true,
            typingAnimation: true,
            typingSpeed: 30,
            autoHide: true,
            autoHideDelay: 3000
        },

        // Behavior
        idleWalk: true,
        walkSpeed: 2000,
        walkRange: { min: 5, max: 20 },

        // Animations
        animations: {
            enabled: true,
            emotionDuration: 2000
        },

        // Custom messages
        messages: {
            greeting: 'Hello! Let\'s play!',
            encouragement: ['Keep going!', 'You can do it!', 'Nice try!'],
            success: ['Amazing!', 'You got it!', 'Brilliant!'],
            failure: ['Don\'t give up!', 'Try again!', 'You\'ll get it next time!']
        }
    };

    /**
     * Emotion states with their characteristics
     */
    const EMOTIONS = {
        neutral: { color: '#6b7280', icon: '😊' },
        excited: { color: '#10b981', icon: '🎉' },
        encouraging: { color: '#3b82f6', icon: '💪' },
        thinking: { color: '#8b5cf6', icon: '🤔' },
        worried: { color: '#f59e0b', icon: '😟' },
        sad: { color: '#ef4444', icon: '😢' },
        celebrating: { color: '#10b981', icon: '🏆' }
    };

    /**
     * Main Guessmate Class
     */
    class Guessmate {
        constructor(options = {}) {
            this.config = this.mergeConfig(DEFAULT_CONFIG, options);
            this.element = null;
            this.speechBubble = null;
            this.character = null;
            this.mascotAnimator = null;
            this.isVisible = false;
            this.currentEmotion = 'neutral';
            this.isWalking = false;
            this.walkTimeout = null;
            this.speechTimeout = null;
            this.typingInterval = null;

            // Callbacks
            this.onEmotionChange = options.onEmotionChange || null;
            this.onSpeech = options.onSpeech || null;
            this.onClick = options.onClick || null;

            // Initialize if container is provided
            if (options.container) {
                this.mount(options.container);
            }
        }

        /**
         * Deep merge configuration objects
         */
        mergeConfig(defaults, overrides) {
            const result = { ...defaults };
            for (const key in overrides) {
                if (overrides.hasOwnProperty(key)) {
                    if (typeof overrides[key] === 'object' && !Array.isArray(overrides[key]) && overrides[key] !== null) {
                        result[key] = this.mergeConfig(defaults[key] || {}, overrides[key]);
                    } else {
                        result[key] = overrides[key];
                    }
                }
            }
            return result;
        }

        /**
         * Mount Guessmate to a container or the body
         */
        mount(container = null) {
            this.container = container ?
                (typeof container === 'string' ? document.querySelector(container) : container) :
                document.body;

            this.create();
            this.isVisible = true;

            // Initialize mascot animator if available
            if (window.MascotAnimator) {
                this.mascotAnimator = new MascotAnimator('#guessmate-mascot-container');
                this.mascotAnimator.loadMascot(this.config.mascot);
            }

            // Start idle behavior
            if (this.config.idleWalk) {
                this.startIdleWalk();
            }

            return this;
        }

        /**
         * Create the DOM structure
         */
        create() {
            // Create main container
            this.element = document.createElement('div');
            this.element.className = `guessmate guessmate-${this.config.position} guessmate-${this.config.size}`;
            this.element.id = 'guessmate';

            // Create speech bubble
            const speechHTML = this.config.speechBubble.enabled ? `
                <div class="guessmate-speech" id="guessmate-speech">
                    <div class="speech-bubble">
                        <div class="speech-text-container">
                            <span class="speech-text"></span>
                        </div>
                        <div class="speech-tail"></div>
                    </div>
                </div>
            ` : '';

            // Create mascot container
            const mascotHTML = `
                <div class="guessmate-mascot-wrapper" id="guessmate-char">
                    <div class="guessmate-mascot-container" id="guessmate-mascot-container">
                        <!-- Mascot SVG will be loaded here -->
                    </div>
                </div>
            `;

            this.element.innerHTML = speechHTML + mascotHTML;
            this.container.appendChild(this.element);

            // Cache references
            this.speechBubble = this.element.querySelector('.guessmate-speech');
            this.character = this.element.querySelector('#guessmate-char');

            // Bind events
            this.bindEvents();
        }

        /**
         * Bind event listeners
         */
        bindEvents() {
            if (this.character) {
                this.character.addEventListener('click', () => {
                    if (this.onClick) {
                        this.onClick(this);
                    }
                    this.react('excited');
                });
            }
        }

        /**
         * Show a message in the speech bubble
         */
        say(message, duration = null, emotion = null) {
            if (!this.speechBubble) return this;

            const speechText = this.speechBubble.querySelector('.speech-text');
            if (!speechText) return this;

            // Clear existing timeouts
            this.clearTimers();

            // Set emotion if provided
            if (emotion) {
                this.setEmotion(emotion);
            }

            // Show speech bubble
            this.speechBubble.classList.add('visible');

            // Typing animation
            if (this.config.speechBubble.typingAnimation) {
                this.typeMessage(speechText, message);
            } else {
                speechText.textContent = message;
            }

            // Trigger mascot talking animation
            if (this.mascotAnimator) {
                this.mascotAnimator.setState('talking');
            }

            // Callback
            if (this.onSpeech) {
                this.onSpeech(message, emotion);
            }

            // Auto-hide
            const hideDelay = duration || this.config.speechBubble.autoHideDelay;
            if (this.config.speechBubble.autoHide && hideDelay > 0) {
                this.speechTimeout = setTimeout(() => {
                    this.hideSpeech();
                }, hideDelay);
            }

            return this;
        }

        /**
         * Type message with animation
         */
        typeMessage(element, message) {
            element.textContent = '';
            let index = 0;

            this.typingInterval = setInterval(() => {
                if (index < message.length) {
                    element.textContent += message[index];
                    index++;
                } else {
                    clearInterval(this.typingInterval);
                    this.typingInterval = null;

                    // Return to idle after typing
                    if (this.mascotAnimator) {
                        setTimeout(() => {
                            this.mascotAnimator.setState('idle');
                        }, 500);
                    }
                }
            }, this.config.speechBubble.typingSpeed);
        }

        /**
         * Hide the speech bubble
         */
        hideSpeech() {
            if (this.speechBubble) {
                this.speechBubble.classList.remove('visible');
            }

            if (this.mascotAnimator) {
                this.mascotAnimator.setState('idle');
            }

            return this;
        }

        /**
         * Set the current emotion
         */
        setEmotion(emotion) {
            if (!EMOTIONS[emotion]) {
                console.warn(`Unknown emotion: ${emotion}`);
                return this;
            }

            const previousEmotion = this.currentEmotion;
            this.currentEmotion = emotion;

            // Update speech bubble styling
            if (this.speechBubble) {
                // Remove previous emotion class
                this.speechBubble.classList.remove(`emotion-${previousEmotion}`);
                // Add new emotion class
                this.speechBubble.classList.add(`emotion-${emotion}`);
            }

            // Update mascot animation state
            if (this.mascotAnimator) {
                this.mascotAnimator.setState(emotion);
            }

            // Callback
            if (this.onEmotionChange) {
                this.onEmotionChange(emotion, previousEmotion);
            }

            return this;
        }

        /**
         * Trigger a temporary emotion reaction
         */
        react(emotion, duration = null) {
            const reactionDuration = duration || this.config.animations.emotionDuration;
            const previousEmotion = this.currentEmotion;

            this.setEmotion(emotion);

            setTimeout(() => {
                this.setEmotion(previousEmotion);
            }, reactionDuration);

            return this;
        }

        /**
         * Show encouragement message
         */
        encourage() {
            const messages = this.config.messages.encouragement;
            const message = messages[Math.floor(Math.random() * messages.length)];
            return this.say(message, 2500, 'encouraging');
        }

        /**
         * Show success message
         */
        celebrate(message = null) {
            const messages = this.config.messages.success;
            const text = message || messages[Math.floor(Math.random() * messages.length)];
            return this.say(text, 3000, 'celebrating');
        }

        /**
         * Show failure/comfort message
         */
        comfort(message = null) {
            const messages = this.config.messages.failure;
            const text = message || messages[Math.floor(Math.random() * messages.length)];
            return this.say(text, 3000, 'sad');
        }

        /**
         * Greet the user
         */
        greet(name = null) {
            let message = this.config.messages.greeting;
            if (name) {
                message = `Hello, ${name}! ${message}`;
            }
            return this.say(message, 3000, 'excited');
        }

        /**
         * Start idle walking animation
         */
        startIdleWalk() {
            if (!this.config.idleWalk || this.isWalking) return;

            const walk = () => {
                if (!this.isVisible) return;

                const range = this.config.walkRange;
                const newPosition = range.min + Math.random() * (range.max - range.min);

                if (this.element) {
                    this.element.style.left = `${newPosition}%`;
                }

                this.walkTimeout = setTimeout(walk, this.config.walkSpeed + Math.random() * 2000);
            };

            this.isWalking = true;
            walk();
        }

        /**
         * Stop idle walking
         */
        stopIdleWalk() {
            this.isWalking = false;
            if (this.walkTimeout) {
                clearTimeout(this.walkTimeout);
                this.walkTimeout = null;
            }
        }

        /**
         * Clear all timers
         */
        clearTimers() {
            if (this.speechTimeout) {
                clearTimeout(this.speechTimeout);
                this.speechTimeout = null;
            }
            if (this.typingInterval) {
                clearInterval(this.typingInterval);
                this.typingInterval = null;
            }
        }

        /**
         * Show the guessmate
         */
        show() {
            if (this.element) {
                this.element.style.display = '';
                this.isVisible = true;
            }
            return this;
        }

        /**
         * Hide the guessmate
         */
        hide() {
            if (this.element) {
                this.element.style.display = 'none';
                this.isVisible = false;
            }
            return this;
        }

        /**
         * Change the mascot
         */
        setMascot(mascotName) {
            this.config.mascot = mascotName;
            if (this.mascotAnimator) {
                this.mascotAnimator.loadMascot(mascotName);
            }
            return this;
        }

        /**
         * Update configuration
         */
        updateConfig(newConfig) {
            this.config = this.mergeConfig(this.config, newConfig);
            return this;
        }

        /**
         * Destroy the guessmate instance
         */
        destroy() {
            this.clearTimers();
            this.stopIdleWalk();

            if (this.element && this.element.parentNode) {
                this.element.parentNode.removeChild(this.element);
            }

            this.element = null;
            this.speechBubble = null;
            this.character = null;
            this.mascotAnimator = null;
            this.isVisible = false;
        }

        /**
         * Get available emotions
         */
        static get emotions() {
            return Object.keys(EMOTIONS);
        }

        /**
         * Get emotion info
         */
        static getEmotionInfo(emotion) {
            return EMOTIONS[emotion] || null;
        }
    }

    // Expose utilities
    Guessmate.EMOTIONS = EMOTIONS;
    Guessmate.DEFAULT_CONFIG = DEFAULT_CONFIG;
    Guessmate.version = '1.0.0';

    return Guessmate;
}));
