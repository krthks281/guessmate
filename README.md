# Guessmate

An interactive game companion with customizable mascots, speech bubbles, and emotion animations. Perfect for adding a friendly assistant to your web games, educational apps, or any interactive web experience.

![Guessmate Demo](https://via.placeholder.com/600x300?text=Guessmate+Demo)

## Features

- **Customizable Mascots** - Built-in SVG mascots or use your own
- **Speech Bubbles** - Typing animation, auto-hide, emotion-based styling
- **Emotion System** - 7 emotion states with smooth animations
- **Responsive** - Works on desktop and mobile
- **Lightweight** - No required dependencies (anime.js optional for smooth animations)
- **Framework Agnostic** - Works with vanilla JS, React, Vue, Angular, etc.
- **Accessible** - Supports reduced motion, keyboard navigation, and high contrast
- **Dark Mode** - Automatic theme detection

## Installation

### NPM

```bash
npm install guessmate
```

### CDN

```html
<!-- CSS -->
<link rel="stylesheet" href="https://unpkg.com/guessmate/dist/guessmate.min.css">

<!-- JavaScript -->
<script src="https://unpkg.com/guessmate/dist/guessmate.min.js"></script>

<!-- Optional: anime.js for smooth animations -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js"></script>
```

### Manual Download

Download the files from the `dist/` folder and include them in your project.

## Quick Start

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="guessmate.min.css">
</head>
<body>
    <script src="anime.min.js"></script>
    <script src="guessmate.min.js"></script>
    <script>
        // Create a new Guessmate instance
        const buddy = new Guessmate({
            position: 'bottom-left',
            mascot: 'default'
        });

        // Mount to the page
        buddy.mount();

        // Say hello!
        buddy.greet('Player');
    </script>
</body>
</html>
```

## API Reference

### Constructor Options

```javascript
const guessmate = new Guessmate({
    // Position on screen
    position: 'bottom-left', // 'bottom-left', 'bottom-right', 'bottom-center'

    // Size variant
    size: 'medium', // 'small', 'medium', 'large'

    // Mascot to use
    mascot: 'default', // 'default', 'hockey', 'football', 'basketball', 'soccer', or custom

    // Path to mascot SVG files
    mascotPath: './mascots/',

    // Speech bubble settings
    speechBubble: {
        enabled: true,
        typingAnimation: true,
        typingSpeed: 30,        // ms per character
        autoHide: true,
        autoHideDelay: 3000     // ms
    },

    // Idle walking behavior
    idleWalk: true,
    walkSpeed: 2000,
    walkRange: { min: 5, max: 20 },

    // Animation settings
    animations: {
        enabled: true,
        emotionDuration: 2000   // ms
    },

    // Custom messages
    messages: {
        greeting: 'Hello! Let\'s play!',
        encouragement: ['Keep going!', 'You can do it!'],
        success: ['Amazing!', 'You got it!'],
        failure: ['Don\'t give up!', 'Try again!']
    },

    // Callbacks
    onEmotionChange: (newEmotion, oldEmotion) => {},
    onSpeech: (message, emotion) => {},
    onClick: (guessmate) => {}
});
```

### Methods

#### Basic

```javascript
// Mount to page (or specific container)
guessmate.mount();
guessmate.mount('#my-container');

// Show/hide
guessmate.show();
guessmate.hide();

// Destroy instance
guessmate.destroy();
```

#### Speech

```javascript
// Say something
guessmate.say('Hello there!');
guessmate.say('Great job!', 3000);           // Custom duration
guessmate.say('Thinking...', 2000, 'thinking'); // With emotion

// Hide speech bubble
guessmate.hideSpeech();

// Pre-built messages
guessmate.greet('PlayerName');  // Personalized greeting
guessmate.encourage();          // Random encouragement
guessmate.celebrate();          // Success celebration
guessmate.comfort();            // Failure comfort
```

#### Emotions

```javascript
// Set emotion (permanent until changed)
guessmate.setEmotion('excited');

// Temporary reaction (returns to previous emotion)
guessmate.react('celebrating', 2000);

// Available emotions
Guessmate.emotions; // ['neutral', 'excited', 'encouraging', 'thinking', 'worried', 'sad', 'celebrating']
```

#### Mascot

```javascript
// Change mascot
guessmate.setMascot('hockey');
guessmate.setMascot('custom-mascot');

// Update configuration
guessmate.updateConfig({
    speechBubble: { typingSpeed: 50 }
});
```

### Events

```javascript
const guessmate = new Guessmate({
    onEmotionChange: (newEmotion, oldEmotion) => {
        console.log(`Emotion changed from ${oldEmotion} to ${newEmotion}`);
    },
    onSpeech: (message, emotion) => {
        console.log(`Speaking: ${message} with emotion: ${emotion}`);
    },
    onClick: (guessmate) => {
        guessmate.say('You clicked me!');
    }
});
```

## Custom Mascots

### SVG Structure

Create an SVG with these IDs for animation support:

```xml
<svg viewBox="0 0 100 120">
  <g id="mascot">
    <g id="body">...</g>
    <g id="arm-left">...</g>
    <g id="arm-right">...</g>
    <g id="legs">...</g>
    <g id="head">
      <g id="face">
        <g id="eyes">
          <g id="eye-left">
            <circle id="pupil-left">...</circle>
          </g>
          <g id="eye-right">
            <circle id="pupil-right">...</circle>
          </g>
        </g>
        <g id="eyebrows">
          <path id="eyebrow-left">...</path>
          <path id="eyebrow-right">...</path>
        </g>
        <g id="mouth">
          <path id="mouth-shape">...</path>
        </g>
        <g id="cheeks">...</g>
      </g>
    </g>
  </g>
</svg>
```

### Register Custom Mascot

```javascript
// Register a custom mascot path
guessmate.mascotAnimator.registerMascot('my-mascot', 'path/to/my-mascot.svg');

// Use it
guessmate.setMascot('my-mascot');
```

## Theming

### CSS Variables

```css
:root {
    --guessmate-primary: #007AFF;
    --guessmate-success: #34C759;
    --guessmate-warning: #FF9F0A;
    --guessmate-danger: #FF3B30;
    --guessmate-bg: #ffffff;
    --guessmate-text: #1d1d1f;
    --guessmate-text-secondary: #6e6e73;
    --guessmate-shadow: rgba(0, 0, 0, 0.1);
    --guessmate-border-radius: 16px;
}
```

### Dark Mode

Guessmate automatically detects system dark mode. You can also manually set it:

```html
<body data-theme="dark">
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome for Android)

## Examples

See the `examples/` folder for:
- Basic usage
- Custom mascots
- React integration
- Vue integration
- Game integration

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting a PR.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Credits

- Mascot animations powered by [anime.js](https://animejs.com/)
- Created by Karthikeyan Saravanan
