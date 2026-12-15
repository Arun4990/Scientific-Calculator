let number =document.getElementById("number");
let equal=document.getElementById("equal");
const keys = document.querySelectorAll(".key");
const historyList = document.getElementById("history-list");
const clearHistory = document.getElementById("clear-history");





number.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/[^0-9+\-*/%.]/g, "");
});
keys.forEach((key) => {

    key.addEventListener("click", () => {

        const value = key.dataset.value;
        const action = key.dataset.action;

        // Clear
        if (action === "clear") {
            number.value = "";
            return;
        }

        // Delete last character
        if (action === "delete") {
            number.value = number.value.slice(0, -1);
            return;
        }

        // Insert value
        if (value !== undefined) {
            if (number.value === "Error") {
                number.value = "";
            }

            number.value += value;
        }

    });

});

number.addEventListener("keydown", (e) => {

    if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        equal.click();
    }

    if (e.key === "Escape") {
        number.value = "";
    }

});
// Supported operators
const operators = {
    "+":  { precedence: 1, assoc: "left", args: 2 },
    "-":  { precedence: 1, assoc: "left", args: 2 },
    "*":  { precedence: 2, assoc: "left", args: 2 },
    "/":  { precedence: 2, assoc: "left", args: 2 },
    "%":  { precedence: 2, assoc: "left", args: 2 },
    "u+": { precedence: 4, assoc: "right", args: 1 },
    "u-": { precedence: 4, assoc: "right", args: 1 },
    "^":  { precedence: 5, assoc: "right", args: 2 }
};

// Supported functions
const functions = {
    sin: x => Math.sin(x * Math.PI / 180),
    cos: x => Math.cos(x * Math.PI / 180),
    tan: x => Math.tan(x * Math.PI / 180),
    sqrt: x => Math.sqrt(x),
    log: x => Math.log10(x),
    ln: x => Math.log(x),
    abs: x => Math.abs(x)
};

// Constants
const constants = {
    pi: Math.PI,
    e: Math.E
};

// STEP 1: TOKENIZER
function tokenize(expression) {
    const tokens = [];
    let i = 0;

    while (i < expression.length) {
        const char = expression[i];

        if (/\s/.test(char)) {
            i++;
            continue;
        }

        // Numbers
        if (/[0-9.]/.test(char)) {
            const match = expression.slice(i).match(
                /^(?:\d+(?:\.\d*)?|\.\d+)/
            );

            if (!match) {
                throw new Error("Invalid number");
            }

            tokens.push({
                type: "number",
                value: Number(match[0])
            });

            i += match[0].length;
            continue;
        }

        // Functions and constants
        if (/[a-zA-Z]/.test(char)) {
            const match = expression.slice(i).match(/^[a-zA-Z]+/);
            const name = match[0].toLowerCase();

            if (name in functions) {
                tokens.push({ type: "function", value: name });
            } else if (name in constants) {
                tokens.push({
                    type: "number",
                    value: constants[name]
                });
            } else {
                throw new Error("Unknown function or constant: " + name);
            }

            i += match[0].length;
            continue;
        }

        // Operators
        if ("+-*/%^".includes(char)) {
            tokens.push({ type: "operator", value: char });
            i++;
            continue;
        }

        // Parentheses
        if (char === "(" || char === ")") {
            tokens.push({ type: "parenthesis", value: char });
            i++;
            continue;
        }

        throw new Error("Invalid character: " + char);
    }

    return tokens;
}

