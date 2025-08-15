export default class Pulse {
  constructor(x, y, startTime, duration) {
    this.x = x;
    this.y = y;
    this.startTime = startTime;
    this.duration = duration;
    this.maxRadius = 100; // Maximum radius the pulse will grow to
    this.color = "rgba(100, 255, 100, 0.7)"; // Base color with transparency
  }

  isActive(currentTime) {
    return currentTime - this.startTime < this.duration;
  }

  draw(ctx, currentTime) {
    const elapsed = currentTime - this.startTime;
    const progress = elapsed / this.duration;

    // Calculate current radius and opacity
    const radius = progress * this.maxRadius;
    const opacity = 0.7 * (1 - progress); // Fade as it grows

    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `transparent`;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Optional: Add a faint fill
    ctx.fillStyle = `rgba(100, 255, 100, ${opacity * 0.4})`;
    ctx.fill();
  }

  getCurrentRadius(currentTime) {
    const elapsed = currentTime - this.startTime;
    const progress = Math.min(elapsed / this.duration, 1);
    return progress * this.maxRadius;
  }
}
