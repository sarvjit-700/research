Here is the exact step-by-step breakdown for building **only the local 1v1 Pong** (Stage 1) inside the existing Vue app.

You already have `/game` wired up in [`frontend/src/router/index.js`](file:///wsl.localhost/Ubuntu/home/sarb/transcendence/frontend/src/router/index.js#L12) and the nav link in [`frontend/src/App.vue`](file:///wsl.localhost/Ubuntu/home/sarb/transcendence/frontend/src/App.vue#L7), pointing to [`frontend/src/views/GameView.vue`](file:///wsl.localhost/Ubuntu/home/sarb/transcendence/frontend/src/views/GameView.vue).

---

### 1. Branch & split the code cleanly (great for 2 people)
Create a feature branch from `main` (e.g. `feat/local-pong`) and run `npm run dev` in `frontend/` to test live at `http://localhost:5173/game`.

Split the work into two files so logic and UI don't get tangled:
1. **`frontend/src/game/pong.js`** (pure JS, no Vue/DOM) — holds constants, initial state, and `step(state, input, dt)` physics/scoring.
2. **`frontend/src/views/GameView.vue`** — holds the `<canvas>`, keyboard listeners, `requestAnimationFrame` loop, drawing, and Start/Pause/Restart UI.

*(If you're pairing with Miroslav, one person can own `pong.js` physics/scoring and the other `GameView.vue` canvas rendering/input/UI.)*

---

### 2. Step-by-step implementation order

#### Step 1 — Define logical arena & initial state (`pong.js`)
Use fixed logical coordinates (e.g. `WIDTH = 800`, `HEIGHT = 500`) for all math:
- **Paddles:** `width: 12`, `height: 90`, `speed: 420` (px/sec), `left.x: 20`, `right.x: 800 - 20 - 12`, both centered vertically at `(HEIGHT - height) / 2`.
- **Ball:** `radius: 8`, centered at `(400, 250)`, velocity `(vx, vy)` starting at a base speed (e.g. `360` px/sec) at a shallow random angle (not straight vertical).
- **Match state:** `scores: { left: 0, right: 0 }`, `winScore: 5` (or `11`), `status: 'idle' | 'playing' | 'paused' | 'finished'`, `winner: null`.

#### Step 2 — Draw the board on `<canvas>` (`GameView.vue`)
- Add `<canvas ref="canvasRef" width="800" height="500">` and grab `canvasRef.value.getContext('2d')` in `onMounted`.
- Write a `render(ctx, state)` function:
  1. Fill background (`fillRect`).
  2. Draw dashed center line (`setLineDash` + `stroke`).
  3. Draw left and right paddles (`fillRect`).
  4. Draw ball (`arc` + `fill`).
- Confirm `/game` shows the court, two centered paddles, and the ball.

#### Step 3 — Track 2-player keyboard input (`GameView.vue`)
- Keep a reactive or plain `Set` of currently pressed keys via `window.addEventListener('keydown', ...)` and `'keyup'` in `onMounted` — **and remove both in `onUnmounted`** so listeners don't leak when leaving `/game`.
- Call `e.preventDefault()` on `ArrowUp`, `ArrowDown`, and `Space` while on the game view so the browser doesn't scroll.
- Convert pressed keys into simple directions every frame:
  - Left player (`W` / `S`): `-1` (up), `+1` (down), `0` (neither or both pressed).
  - Right player (`ArrowUp` / `ArrowDown`): `-1`, `+1`, `0`.

#### Step 4 — Set up the game loop with `deltaTime` (`GameView.vue`)
- Use `requestAnimationFrame(loop)` and compute `dt` in seconds:
  ```js
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05)
  ```
  *(Capping `dt` at `0.05` prevents the ball from teleporting if the player switches browser tabs.)*
- Only call `step(state, input, dt)` when `state.status === 'playing'`, then call `render(ctx, state)`.
- Cancel the animation frame in `onUnmounted`.

#### Step 5 — Paddle movement & clamping (`pong.js`)
- Update `paddle.y += dir * PADDLE_SPEED * dt`.
- Clamp `paddle.y` to `[0, HEIGHT - PADDLE_HEIGHT]` so paddles stop cleanly at the top and bottom edges.

#### Step 6 — Ball movement & top/bottom wall bounce (`pong.js`)
- Update `ball.x += ball.vx * dt` and `ball.y += ball.vy * dt`.
- Top wall (`ball.y - radius <= 0`): snap `ball.y = radius` and force `ball.vy = Math.abs(ball.vy)`.
- Bottom wall (`ball.y + radius >= HEIGHT`): snap `ball.y = HEIGHT - radius` and force `ball.vy = -Math.abs(ball.vy)`.
- *(Snapping the position + forcing the sign prevents the ball from getting trapped oscillating inside the wall.)*

#### Step 7 — Paddle collision & bounce angle (`pong.js`)
- Only check the left paddle when `ball.vx < 0`, and the right paddle when `ball.vx > 0` (prevents double hits):
  - Check rectangle/circle overlap between the ball and the paddle.
  - On hit, compute relative hit position from `-1` (top edge) to `+1` (bottom edge):
    `hit = (ball.y - (paddle.y + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2)`
  - Map `hit` to a bounce angle (e.g. up to `±45°`), flip horizontal direction, slightly increase speed (up to a cap) so rallies get faster, and snap `ball.x` outside the paddle face.

#### Step 8 — Scoring, ball reset & win condition (`pong.js`)
- Left goal (`ball.x + radius < 0`): increment `scores.right`.
- Right goal (`ball.x - radius > WIDTH`): increment `scores.left`.
- If either score hits `winScore`, set `status = 'finished'` and `winner = 'left' | 'right'`.
- Otherwise, reset the ball to `(WIDTH / 2, HEIGHT / 2)` and serve toward the player who was just scored on (optionally with a short 0.5–1s serve delay).

#### Step 9 — Controls & HUD (`GameView.vue`)
- Display live scores for **Player 1 (W / S)** and **Player 2 (↑ / ↓)** outside or at the top of the canvas.
- Add **Start**, **Pause / Resume** (also bind `Space` or `P`), and **Play Again** buttons driven by `state.status`.
- Show a simple winner banner when `status === 'finished'`.

---

### 3. Quick verification checklist before opening the PR
- Pressing `W` + `S` together stops the left paddle (`dir = 0`).
- Ball never gets stuck on top/bottom walls or inside paddles.
- Navigating away from `/game` and back resets cleanly with no duplicate `keydown` listeners or double-speed loops.
- Switching tabs and coming back doesn't warp the ball off-screen.