// STEP 2: INFIX TO POSTFIX
function toPostfix(tokens) {
    const output = [];
    const stack = [];

    let expectingOperand = true;

    for (const token of tokens) {

        // Numbers
        if (token.type === "number") {
            if (!expectingOperand) {
                throw new Error("Missing operator");
            }

            output.push(token);
            expectingOperand = false;
            continue;
        }

        // Functions
        if (token.type === "function") {
            if (!expectingOperand) {
                throw new Error("Missing operator before function");
            }

            stack.push(token);
            continue;
        }

        // Opening parenthesis
        if (token.value === "(") {
            if (!expectingOperand) {
                throw new Error("Missing operator before (");
            }

            stack.push(token);
            expectingOperand = true;
            continue;
        }

        // Closing parenthesis
        if (token.value === ")") {

            if (expectingOperand) {
                throw new Error("Invalid expression inside parentheses");
            }

            while (
                stack.length &&
                stack[stack.length - 1].value !== "("
            ) {
                output.push(stack.pop());
            }

            if (!stack.length) {
                throw new Error("Mismatched parentheses");
            }

            stack.pop();

            // Apply function after its argument
            if (
                stack.length &&
                stack[stack.length - 1].type === "function"
            ) {
                output.push(stack.pop());
            }

            expectingOperand = false;
            continue;
        }

        // Operators
        if (token.type === "operator") {

            let op = token.value;

            // Detect unary operators
            if (expectingOperand) {
                if (op === "+" || op === "-") {
                    op = "u" + op;
                } else {
                    throw new Error("Invalid operator placement");
                }
            }

            const current = operators[op];

            while (stack.length) {
                const top = stack[stack.length - 1];

                if (top.type === "parenthesis") break;

                if (top.type === "function") {
                    output.push(stack.pop());
                    continue;
                }

                const topOperator = operators[top.value];

                const shouldPop =
                    current.assoc === "left"
                        ? current.precedence <= topOperator.precedence
                        : current.precedence < topOperator.precedence;

                // Unary operators must not pop pending operators.
                if (op.startsWith("u")) break;

                if (!shouldPop) break;

                output.push(stack.pop());
            }

            stack.push({
                type: "operator",
                value: op
            });

            expectingOperand = true;
        }
    }

    if (expectingOperand) {
        throw new Error("Incomplete expression");
    }

    while (stack.length) {
        const token = stack.pop();

        if (token.type === "parenthesis") {
            throw new Error("Mismatched parentheses");
        }

        output.push(token);
    }

    return output;
}

// STEP 3: EVALUATE POSTFIX
function evaluatePostfix(tokens) {
    const stack = [];

    function getNumber() {
        if (!stack.length) {
            throw new Error("Invalid expression");
        }

        return stack.pop();
    }

    for (const token of tokens) {

        if (token.type === "number") {
            stack.push(token.value);
            continue;
        }

        if (token.type === "function") {
            const a = getNumber();

            const result = functions[token.value](a);

            if (!Number.isFinite(result)) {
                throw new Error("Math error");
            }

            stack.push(result);
            continue;
        }

        if (token.type === "operator") {
            const op = token.value;

            if (op === "u+" || op === "u-") {
                const a = getNumber();

                stack.push(op === "u-" ? -a : a);
                continue;
            }

            const b = getNumber();
            const a = getNumber();

            let result;

            switch (op) {
                case "+":
                    result = a + b;
                    break;

                case "-":
                    result = a - b;
                    break;

                case "*":
                    result = a * b;
                    break;

                case "/":
                    if (b === 0) throw new Error("Division by zero");
                    result = a / b;
                    break;

                case "%":
                    if (b === 0) throw new Error("Division by zero");
                    result = a % b;
                    break;

                case "^":
                    result = Math.pow(a, b);
                    break;
            }

            if (!Number.isFinite(result)) {
                throw new Error("Math error");
            }

            stack.push(result);
        }
    }

    if (stack.length !== 1) {
        throw new Error("Invalid expression");
    }

    return stack[0];
}

// MAIN CALCULATOR FUNCTION
function calculate(expression) {
    if (!expression.trim()) {
        throw new Error("Empty expression");
    }

    const tokens = tokenize(expression);
    const postfix = toPostfix(tokens);

    return evaluatePostfix(postfix);
}

// INPUT VALIDATION
number.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(
        /[^0-9a-zA-Z+\-*/%^().\s]/g,
        ""
    );
});


equal.addEventListener("click", () => {

    try {

        const expression = number.value;

        const result = calculate(expression);

        const formattedResult = String(
            Number(result.toPrecision(12))
        );

        // Update display
        number.value = formattedResult;

        // Save calculation
        addToHistory(expression, formattedResult);

    } catch (error) {

        number.value = "Error";
        console.log(error.message);

    }

});


let history = [];

// Render history
function renderHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">No calculations yet</p>';
        return;
    }

    history.slice().reverse().forEach((item) => {

        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        const expression = document.createElement("div");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("div");
        result.className = "history-result";
        result.textContent = "= " + item.result;

        historyItem.append(expression, result);

        // Reuse previous calculation
        historyItem.addEventListener("click", () => {
            number.value = item.result;
        });

        historyList.appendChild(historyItem);

    });

}

// Clear history
clearHistory.addEventListener("click", () => {

    history = [];
    renderHistory();

});

// Add calculation to history
function addToHistory(expression, result) {

    history.push({
        expression: expression,
        result: String(result)
    });

    renderHistory();

}