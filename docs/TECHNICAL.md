# GD Calculator - Technical Documentation

## Architecture Overview

The GD Calculator is a single-page web application built with vanilla HTML, CSS, and JavaScript. The application follows a modular architecture with clear separation of concerns.

## Core Components

### 1. HTML Structure (`index.html`)

**Semantic Structure:**
- `<header>`: Application title and subtitle
- `<section class="difficulty-section">`: Difficulty face buttons
- `<aside class="operations-sidebar">`: Calculator operations
- `<main class="display-section">`: Expression and result displays

**Key Elements:**
- `#difficultyButtons`: Container for dynamically generated difficulty buttons
- `#expressionDisplay`: Shows current expression as faces and operators
- `#resultDisplay`: Shows calculation result as a face
- `#resultName`: Shows the difficulty name of the result

### 2. CSS Styling (`styles.css`)

**Design Principles:**
- Geometry Dash-inspired color scheme (gradients, vibrant colors)
- Glassmorphism effects (backdrop-filter, transparency)
- Responsive grid layout
- CSS animations for interactions

**Key Classes:**
- `.calculator-container`: Main application wrapper with glass effect
- `.difficulty-btn`: Individual difficulty face buttons
- `.op-btn`: Operation buttons with hover effects
- `.expression-content`: Flex container for expression display
- `.result-face`: Animated result display

**Animations:**
- `@keyframes fadeIn`: For expression items
- `@keyframes popIn`: For result appearance
- `@keyframes slideUp`: For result name animation

**Responsive Breakpoints:**
- `@media (max-width: 768px)`: Tablet layout
- `@media (max-width: 480px)`: Mobile layout

### 3. JavaScript Logic (`app.js`)

**Main Class: `GDCalculator`**

#### Constructor
```javascript
constructor() {
    this.difficulties = new Map();      // Stores difficulty metadata
    this.expression = [];                // Current expression array
    this.difficultyValueMap = {...};     // Default value mapping
}
```

#### Key Methods

**`init()`**
- Initializes the calculator
- Loads metadata asynchronously
- Generates UI elements
- Sets up event listeners

**`loadDifficultyMetadata()`**
- Fetches all `.txt` files from `faces/` directory
- Parses metadata using `parseMetadata()`
- Stores in `this.difficulties` Map
- Handles errors gracefully

**`parseMetadata(content)`**
- Parses key-value pairs from `.txt` files
- Returns object with `face`, `asset`, and `value` properties
- Handles various formatting styles

**`generateDifficultyButtons()`**
- Creates button elements for each difficulty
- Sorts by value for consistent ordering
- Attaches click handlers
- Loads images lazily

**`setupEventListeners()`**
- Binds operation button clicks
- Implements keyboard shortcuts
- Maps keys to calculator functions

**`addDifficultyToExpression(name)`**
- Adds difficulty to expression array
- Updates display immediately
- Stores full metadata for each item

**`handleOperation(operation)`**
- Routes operations to appropriate handlers
- Supports: +, -, *, /, (, ), =, C
- Updates expression display

**`evaluateExpression()`**
- Converts expression to numeric string
- Uses shunting-yard algorithm for parsing
- Evaluates with proper precedence
- Clamps result to 0-10 range
- Displays final difficulty

**`parseAndEvaluate(expression)`**
- Implements shunting-yard algorithm
- Handles operator precedence and associativity
- Converts to RPN (Reverse Polish Notation)
- Evaluates RPN using stack

**`tokenize(expression)`**
- Breaks expression string into tokens
- Handles numbers, operators, and parentheses
- Returns array of tokens

**`displayResult(result)`**
- Rounds result to nearest integer
- Maps to difficulty face
- Displays face and name with animations
- Handles edge cases

## Expression Processing Flow

```
User Input → Expression Array → Numeric String → Tokenization → 
Shunting-Yard → RPN → Evaluation → Clamping → Difficulty Mapping → Display
```

### Example Flow: `Insane × Insane`

1. **User Input:**
   - Click Insane button
   - Click × button
   - Click Insane button
   - Click = button

2. **Expression Array:**
   ```javascript
   [
     { type: 'difficulty', value: 5, name: 'INSANE', asset: 'insane.svg' },
     { type: 'operator', value: '*' },
     { type: 'difficulty', value: 5, name: 'INSANE', asset: 'insane.svg' }
   ]
   ```

3. **Numeric String:**
   ```
   "5 * 5"
   ```

4. **Tokenization:**
   ```javascript
   ['5', '*', '5']
   ```

5. **Shunting-Yard (to RPN):**
   ```javascript
   ['5', '5', '*']
   ```

6. **RPN Evaluation:**
   - Push 5: `[5]`
   - Push 5: `[5, 5]`
   - Pop 5, pop 5, multiply: `[25]`

7. **Clamping:**
   ```javascript
   Math.max(0, Math.min(10, 25)) = 10
   ```

8. **Difficulty Mapping:**
   - Value 10 → EXTREME-DEMON

9. **Display:**
   - Show extreme-demon.svg
   - Show "EXTREME DEMON" text

