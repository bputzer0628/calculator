let firstOperand = null; 
let currentOperator = null;     
let waitingForSecondOperand = false; 
let currentDisplayValue = '0'; 

// Get the display element
const display = document.getElementById('calculator-display');


// ===========================================
// 2. ARITHMETIC FUNCTIONS
// ===========================================
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;

// Safe division function
const safeDivide = (a, b) => {
    if (b === 0) {
        // Return a non-numeric string for display handling
        return "ERR: Div by 0";
    }
    return a / b;
};

/**
 * The controller function that calls the correct arithmetic function.
 */
function operate(operator, num1, num2) {
    switch (operator) {
        case '+': return add(num1, num2);
        case '-': return subtract(num1, num2);
        case '*': return multiply(num1, num2);
        case '/': return safeDivide(num1, num2);
        default: return null;
    }
}


// ===========================================
// 3. DIGIT/DISPLAY HANDLERS
// ===========================================

/**
 * Handles digit and decimal button clicks.
 */
function inputDigit(digit) {
    // If we are waiting for a new operand, start the display fresh
    if (waitingForSecondOperand === true) {
        currentDisplayValue = digit;
        waitingForSecondOperand = false;
        return;
    }

    // Prevent multiple leading zeros, but allow '0.'
    if (currentDisplayValue === '0' && digit !== '.') {
        currentDisplayValue = digit;
    } else if (digit === '.') {
        // Prevent multiple decimals
        if (!currentDisplayValue.includes('.')) {
            currentDisplayValue += digit;
        }
    } else {
        // Standard digit appending
        currentDisplayValue += digit;
    }
    if (currentDisplayValue.includes("ERR")) {
        // We use resetState to clear all state variables (firstOperand, operator, etc.)
        resetState(); 
        // Since resetState sets currentDisplayValue to '0', the next logic block handles the input correctly.
    }
    

This ensures that if the calculator is showing an error, the next digit click will completely wipe the error state and begin a new number input correctly. Try dividing by zero, and then click a number!

console.log(`InputDigit received: ${digit}. Current state: ${currentDisplayValue}`);

updateDisplay();
}

/**
 * Updates the calculator's visual display with the current value.
 */
function updateDisplay() {
    // Ensure the result is limited to prevent overflow, but keep it a string
    const maxLength = 12;
    let displayString = currentDisplayValue.toString();

    if (displayString.length > maxLength) {
        // Use toFixed or scientific notation for long results
        if (displayString.includes('.')) {
            const [integerPart, decimalPart] = displayString.split('.');
            // Truncate based on total length
            displayString = parseFloat(currentDisplayValue).toFixed(maxLength - integerPart.length - 1);
        } else {
            // Use scientific notation for large integers
            displayString = parseFloat(currentDisplayValue).toPrecision(8);
        }
    }
    display.textContent = displayString;
}


// ===========================================
// 4. OPERATOR HANDLERS
// ===========================================

/**
 * Handles operator button clicks (+, -, *, /).
 */
function handleOperator(nextOperator) {
    // Convert current display value (string) to a number
    const inputValue = parseFloat(currentDisplayValue);

    // 1. If firstOperand is null, store the current input as the first operand
    if (firstOperand === null) {
        firstOperand = inputValue;
    } 
    
    // 2. If an operator is already set, calculate the result immediately (chaining)
    else if (currentOperator) {
        const result = operate(currentOperator, firstOperand, inputValue);

        // Handle division by zero error
        if (result === "ERR: Div by 0") {
            currentDisplayValue = result;
            updateDisplay();
            resetState(); // Reset calculator state after error
            return;
        }

        // Store the result as the new first operand for chaining
        firstOperand = result;
        currentDisplayValue = String(result);
        updateDisplay();
    }

    // Set the new operator and flag that we are ready for the second number
    waitingForSecondOperand = true;
    currentOperator = nextOperator;
}

/**
 * Handles the equals button click.
 */
function evaluate() {
    // Only proceed if we have a full operation ready
    if (firstOperand === null || currentOperator === null || waitingForSecondOperand === true) {
        return; 
    }
    
    // The current display value is the second operand
    const secondOperand = parseFloat(currentDisplayValue);

    // Perform the calculation
    const result = operate(currentOperator, firstOperand, secondOperand);

    // Handle division by zero error
    if (result === "ERR: Div by 0") {
        currentDisplayValue = result;
        updateDisplay();
        resetState(); 
        return;
    }

    // Display the result
    currentDisplayValue = String(result);
    updateDisplay();

    // Prepare state for the next operation
    firstOperand = result; // The result becomes the new first operand (for continued calculation)
    currentOperator = null; // Clear the operator
    waitingForSecondOperand = true; // Wait for the start of a new number
}


// ===========================================
// 5. UTILITY HANDLERS
// ===========================================

/**
 * Resets all state variables to their initial condition.
 */
function resetState() {
    firstOperand = null;
    currentOperator = null;
    waitingForSecondOperand = false;
    currentDisplayValue = '0';
    updateDisplay();
}


// ===========================================
// 6. INITIALIZATION (EVENT LISTENERS)
// ===========================================

// Select the grid to attach delegated listeners
const calculator = document.querySelector('.buttons-grid');

calculator.addEventListener('click', (event) => {
    const target = event.target;

    // Ignore clicks that aren't on buttons
    if (target.tagName !== 'BUTTON') {
        return;
    }

    if (target.classList.contains('digit') || target.classList.contains('decimal')) {
        inputDigit(target.textContent);
    } else if (target.classList.contains('operator')) {
        handleOperator(target.dataset.operator);
    } else if (target.id === 'equals-btn') {
        evaluate();
    } else if (target.id === 'clear-btn') {
        resetState();
    }
});

// Initialize display content on load
updateDisplay(); 

 
   
 


