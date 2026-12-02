export const ARENA = {
  width: 800,
  height: 500,
}

export const PADDLE = {
  width: 12,
  height: 90,
  margin: 20,
  speed: 420, // pixels per second
}

export const BALL = {
  radius: 8,
  baseSpeed: 360,
  maxSpeed: 720,
  speedStep: 1.05,
}

export const WIN_SCORE = 5

export function createBall(direction = Math.random() < 0.5 ? 1 : -1) {
  // Random launch angle between -30° and +30° so it never serves straight up/down
  const maxAngle = Math.PI / 6
  const angle = (Math.random() * 2 - 1) * maxAngle

  return {
    x: ARENA.width / 2,
    y: ARENA.height / 2,
    vx: Math.cos(angle) * BALL.baseSpeed * direction,
    vy: Math.sin(angle) * BALL.baseSpeed,
    speed: BALL.baseSpeed,
  }
}

export function createInitialState() {
  const startY = (ARENA.height - PADDLE.height) / 2

  return {
    paddles: {
      left: {
        x: PADDLE.margin,
        y: startY,
      },
      right: {
        x: ARENA.width - PADDLE.margin - PADDLE.width,
        y: startY,
      },
    },
    ball: createBall(),
    scores: {
      left: 0,
      right: 0,
    },
    status: 'idle', // 'idle' | 'playing' | 'paused' | 'finished'
    winner: null,   // null | 'left' | 'right'
  }
}

const MAX_BOUNCE_ANGLE = Math.PI / 4 // ±45°

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function movePaddles(state, input, dt) {
  const maxY = ARENA.height - PADDLE.height
  state.paddles.left.y = clamp(
    state.paddles.left.y + input.left * PADDLE.speed * dt,
    0,
    maxY,
  )
  state.paddles.right.y = clamp(
    state.paddles.right.y + input.right * PADDLE.speed * dt,
    0,
    maxY,
  )
}

function handleWallCollision(ball) {
  if (ball.y - BALL.radius <= 0) {
    ball.y = BALL.radius
    ball.vy = Math.abs(ball.vy)
  } else if (ball.y + BALL.radius >= ARENA.height) {
    ball.y = ARENA.height - BALL.radius
    ball.vy = -Math.abs(ball.vy)
  }
}

function collidePaddle(ball, paddle, bounceDir) {
  const closestX = clamp(ball.x, paddle.x, paddle.x + PADDLE.width)
  const closestY = clamp(ball.y, paddle.y, paddle.y + PADDLE.height)
  const dx = ball.x - closestX
  const dy = ball.y - closestY

  if (dx * dx + dy * dy > BALL.radius * BALL.radius) return

  const paddleCenter = paddle.y + PADDLE.height / 2
  const hitOffset = clamp((ball.y - paddleCenter) / (PADDLE.height / 2), -1, 1)
  const angle = hitOffset * MAX_BOUNCE_ANGLE

  ball.speed = Math.min(ball.speed * BALL.speedStep, BALL.maxSpeed)
  ball.vx = Math.cos(angle) * ball.speed * bounceDir
  ball.vy = Math.sin(angle) * ball.speed
  ball.x = bounceDir === 1
    ? paddle.x + PADDLE.width + BALL.radius
    : paddle.x - BALL.radius
}

function awardPoint(state, scorer, serveDir) {
  state.scores[scorer] += 1
  if (state.scores[scorer] >= WIN_SCORE) {
    state.status = 'finished'
    state.winner = scorer
  } else {
    state.ball = createBall(serveDir)
  }
}

function checkScoring(state) {
  if (state.ball.x + BALL.radius < 0) {
    awardPoint(state, 'right', -1)
  } else if (state.ball.x - BALL.radius > ARENA.width) {
    awardPoint(state, 'left', 1)
  }
}

export function step(state, input, dt) {
  if (state.status !== 'playing') return

  movePaddles(state, input, dt)

  state.ball.x += state.ball.vx * dt
  state.ball.y += state.ball.vy * dt

  handleWallCollision(state.ball)

  if (state.ball.vx < 0) {
    collidePaddle(state.ball, state.paddles.left, 1)
  } else if (state.ball.vx > 0) {
    collidePaddle(state.ball, state.paddles.right, -1)
  }

  checkScoring(state)
}
