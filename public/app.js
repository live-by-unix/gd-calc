// GD Calculator - Main Application Logic

class GDCalculator {
    constructor() {
        this.difficulties = new Map();
        this.expression = [];
        this.difficultyValueMap = {
            'AUTO': 0,
            'EASY': 1,
            'NORMAL': 2,
            'HARD': 3,
            'HARDER': 4,
            'INSANE': 5,
            'EASY-DEMON': 6,
            'MEDIUM-DEMON': 7,
            'HARD-DEMON': 8,
            'INSANE-DEMON': 9,
            'EXTREME-DEMON': 10
        };
        
        this.init();
    }

    async init() {
        await this.loadDifficultyMetadata();
        this.generateDifficultyButtons();
        this.setupEventListeners();
    }

    async loadDifficultyMetadata() {
        const faceFiles = [
            'auto.txt',
            'easy.txt',
            'normal.txt',
            'hard.txt',
            'harder.txt',
            'insane.txt',
            'easy-demon.txt',
            'medium-demon.txt',
            'hard-demon.txt',
            'insane-demon.txt',
            'extreme-demon.txt'
        ];

        for (const file of faceFiles) {
            try {
                const response = await fetch(`faces/${file}`);
                const content = await response.text();
                const metadata = this.parseMetadata(content);
                
                if (metadata.face && metadata.asset) {
                    // Use value from file if present, otherwise use default mapping
                    const value = metadata.value !== undefined ? 
                        parseInt(metadata.value) : 
                        this.difficultyValueMap[metadata.face];
                    
                    this.difficulties.set(metadata.face, {
                        name: metadata.face,
                        asset: metadata.asset,
                        value: value
                    });
                }
            } catch (error) {
                console.error(`Error loading ${file}:`, error);
            }
        }
    }

