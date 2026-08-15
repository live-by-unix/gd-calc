# GD Calculator - Geometry Dash Difficulty Calculator

A fully functional web application that lets you perform arithmetic calculations using Geometry Dash difficulty faces instead of numbers. Perfect for the GD community to explore difficulty combinations!

## Features

- **Visual Calculator**: Use actual Geometry Dash difficulty faces as input buttons
- **Full Arithmetic Operations**: Add, subtract, multiply, divide with proper operator precedence
- **Parentheses Support**: Complex expressions like `(Hard + Harder) ÷ Easy Demon`
- **Result Clamping**: All results automatically clamp to the 0-10 difficulty range
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Keyboard Support**: Use keyboard shortcuts for quick calculations
- **Animated UI**: Game-like visual effects inspired by Geometry Dash

## Project Structure

```
gd-calc/
├── public/
│   ├── index.html          # Main HTML structure
│   ├── styles.css          # GD-style styling
│   ├── app.js              # Calculator logic and expression parser
│   └── faces/              # Difficulty face assets and metadata
│       ├── auto.txt        # Auto difficulty metadata
│       ├── auto.svg        # Auto difficulty face
│       ├── easy.txt        # Easy difficulty metadata
│       ├── easy.svg        # Easy difficulty face
│       ├── normal.txt      # Normal difficulty metadata
│       ├── normal.svg      # Normal difficulty face
│       ├── hard.txt        # Hard difficulty metadata
│       ├── hard.svg        # Hard difficulty face
│       ├── harder.txt      # Harder difficulty metadata
│       ├── harder.svg      # Harder difficulty face
│       ├── insane.txt      # Insane difficulty metadata
│       ├── insane.svg      # Insane difficulty face
│       ├── easy-demon.txt  # Easy Demon difficulty metadata
│       ├── easy-demon.svg  # Easy Demon difficulty face
│       ├── medium-demon.txt # Medium Demon difficulty metadata
│       ├── medium-demon.svg # Medium Demon difficulty face
│       ├── hard-demon.txt  # Hard Demon difficulty metadata
│       ├── hard-demon.svg  # Hard Demon difficulty face
│       ├── insane-demon.txt # Insane Demon difficulty metadata
│       ├── insane-demon.svg # Insane Demon difficulty face
│       ├── extreme-demon.txt # Extreme Demon difficulty metadata
│       └── extreme-demon.svg # Extreme Demon difficulty face
├── docs/                   # Additional documentation
└── README.md              # This file
```

## How the Difficulty Mapping Works

Each difficulty in Geometry Dash is assigned a numeric value from 0 to 10:

| Difficulty | Value |
|------------|-------|
| AUTO | 0 |
| EASY | 1 |
| NORMAL | 2 |
| HARD | 3 |
| HARDER | 4 |
| INSANE | 5 |
| EASY-DEMON | 6 |
| MEDIUM-DEMON | 7 |
| HARD-DEMON | 8 |
| INSANE-DEMON | 9 |
| EXTREME-DEMON | 10 |

### Metadata Files

Each difficulty has a corresponding `.txt` file in the `faces/` directory that contains:

```
face: DIFFICULTY_NAME
asset: filename.svg
value: numeric_value
```

Example (`faces/insane.txt`):
```
face: INSANE
asset: insane.svg
value: 5
```

The calculator reads these files at runtime to:
1. Load the correct face image
2. Map the difficulty name to its numeric value
3. Display the proper difficulty name in results

## How the Expression Engine Works

The calculator uses a full arithmetic parser with proper operator precedence:

### Step 1: Expression Building
When you click faces and operators, they're added to an expression array:
```javascript
[
  { type: 'difficulty', value: 5, name: 'INSANE', asset: 'insane.svg' },
  { type: 'operator', value: '*' },
  { type: 'difficulty', value: 5, name: 'INSANE', asset: 'insane.svg' }
]
```

### Step 2: Token Conversion
The expression is converted to a numeric string:
```
5 * 5
```

### Step 3: Shunting-Yard Algorithm
The calculator uses the shunting-yard algorithm to handle operator precedence:
- `*` and `/` have higher precedence than `+` and `-`
- Parentheses are respected
- Expressions are converted to Reverse Polish Notation (RPN)

### Step 4: RPN Evaluation
The RPN expression is evaluated using a stack:
```
5 5 * → 25
```

### Step 5: Result Clamping
The final result is clamped to the 0-10 range:
- Results > 10 become 10 (EXTREME-DEMON)
- Results < 0 become 0 (AUTO)

### Step 6: Difficulty Mapping
The clamped result is rounded and mapped back to a difficulty face:
```
25 → clamped to 10 → EXTREME-DEMON
```

