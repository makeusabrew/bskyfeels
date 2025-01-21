import { EmojiParticle } from '../types'
import { handleVerticalBounce, randomVelocityChange, seededRandom } from './utils'

const MAX_PARTICLES = 1000

export class EmojiParticleSystem {
  private particles: EmojiParticle[] = []
  private nextParticleId = 0
  private hoveredParticle: EmojiParticle | null = null
  private canvas: HTMLCanvasElement
  private mouseX = 0
  private mouseY = 0
  private boundHandleMouseMove: (e: MouseEvent) => void
  private boundHandleClick: (e: MouseEvent) => void
  private trailHistory: { x: number; y: number; time: number; size: number }[][] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    // Bind event handlers once
    this.boundHandleMouseMove = this.handleMouseMove.bind(this)
    this.boundHandleClick = this.handleClick.bind(this)
    this.setupEventListeners()
  }

  private setupEventListeners() {
    // Remove any existing listeners first
    this.cleanup()

    // Ensure the canvas can receive pointer events
    this.canvas.style.pointerEvents = 'auto'

    // Add new listeners
    this.canvas.addEventListener('mousemove', this.boundHandleMouseMove)
    this.canvas.addEventListener('click', this.boundHandleClick)
    this.canvas.style.cursor = 'default'
  }

  private handleMouseMove = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect()
    this.mouseX = e.clientX - rect.left
    this.mouseY = e.clientY - rect.top

    const hoveredParticle = this.findHoveredParticle()

    if (hoveredParticle !== this.hoveredParticle) {
      this.hoveredParticle = hoveredParticle
      this.canvas.style.cursor = hoveredParticle ? 'pointer' : 'default'
    }
  }

  private handleClick = (e: MouseEvent) => {
    const hoveredParticle = this.findHoveredParticle()
    if (hoveredParticle) {
      const url = `https://bsky.app/profile/${hoveredParticle.post.authorId}/post/${hoveredParticle.post.postId}`
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  private findHoveredParticle(): EmojiParticle | null {
    // Check particles in reverse order (top to bottom visually)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i]
      const size = 18 * particle.variation.scale // Base font size * scale
      const hitboxSize = size * 2 // Larger hitbox for better UX

      if (Math.abs(this.mouseX - particle.x) < hitboxSize && Math.abs(this.mouseY - particle.y) < hitboxSize) {
        return particle
      }
    }
    return null
  }

  addParticle(emoji: string, sentiment: number, authorId: string, postId: string, isSpecial: boolean = false) {
    const id = this.nextParticleId++

    // Convert sentiment from [-1, 1] to [0, 1] for Y positioning
    const normalizedY = (sentiment + 1) / 2

    // Add some slight randomness to prevent emojis from being exactly in line
    const randomOffset = (Math.random() - 0.5) * 0.1
    const y = this.canvas.height * (normalizedY + randomOffset)

    // Special particles have different properties
    const scale = isSpecial ? 1.2 + seededRandom(id * 3) * 0.4 : 0.4 + seededRandom(id * 3) * 0.3
    // For rockets, rotate 225 degrees (pointing left and slightly down)
    const rotate = isSpecial ? 225 : (seededRandom(id * 4) - 0.5) * 45
    const opacity = isSpecial ? 1.0 : 0.6 + seededRandom(id * 5) * 0.3
    
    // Special particles move faster
    const baseVelocity = isSpecial 
      ? -3.0 - Math.random() * 1.0 // Between -3.0 and -4.0
      : -1.5 - Math.random() * 1 // Between -1.5 and -2.5
    const velocityVariation = isSpecial
      ? (Math.random() - 0.5) * 0.5 // Less variation for rockets
      : (Math.random() - 0.5) * 0.5

    const particle: EmojiParticle = {
      type: 'emoji' as const,
      id,
      x: window.innerWidth,
      y,
      baseY: y,
      emoji,
      sentiment,
      vx: baseVelocity + velocityVariation,
      vy: isSpecial ? (Math.random() - 0.5) * 0.3 : (Math.random() - 0.5) * 0.3,
      variation: {
        scale,
        rotate,
        opacity,
        isSpecial
      },
      post: {
        authorId,
        postId,
      },
    }

    this.particles.push(particle)
    if (isSpecial) {
      this.trailHistory[id] = []
    }

    if (this.particles.length > MAX_PARTICLES) {
      this.particles = this.particles.slice(-MAX_PARTICLES)
    }
  }

  update() {
    this.particles = this.particles.filter((particle) => particle.x > -(particle.variation.isSpecial ? 300 : 100))

    this.particles.forEach((particle) => {
      // Store trail history for special particles with random chance
      if (particle.variation.isSpecial && Math.random() < 0.7) {  // Only 70% chance to emit
        const trail = this.trailHistory[particle.id] || []
        // Add some random offset to trail position
        const offsetX = (Math.random() - 0.5) * 4
        const offsetY = (Math.random() - 0.5) * 4
        trail.push({ 
          x: particle.x + 15 + offsetX, 
          y: particle.y + 3 + offsetY, 
          time: Date.now(),
          size: 0.7 + Math.random() * 0.6  // Random size multiplier between 0.7 and 1.3
        })
        
        // Keep last 50 positions for longer trail
        if (trail.length > 50) {
          trail.shift()
        }
        this.trailHistory[particle.id] = trail
      }

      particle.x += particle.vx
      particle.y += particle.vy

      // Update rocket rotation based on movement direction
      if (particle.variation.isSpecial) {
        const angle = Math.atan2(particle.vy, -particle.vx) // Negative vx because rocket moves left
        particle.variation.rotate = (angle * 180 / Math.PI) + 220 // Convert to degrees and add 225° offset
      }

      const bounceResult = handleVerticalBounce(particle.y, particle.baseY, particle.vy)
      particle.y = bounceResult.y
      particle.vy = bounceResult.vy

      if (Math.random() < 0.01) {
        particle.vy = randomVelocityChange(particle.vy, 0.4)
      }
    })

    // Clean up trail history for removed particles
    const activeIds = new Set(this.particles.map(p => p.id))
    Object.keys(this.trailHistory).forEach(id => {
      if (!activeIds.has(Number(id))) {
        delete this.trailHistory[Number(id)]
      }
    })
  }

  render(ctx: CanvasRenderingContext2D) {
    // First render trails
    this.particles.forEach((particle) => {
      if (particle.variation.isSpecial) {
        const trail = this.trailHistory[particle.id] || []
        if (trail.length > 1) {
          // Draw each trail point as an expanding circle
          trail.forEach((point, index) => {
            const age = Date.now() - point.time
            const maxAge = 2000 // 2 seconds max age for trail points
            if (age < maxAge) {
              const progress = age / maxAge
              const baseWidth = 5 * particle.variation.scale * point.size
              const width = baseWidth * (1 + progress * 4) // Expand from base size to 5x
              const alpha = 0.8 * (1 - progress) * (0.7 + Math.random() * 0.3) // Random variation in opacity
              
              // Draw expanding circle with gradient
              const gradient = ctx.createRadialGradient(
                point.x, point.y, 0,
                point.x, point.y, width
              )
              
              // Add slight random variation to colors
              const blueShift = -20 + Math.random() * 40 // ±20 blue variation
              gradient.addColorStop(0, `rgba(0, 231, ${255 + blueShift}, ${alpha})`)     // Bright cyan core
              gradient.addColorStop(0.3, `rgba(30, 144, ${255 + blueShift}, ${alpha * 0.7})`) // Dodger blue
              gradient.addColorStop(0.7, `rgba(0, 0, ${255 + blueShift}, ${alpha * 0.4})`)    // Pure blue
              gradient.addColorStop(1, 'rgba(25, 25, 112, 0)')                 // Dark blue to transparent
              
              ctx.beginPath()
              ctx.fillStyle = gradient
              ctx.arc(point.x, point.y, width, 0, Math.PI * 2)
              ctx.fill()
            }
          })
        }
      }
    })

    // Then render particles
    this.particles.forEach((particle) => {
      ctx.save()
      ctx.translate(particle.x, particle.y)
      ctx.rotate((particle.variation.rotate * Math.PI) / 180)
      ctx.scale(particle.variation.scale, particle.variation.scale)

      // Special particles get a glow effect
      if (particle.variation.isSpecial) {
        ctx.shadowColor = 'rgba(0, 231, 255, 0.8)'
        ctx.shadowBlur = 15
        ctx.fillStyle = '#fff'
      } else {
        const verticalPosition = particle.y / this.canvas.height
        if (verticalPosition > 0.5) {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.15)'
        } else {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.15)'
        }
      }

      // Draw the emoji with hover effect
      ctx.globalAlpha = particle.variation.opacity * (particle === this.hoveredParticle ? 1 : 0.8)
      ctx.font = '18px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      if (!particle.variation.isSpecial) {
        ctx.fillStyle = '#fff'
      }
      ctx.fillText(particle.emoji, 0, 0)

      ctx.restore()
    })
  }

  cleanup() {
    if (!this.canvas) return
    this.canvas.removeEventListener('mousemove', this.boundHandleMouseMove)
    this.canvas.removeEventListener('click', this.boundHandleClick)
    this.canvas.style.cursor = 'default'
    this.hoveredParticle = null
  }
}
