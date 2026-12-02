<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { ARENA, BALL, PADDLE, createInitialState, step } from '@/game/pong'

const canvasRef = ref(null)
const state = reactive(createInitialState())

const pressed = new Set()
let ctx = null
let rafId = null
let lastTime = 0

function normalizeKey(key) {
  return key.length === 1 ? key.toLowerCase() : key
}

function getInput() {
  const left = (pressed.has('s') ? 1 : 0) - (pressed.has('w') ? 1 : 0)
  const right = (pressed.has('ArrowDown') ? 1 : 0) - (pressed.has('ArrowUp') ? 1 : 0)
  return { left, right }
}

function startGame() {
  if (state.status === 'finished') {
    Object.assign(state, createInitialState())
  }
  state.status = 'playing'
}

function togglePause() {
  if (state.status === 'playing') state.status = 'paused'
  else if (state.status === 'paused') state.status = 'playing'
}

function resetGame() {
  Object.assign(state, createInitialState())
  state.status = 'playing'
}

function draw() {
  if (!ctx) return

  // Arena background
  ctx.fillStyle = '#111'
  ctx.fillRect(0, 0, ARENA.width, ARENA.height)

  // Center dashed line
  ctx.strokeStyle = '#444'
  ctx.lineWidth = 2
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(ARENA.width / 2, 0)
  ctx.lineTo(ARENA.width / 2, ARENA.height)
  ctx.stroke()
  ctx.setLineDash([])

  // Paddles
  ctx.fillStyle = '#fff'
  ctx.fillRect(state.paddles.left.x, state.paddles.left.y, PADDLE.width, PADDLE.height)
  ctx.fillRect(state.paddles.right.x, state.paddles.right.y, PADDLE.width, PADDLE.height)

  // Ball
  ctx.beginPath()
  ctx.arc(state.ball.x, state.ball.y, BALL.radius, 0, Math.PI * 2)
  ctx.fill()
}

function loop(timestamp) {
  if (!lastTime) lastTime = timestamp
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05)
  lastTime = timestamp

  step(state, getInput(), dt)
  draw()

  rafId = requestAnimationFrame(loop)
}

function onKeyDown(e) {
  if (['ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
    e.preventDefault()
  }
  if (e.key === ' ' && !e.repeat) {
    if (state.status === 'idle' || state.status === 'finished') startGame()
    else togglePause()
    return
  }
  pressed.add(normalizeKey(e.key))
}

function onKeyUp(e) {
  pressed.delete(normalizeKey(e.key))
}

function onBlur() {
  pressed.clear()
}

onMounted(() => {
  ctx = canvasRef.value.getContext('2d')
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
  draw()
  rafId = requestAnimationFrame(loop)
})

onUnmounted(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', onBlur)
})
</script>

<template>
  <section class="game-page">
    <h1>Pong</h1>

    <div class="hud">
      <span>P1 (W / S): <strong>{{ state.scores.left }}</strong></span>
      <span>P2 (↑ / ↓): <strong>{{ state.scores.right }}</strong></span>
    </div>

    <canvas
      ref="canvasRef"
      :width="ARENA.width"
      :height="ARENA.height"
      class="board"
    />

    <div class="controls">
      <button v-if="state.status === 'idle'" @click="startGame">Start</button>
      <button v-else-if="state.status === 'playing'" @click="togglePause">Pause</button>
      <button v-else-if="state.status === 'paused'" @click="togglePause">Resume</button>
      <button v-if="state.status !== 'idle'" @click="resetGame">Restart</button>
    </div>

    <p v-if="state.status === 'paused'">Paused (press Space or Resume)</p>
    <p v-if="state.status === 'finished'" class="winner">
      {{ state.winner === 'left' ? 'Player 1' : 'Player 2' }} wins!
    </p>
  </section>
</template>

<style scoped>
.game-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.hud {
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: 800px;
  font-size: 1.25rem;
}

.board {
  width: 100%;
  max-width: 800px;
  aspect-ratio: 800 / 500;
  border: 2px solid #444;
  display: block;
}

.controls {
  display: flex;
  gap: 0.5rem;
}

.winner {
  font-size: 1.25rem;
  font-weight: bold;
}
</style>