## How the Clamping Rule Works

The clamping rule ensures all results stay within valid Geometry Dash difficulty ranges:

```javascript
clampedResult = Math.max(0, Math.min(10, result))
```

### Examples:
- `Insane × Insane = 5 × 5 = 25 → clamped to 10 → EXTREME-DEMON`
- `Harder + Medium Demon = 4 + 7 = 11 → clamped to 10 → EXTREME-DEMON`
- `Easy - Hard = 1 - 3 = -2 → clamped to 0 → AUTO`
- `(Hard + Harder) ÷ Easy Demon = (3 + 4) ÷ 6 = 1.17 → rounded to 1 → EASY`

## How to Add New Faces

To add a new difficulty face to the calculator:

### 1. Create the Asset File
Add your image file (PNG, SVG, or other web-compatible format) to the `public/faces/` directory:
```
public/faces/your-difficulty.svg
```

### 2. Create the Metadata File
Create a corresponding `.txt` file with the same base name:
```
public/faces/your-difficulty.txt
```

### 3. Add Metadata Content
Fill in the metadata file:
```
face: YOUR-DIFFICULTY
asset: your-difficulty.svg
value: 11
```

### 4. Update the Value Mapping (if needed)
If you're adding a difficulty outside the 0-10 range, update the `difficultyValueMap` in `app.js`:
```javascript
this.difficultyValueMap = {
    // ... existing difficulties
    'YOUR-DIFFICULTY': 11
};
```

### 5. Test the Calculator
Refresh the page and your new difficulty should appear in the buttons!

## Usage Examples

### Basic Operations:
- **Insane × Insane**: Click Insane, ×, Insane, = → Result: EXTREME-DEMON
- **Harder + Medium Demon**: Click Harder, +, Medium Demon, = → Result: EXTREME-DEMON
- **Easy - Normal**: Click Easy, -, Normal, = → Result: AUTO

### Complex Expressions:
- **(Hard + Harder) ÷ Easy Demon**: Click (, Hard, +, Harder, ), ÷, Easy Demon, = → Result: EASY
- **Insane × (Hard - Easy)**: Click Insane, ×, (, Hard, -, Easy, ), = → Result: HARDER

### Keyboard Shortcuts:
- **Number keys (0-9)**: Insert corresponding difficulty
- **+, -, *, /**: Insert operators
- **(, )**: Insert parentheses
- **Enter or =**: Calculate result
- **Escape or C**: Clear expression
- **Backspace**: Remove last item

## Installation & Running

### Option 1: Simple HTTP Server
```bash
cd public
python -m http.server 8000
# Or using Node.js
npx http-server -p 8000
```

Then open `http://localhost:8000` in your browser.

### Option 2: Live Server (VS Code)
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html` and select "Open with Live Server"

### Option 3: Direct File Access
Simply open `public/index.html` directly in your browser (some features may be limited due to CORS).

## Technical Details

### Technologies Used:
- **HTML5**: Semantic structure
- **CSS3**: Modern styling with animations and responsive design
- **Vanilla JavaScript**: No frameworks, pure JS implementation
- **SVG**: Scalable vector graphics for difficulty faces

### Browser Compatibility:
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Requires ES6+ support

### Performance:
- Lazy loading for face images
- Efficient expression parsing
- Minimal DOM manipulation
- CSS animations for smooth UI

## Customization

### Changing Colors
Edit the CSS variables in `styles.css` to customize the color scheme:
```css
background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
```

### Modifying Difficulty Values
Edit the numeric values in the `.txt` files or the `difficultyValueMap` in `app.js`.

### Adding New Operations
Extend the operation buttons in `index.html` and add corresponding logic in `app.js`.

## Troubleshooting

### Faces not loading:
- Check that asset filenames in `.txt` files match actual files
- Ensure file permissions are correct
- Check browser console for 404 errors

### Calculations giving wrong results:
- Verify the difficulty values in `.txt` files
- Check for operator precedence issues
- Test with simpler expressions first

### Display issues:
- Clear browser cache
- Try a different browser
- Check CSS is loading correctly

## Future Enhancements

Potential features for future versions:
- Difficulty history/log
- Custom difficulty faces upload
- Expression saving/sharing
- Sound effects
- More complex operations (exponents, roots)
- Dark/light theme toggle
- Difficulty comparison tool

## License

This project is open source and available for educational purposes under the MIT [LICENSE].

## Credits

Created for the Geometry Dash community. Inspired by the game's difficulty system and visual style.

## Support

For issues, questions, or suggestions, please refer to the project documentation or create an issue in the project repository.
