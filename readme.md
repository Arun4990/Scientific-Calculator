# Scientific Calculator

A responsive, browser-based scientific calculator built with **HTML, CSS, and vanilla JavaScript**. It provides a calculator interface with standard arithmetic, scientific functions, and a calculation history panel.

## Features

- **Basic arithmetic:** addition (`+`), subtraction (`-`), multiplication (`*`), division (`/`), and modulo (`%`).
- **Expression support:** parentheses, decimal values, unary plus/minus, and exponentiation (`^`).
- **Scientific functions:**
  - `sin`, `cos`, and `tan` (input is interpreted in degrees)
  - `sqrt` — square root
  - `log` — base-10 logarithm
  - `ln` — natural logarithm
- **Constants:** π (`pi`) and Euler's number (`e`).
- **Calculation history:** view previous expressions and results, click an entry to reuse its result, or clear the history.
- **Keyboard support:** press `Enter` or `=` to calculate, and `Escape` to clear the display.
- **Responsive interface:** adapts to smaller screens, with a dark glass-style design.

## Project files

```text
.
├── index.html   # Calculator structure and button layout
├── style.css    # Layout, colors, responsive styles, and animations
└── script.js    # Input handling, expression parsing, evaluation, and history
```

## Run locally

No package installation, build step, or server is required.

1. Download or clone this project.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Open `index.html` in a modern web browser.

## How expression evaluation works

The calculator evaluates expressions without using JavaScript's `eval()` function. Its parser has three main stages:

1. **Tokenization:** converts the input string into numbers, operators, functions, constants, and parentheses.
2. **Infix-to-postfix conversion:** uses operator precedence and associativity to convert the expression into postfix notation.
3. **Postfix evaluation:** evaluates the postfix tokens with a stack and applies mathematical functions and operators.

Invalid expressions and mathematical errors (such as division by zero or non-finite results) are handled and displayed as `Error`.

## Usage examples

| Expression | Result |
|---|---:|
| `12 + 8 * 2` | `28` |
| `(12 + 8) * 2` | `40` |
| `2 ^ 3` | `8` |
| `sqrt(81)` | `9` |
| `sin(30)` | `0.5` |
| `log(100)` | `2` |
| `ln(e)` | `1` |

## Notes and limitations

- Trigonometric functions use **degrees**, not radians.
- The calculation history is stored in the page's JavaScript memory. It is cleared when the page is reloaded; it is not saved to persistent browser storage.
- The interface includes buttons for the supported scientific functions and constants.
- The calculator is a client-side project and does not require a backend or database.

## Technologies

- HTML5
- CSS3
- JavaScript (vanilla)

## License

No license is specified for this project. Add a license file if you intend to publish or distribute it with explicit reuse permissions.
