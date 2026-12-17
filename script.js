const displayEl = document.getElementById("display");
const historyEl = document.getElementById("history");
const buttons = document.querySelectorAll(".btn");

let currentExpression = "";
let justEvaluated = false;

const OPERATORS = ["+", "-", "*", "/"];

function updateDisplay(value) {
  displayEl.textContent = value || "0";
}

function appendValue(val) {
  if (displayEl.textContent === "Error" || displayEl.textContent === "Cannot divide by 0") {
    currentExpression = "";
  }

  if (justEvaluated && !OPERATORS.includes(val)) {
    currentExpression = "";
    historyEl.textContent = "";
  }
  justEvaluated = false;

  const lastChar = currentExpression.slice(-1);

  // Prevent starting with an operator (except minus for negative numbers)
  if (currentExpression === "" && OPERATORS.includes(val) && val !== "-") {
    return;
  }

  // Replace consecutive operators instead of stacking them
  if (OPERATORS.includes(val) && OPERATORS.includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1) + val;
    updateDisplay(formatForDisplay(currentExpression));
    return;
  }

  // Prevent multiple decimals in the current number segment
  if (val === ".") {
    const parts = currentExpression.split(/[+\-*/]/);
    const currentNumber = parts[parts.length - 1];
    if (currentNumber.includes(".")) {
      return;
    }
    if (currentNumber === "") {
      currentExpression += "0";
    }
  }

  currentExpression += val;
  updateDisplay(formatForDisplay(currentExpression));
}

function formatForDisplay(expr) {
  return expr.replace(/\*/g, "×").replace(/\//g, "÷");
}

function clearAll() {
  currentExpression = "";
  historyEl.textContent = "";
  justEvaluated = false;
  updateDisplay("0");
}

function deleteLast() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  currentExpression = currentExpression.slice(0, -1);
  updateDisplay(formatForDisplay(currentExpression) || "0");
}

function evaluateExpression() {
  if (!currentExpression) return;

  // Trim trailing operator if any
  const lastChar = currentExpression.slice(-1);
  if (OPERATORS.includes(lastChar)) {
    currentExpression = currentExpression.slice(0, -1);
  }

  if (!currentExpression) {
    updateDisplay("0");
    return;
  }

  // Check for division by zero
  if (/\/0(?![.\d])/.test(currentExpression)) {
    historyEl.textContent = formatForDisplay(currentExpression) + " =";
    updateDisplay("Cannot divide by 0");
    currentExpression = "";
    justEvaluated = true;
    return;
  }

  try {
    // Safe evaluation of arithmetic expression containing only digits, operators, and decimals
    if (!/^[0-9+\-*/.]+$/.test(currentExpression)) {
      throw new Error("Invalid characters");
    }
    const result = Function('"use strict"; return (' + currentExpression + ')')();

    if (!isFinite(result) || isNaN(result)) {
      throw new Error("Math error");
    }

    const rounded = Math.round(result * 1e10) / 1e10;
    historyEl.textContent = formatForDisplay(currentExpression) + " =";
    currentExpression = String(rounded);
    updateDisplay(currentExpression);
    justEvaluated = true;
  } catch (err) {
    historyEl.textContent = "";
    updateDisplay("Error");
    currentExpression = "";
    justEvaluated = true;
  }
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const val = btn.getAttribute("data-value");
    const action = btn.getAttribute("data-action");

    if (val !== null) {
      appendValue(val);
    } else if (action === "clear") {
      clearAll();
    } else if (action === "delete") {
      deleteLast();
    } else if (action === "equals") {
      evaluateExpression();
    }
  });
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (/^[0-9]$/.test(key) || key === "." || OPERATORS.includes(key)) {
    appendValue(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    evaluateExpression();
  } else if (key === "Backspace") {
    deleteLast();
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    clearAll();
  }
});