## Data Structures

### Difficulty Map
```javascript
Map {
  'AUTO' => { name: 'AUTO', asset: 'auto.svg', value: 0 },
  'EASY' => { name: 'EASY', asset: 'easy.svg', value: 1 },
  // ... etc
}
```

### Expression Array
```javascript
[
  { type: 'difficulty', value: number, name: string, asset: string },
  { type: 'operator', value: string }
]
```

## Algorithm Details

### Shunting-Yard Algorithm

**Purpose:** Convert infix notation to RPN while respecting operator precedence.

**Implementation:**
1. Read tokens left to right
2. Numbers go directly to output queue
3. Operators go to stack based on precedence
4. Parentheses control grouping
5. At end, pop remaining operators to output

**Precedence:**
- `*`, `/`: 2 (higher)
- `+`, `-`: 1 (lower)

**Associativity:** All operators are left-associative

### Clamping Algorithm

```javascript
clamp(value) {
    return Math.max(0, Math.min(10, value));
}
```

**Purpose:** Ensure results stay within valid difficulty range (0-10).

## Performance Considerations

### Image Loading
- Lazy loading with `loading="lazy"` attribute
- SVG format for scalability and small file size
- Images load only when needed

### DOM Manipulation
- Batch updates where possible
- Minimal reflows and repaints
- CSS animations instead of JavaScript animations

### Expression Parsing
- Efficient tokenization
- Stack-based evaluation (O(n) complexity)
- Caching of difficulty metadata

## Browser Compatibility

### Required Features:
- ES6+ (arrow functions, classes, Map, Promise)
- CSS Grid and Flexbox
- CSS Custom Properties
- `fetch` API
- SVG support

### Fallback Strategies:
- Graceful degradation for older browsers
- Error handling for missing features
- Console logging for debugging

## Security Considerations

### Input Validation:
- Difficulty names validated against known list
- Operators restricted to safe set
- Expression parsing prevents injection

### File Access:
- Only reads from `faces/` directory
- No file system writes
- No external network requests (except initial file loads)

## Error Handling

### Metadata Loading Errors:
- Logged to console
- Skipped without breaking app
- Default values used as fallback

### Expression Errors:
- Division by zero detection
- Invalid expression handling
- User-friendly error messages

### Display Errors:
- Graceful fallback for missing images
- Placeholder text for unknown difficulties
- Clear error states

## Testing Strategy

### Manual Testing Checklist:
- [ ] All difficulty buttons load correctly
- [ ] All operations work as expected
- [ ] Parentheses are respected
- [ ] Clamping works for edge cases
- [ ] Keyboard shortcuts function
- [ ] Responsive design works on mobile
- [ ] Error handling works for invalid expressions

### Test Cases:
1. **Basic Operations:**
   - `Easy + Normal = 1 + 2 = 3 → HARD`
   - `Insane × Harder = 5 × 4 = 20 → EXTREME-DEMON`

2. **Edge Cases:**
   - `Auto - Easy = 0 - 1 = -1 → AUTO`
   - `Extreme Demon + Easy Demon = 10 + 6 = 16 → EXTREME-DEMON`

3. **Complex Expressions:**
   - `(Hard + Harder) ÷ Easy Demon = (3 + 4) ÷ 6 = 1.17 → EASY`
   - `Insane × (Hard - Easy) = 5 × (3 - 1) = 10 → EXTREME-DEMON`

4. **Error Cases:**
   - Division by zero
   - Unbalanced parentheses
   - Empty expression evaluation

## Maintenance Guide

### Adding New Difficulties:
1. Create asset file in `faces/`
2. Create metadata file with same base name
3. Add to `difficultyValueMap` if outside 0-10 range
4. Test button generation and calculations

### Modifying Styling:
1. Edit CSS variables for color scheme
2. Modify animations in `@keyframes`
3. Adjust responsive breakpoints as needed
4. Test on multiple screen sizes

### Extending Functionality:
1. Add new operation buttons in HTML
2. Implement handler in JavaScript
3. Update precedence table if needed
4. Add keyboard shortcuts
5. Update documentation

## Deployment

### Static Hosting:
- Any static file hosting service
- No server-side processing required
- No build process needed

### File Requirements:
- All files in `public/` directory must be deployed
- Directory structure must be maintained
- Asset paths are relative to `index.html`

### CDN Options:
- Can be hosted on GitHub Pages
- Netlify, Vercel, or similar platforms
- Traditional web hosting

## Future Architecture Improvements

### Potential Enhancements:
1. **State Management:** Implement proper state management for complex features
2. **Module System:** Convert to ES6 modules for better code organization
3. **Testing Framework:** Add unit tests and integration tests
4. **Build Process:** Add bundling and optimization
5. **TypeScript:** Add type safety
6. **Service Worker:** Add offline capability
7. **Database:** Add expression history and sharing

### Performance Optimizations:
1. Image sprite sheets
2. Code splitting
3. Caching strategies
4. Lazy loading for non-critical features

This technical documentation provides a comprehensive overview of the GD Calculator's architecture, implementation details, and maintenance guidelines.