    parseMetadata(content) {
        const metadata = {};
        const lines = content.split('\n');
        
        for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine && trimmedLine.includes(':')) {
                const [key, value] = trimmedLine.split(':').map(s => s.trim());
                metadata[key.toLowerCase()] = value;
            }
        }
        
        return metadata;
    }

    generateDifficultyButtons() {
        const container = document.getElementById('difficultyButtons');
        container.innerHTML = '';

        // Sort by value for consistent ordering
        const sortedDifficulties = Array.from(this.difficulties.entries())
            .sort((a, b) => a[1].value - b[1].value);

        for (const [name, data] of sortedDifficulties) {
            const button = document.createElement('button');
            button.className = 'difficulty-btn';
            button.dataset.difficulty = name;
            
            const img = document.createElement('img');
            img.src = `faces/${data.asset}`;
            img.alt = name;
            img.loading = 'lazy';
            
            button.appendChild(img);
            button.addEventListener('click', () => this.addDifficultyToExpression(name));
            
            container.appendChild(button);
        }
    }

    setupEventListeners() {
        // Operation buttons
        document.querySelectorAll('.op-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const operation = btn.dataset.op;
                this.handleOperation(operation);
            });
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key >= '0' && e.key <= '9') {
                // Map number keys to difficulties (0-10)
                const value = parseInt(e.key);
                const difficulty = this.getDifficultyByValue(value);
                if (difficulty) {
                    this.addDifficultyToExpression(difficulty);
                }
            } else if (e.key === '+') {
                this.handleOperation('+');
            } else if (e.key === '-') {
                this.handleOperation('-');
            } else if (e.key === '*') {
                this.handleOperation('*');
            } else if (e.key === '/') {
                this.handleOperation('/');
            } else if (e.key === '(') {
                this.handleOperation('(');
            } else if (e.key === ')') {
                this.handleOperation(')');
            } else if (e.key === 'Enter' || e.key === '=') {
                this.handleOperation('=');
            } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
                this.handleOperation('C');
            } else if (e.key === 'Backspace') {
                this.removeLastItem();
            }
        });
    }

    getDifficultyByValue(value) {
        for (const [name, data] of this.difficulties) {
            if (data.value === value) {
                return name;
            }
        }
        return null;
    }

    addDifficultyToExpression(difficultyName) {
        const difficulty = this.difficulties.get(difficultyName);
        if (difficulty) {
            this.expression.push({
                type: 'difficulty',
                value: difficulty.value,
                name: difficulty.name,
                asset: difficulty.asset
            });
            this.updateExpressionDisplay();
        }
    }

    handleOperation(operation) {
        switch (operation) {
            case 'C':
                this.clearExpression();
                break;
            case '=':
                this.evaluateExpression();
                break;
            default:
                this.expression.push({
                    type: 'operator',
                    value: operation
                });
                this.updateExpressionDisplay();
        }
    }

    removeLastItem() {
        if (this.expression.length > 0) {
            this.expression.pop();
            this.updateExpressionDisplay();
        }
    }

    clearExpression() {
        this.expression = [];
        this.updateExpressionDisplay();
        this.clearResult();
    }

    updateExpressionDisplay() {
        const display = document.getElementById('expressionDisplay');
        
        if (this.expression.length === 0) {
            display.innerHTML = '<span class="placeholder">Select difficulties and operations</span>';
            return;
        }

        display.innerHTML = '';
        
        for (const item of this.expression) {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'expression-item';
            
            if (item.type === 'difficulty') {
                const img = document.createElement('img');
                img.src = `faces/${item.asset}`;
                img.alt = item.name;
                img.className = 'expression-face';
                itemDiv.appendChild(img);
            } else if (item.type === 'operator') {
                const operatorSpan = document.createElement('span');
                operatorSpan.className = 'expression-operator';
                // Display operators with better symbols
                const operatorSymbols = {
                    '+': '+',
                    '-': '−',
                    '*': '×',
                    '/': '÷',
                    '(': '(',
                    ')': ')'
                };
                operatorSpan.textContent = operatorSymbols[item.value] || item.value;
                itemDiv.appendChild(operatorSpan);
            }
            
            display.appendChild(itemDiv);
        }
    }

    evaluateExpression() {
        if (this.expression.length === 0) {
            return;
        }

        try {
            // Convert expression to numeric string
            let numericExpression = '';
            for (const item of this.expression) {
                if (item.type === 'difficulty') {
                    numericExpression += item.value;
                } else if (item.type === 'operator') {
                    numericExpression += ` ${item.value} `;
                }
            }

            // Parse and evaluate the expression
            const result = this.parseAndEvaluate(numericExpression);
            
            // Clamp result to 0-10
            const clampedResult = Math.max(0, Math.min(10, result));
            
            // Display result
            this.displayResult(clampedResult);
            
        } catch (error) {
            console.error('Evaluation error:', error);
            this.displayError('Invalid expression');
        }
    }

    parseAndEvaluate(expression) {
        // Shunting-yard algorithm for operator precedence
        const tokens = this.tokenize(expression);
        const outputQueue = [];
        const operatorStack = [];

        const precedence = {
            '+': 1,
            '-': 1,
            '*': 2,
            '/': 2
        };

        const associativity = {
            '+': 'left',
            '-': 'left',
            '*': 'left',
            '/': 'left'
        };

        for (const token of tokens) {
            if (this.isNumber(token)) {
                outputQueue.push(parseFloat(token));
            } else if (token === '(') {
                operatorStack.push(token);
            } else if (token === ')') {
                while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
                    outputQueue.push(operatorStack.pop());
                }
                if (operatorStack.length > 0) {
                    operatorStack.pop(); // Remove '('
                }
            } else if (precedence[token]) {
                while (
                    operatorStack.length > 0 &&
                    operatorStack[operatorStack.length - 1] !== '(' &&
                    (precedence[operatorStack[operatorStack.length - 1]] > precedence[token] ||
                     (precedence[operatorStack[operatorStack.length - 1]] === precedence[token] &&
                      associativity[token] === 'left'))
                ) {
                    outputQueue.push(operatorStack.pop());
                }
                operatorStack.push(token);
            }
        }

        while (operatorStack.length > 0) {
            outputQueue.push(operatorStack.pop());
        }

        // Evaluate RPN
        const evaluationStack = [];
        for (const token of outputQueue) {
            if (typeof token === 'number') {
                evaluationStack.push(token);
            } else {
                const b = evaluationStack.pop();
                const a = evaluationStack.pop();
                
                switch (token) {
                    case '+':
                        evaluationStack.push(a + b);
                        break;
                    case '-':
                        evaluationStack.push(a - b);
                        break;
                    case '*':
                        evaluationStack.push(a * b);
                        break;
                    case '/':
                        if (b === 0) {
                            throw new Error('Division by zero');
                        }
                        evaluationStack.push(a / b);
                        break;
                }
            }
        }

        if (evaluationStack.length !== 1) {
            throw new Error('Invalid expression');
        }

        return evaluationStack[0];
    }

    tokenize(expression) {
        // Tokenize the expression into numbers, operators, and parentheses
        const tokens = [];
        let currentNumber = '';
        
        for (let i = 0; i < expression.length; i++) {
            const char = expression[i];
            
            if (this.isNumber(char) || char === '.') {
                currentNumber += char;
            } else {
                if (currentNumber) {
                    tokens.push(currentNumber);
                    currentNumber = '';
                }
                if (char.trim()) {
                    tokens.push(char);
                }
            }
        }
        
        if (currentNumber) {
            tokens.push(currentNumber);
        }
        
        return tokens;
    }

    isNumber(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    }

    displayResult(result) {
        const resultDisplay = document.getElementById('resultDisplay');
        const resultName = document.getElementById('resultName');
        
        // Round to nearest integer for difficulty mapping
        const roundedResult = Math.round(result);
        
        // Find the difficulty with this value
        const difficulty = this.getDifficultyByValue(roundedResult);
        
        if (difficulty) {
            const data = this.difficulties.get(difficulty);
            resultDisplay.innerHTML = `<img src="faces/${data.asset}" alt="${difficulty}" class="result-face">`;
            resultName.textContent = difficulty.replace('-', ' ');
        } else {
            // Fallback to closest difficulty
            const closestDifficulty = this.findClosestDifficulty(roundedResult);
            if (closestDifficulty) {
                const data = this.difficulties.get(closestDifficulty);
                resultDisplay.innerHTML = `<img src="faces/${data.asset}" alt="${closestDifficulty}" class="result-face">`;
                resultName.textContent = closestDifficulty.replace('-', ' ');
            } else {
                resultDisplay.innerHTML = '<div class="result-placeholder">?</div>';
                resultName.textContent = 'Unknown';
            }
        }
    }

    findClosestDifficulty(value) {
        let closest = null;
        let closestDistance = Infinity;
        
        for (const [name, data] of this.difficulties) {
            const distance = Math.abs(data.value - value);
            if (distance < closestDistance) {
                closestDistance = distance;
                closest = name;
            }
        }
        
        return closest;
    }

    displayError(message) {
        const resultDisplay = document.getElementById('resultDisplay');
        const resultName = document.getElementById('resultName');
        
        resultDisplay.innerHTML = `<div class="result-placeholder">Error</div>`;
        resultName.textContent = message;
    }

    clearResult() {
        const resultDisplay = document.getElementById('resultDisplay');
        const resultName = document.getElementById('resultName');
        
        resultDisplay.innerHTML = '<div class="result-placeholder">-</div>';
        resultName.textContent = '';
    }
}

// Initialize the calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new GDCalculator();
});