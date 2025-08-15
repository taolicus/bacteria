import Matter from "matter-js";
import { randomBetween } from "../core/math.js";
import Pulse from "./pulse.js";

export class Bacterium {
  constructor(x, y, radius, angle) {
    this.radius = radius;
    this.markerX = x + Math.cos(angle) * radius * 0.7;
    this.markerY = y + Math.sin(angle) * radius * 0.7;

    const bacteriaBody = Matter.Bodies.circle(x, y, radius, {
      angle: angle,
      density: 0.01,
      frictionAir: 0.01,
      restitution: 0.01,
      friction: 0.1,
      frictionStatic: 0.01,
      inertia: 1000,
      render: {
        fillStyle: "#0F0",
      },
    });

    const directionMarker = Matter.Bodies.circle(
      this.markerX,
      this.markerY,
      radius * 0.3,
      {
        render: { fillStyle: "#FFF" },
      }
    );

    this.body = Matter.Body.create({
      parts: [bacteriaBody, directionMarker],
      angle: angle,
    });

    this.pulse = {
      lastPulseTime: 0,
      pulseInterval: randomBetween(1000, 3000),
      activePulses: [],
    };

    this.colorState = {
      baseColor: "#0F0",
      affectedUntil: 0,
      affectedColor: "#F00",
      effectEndTime: 0,
      effectDuration: 500,
      isAffected: false,
      currentColor: "#0F0",
    };
  }

  move() {
    let forceMagnitude = 0.001;

    // Random direction changes
    if (Math.random() < 0.01) {
      Matter.Body.setAngularVelocity(
        this.body,
        (Math.random() > 0.5 ? 1 : -1) * Math.random() * Math.PI * 2 * 0.001
      );
    }

    // Sudden bursts of speed
    if (Math.random() < 0.05) {
      forceMagnitude *= (Math.random() > 0.5 ? 1 : -1) * 25;
    }

    const forceX = Math.cos(this.body.angle) * forceMagnitude;
    const forceY = Math.sin(this.body.angle) * forceMagnitude;

    Matter.Body.applyForce(this.body, this.body.position, {
      x: forceX,
      y: forceY,
    });
  }

  emitPulse(currentTime) {
    if (currentTime - this.pulse.lastPulseTime > this.pulse.pulseInterval) {
      const position = this.body.position;
      this.pulse.activePulses.push(
        new Pulse(
          position.x,
          position.y,
          currentTime,
          1000 // pulse duration in ms
        )
      );
      this.pulse.lastPulseTime = currentTime;
      this.pulse.pulseInterval = randomBetween(1000, 3000);
    }
  }

  updatePulses(currentTime) {
    this.pulse.activePulses = this.pulse.activePulses.filter((pulse) =>
      pulse.isActive(currentTime)
    );
  }

  updateAppearance(currentTime) {
    if (
      this.colorState.isAffected &&
      currentTime >= this.colorState.effectEndTime
    ) {
      this.colorState.isAffected = false;
      this.colorState.currentColor = this.colorState.baseColor;
      this.body.parts[1].render.fillStyle = this.colorState.currentColor;
    }
  }

  checkPulseCollision(pulse, currentTime, otherBacteria) {
    otherBacteria.forEach((receiver) => {
      if (this !== receiver) {
        const dist = Matter.Vector.magnitude(
          Matter.Vector.sub(receiver.body.position, { x: pulse.x, y: pulse.y })
        );
        const pulseRadius = pulse.getCurrentRadius(currentTime);

        if (dist < pulseRadius && !receiver.colorState.isAffected) {
          receiver.colorState.isAffected = true;
          receiver.colorState.effectEndTime =
            currentTime + receiver.colorState.effectDuration;
          receiver.colorState.currentColor = "#F00";
          receiver.body.parts[1].render.fillStyle =
            receiver.colorState.currentColor;
        }
      }
    });
  }
}

export const createBacterium = (width, height) => {
  const angle = Math.random() * Math.PI;
  const radius = randomBetween(10, 20);
  const x = randomBetween(60, width);
  const y = randomBetween(60, height);
  return new Bacterium(x, y, radius, angle);
};
