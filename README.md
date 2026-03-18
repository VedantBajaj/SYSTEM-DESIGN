# System Design Quest 🍯

An interactive, fun, and visually engaging web application for learning System Design concepts. Learn about load balancing, caching, databases, APIs, and more through interactive scenarios and Mermaid.js diagrams.

## Features
* **Topic Flow Map**: A lane-based roadmap tracking your progress from beginner to advanced.
* **Mermaid Diagrams**: Dynamically rendered architecture flows and scenario diagrams.
* **Interactive Scenarios**: Quizzes and failure-mode decisions to test your knowledge.
* **Interview Prep**: Ready-to-use whiteboard focus cards and 90-second answers.

## How to Run
Since the application fetches local `.json` and `.mmd` files, you need to serve it using a local web server to avoid browser CORS restrictions.

1. Navigate to the project directory.
2. Start a local server (e.g., using Python):
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your web browser.