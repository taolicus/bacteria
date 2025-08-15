import Matter from "matter-js";
import { randomBetween } from "./math.js";
import Pulse from "./pulse.js";

const Engine = Matter.Engine,
  Render = Matter.Render,
  Runner = Matter.Runner,
  Bodies = Matter.Bodies,
  Composite = Matter.Composite,
  Body = Matter.Body;

const engine = Engine.create();

engine.gravity.y = 0;

const render = Render.create({
  element: document.body,
  engine: engine,
  options: {
    width: 800,
    height: 600,
    wireframes: false,
    background: "#000",
  },
});

engine.world.bounds = {
  min: { x: 0, y: 0 },
  max: { x: render.options.width, y: render.options.height },
};

const walls = [
  Bodies.rectangle(render.options.width / 2, 0, render.options.width, 20, {
    isStatic: true,
    render: { fillStyle: "#900", strokeStyle: "#000" },
  }),
  Bodies.rectangle(
    render.options.width / 2,
    render.options.height,
    render.options.width,
    20,
    {
      isStatic: true,
      render: { fillStyle: "#900", strokeStyle: "#000" },
    }
  ),
  Bodies.rectangle(0, render.options.height / 2, 20, render.options.height, {
    isStatic: true,
    render: { fillStyle: "#900", strokeStyle: "#000" },
  }),
  Bodies.rectangle(
    render.options.width,
    render.options.height / 2,
    20,
    render.options.height,
    {
      isStatic: true,
      render: { fillStyle: "#900", strokeStyle: "#000" },
    }
  ),
];

function createBacterium() {
  const angle = Math.random() * Math.PI;
  const radius = randomBetween(10, 20);
  const x = randomBetween(60, render.options.width);
  const y = randomBetween(60, render.options.height);
  const markerX = x + Math.cos(angle) * radius * 0.7;
  const markerY = y + Math.sin(angle) * radius * 0.7;

  const bacteriaBody = Bodies.circle(x, y, radius, {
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

  const directionMarker = Bodies.circle(markerX, markerY, radius * 0.3, {
    render: { fillStyle: "#FFF" },
  });

  const bacterium = Body.create({
    parts: [bacteriaBody, directionMarker],
    angle: angle,
  });

  bacterium.move = () => {
    var forceMagnitude = 0.001;

    // Random direction changes
    if (Math.random() < 0.01) {
      Matter.Body.setAngularVelocity(
        bacterium,
        (Math.random() > 0.5 ? 1 : -1) * Math.random() * Math.PI * 2 * 0.001
      );
    }

    // Sudden bursts of speed
    if (Math.random() < 0.05) {
      forceMagnitude *= (Math.random() > 0.5 ? 1 : -1) * 25;
    }

    const forceX = Math.cos(bacterium.angle) * forceMagnitude;
    const forceY = Math.sin(bacterium.angle) * forceMagnitude;

    Matter.Body.applyForce(bacterium, bacterium.position, {
      x: forceX,
      y: forceY,
    });
  };

  // Add pulse properties
  bacterium.pulse = {
    lastPulseTime: 0,
    pulseInterval: randomBetween(1000, 3000), // ms between pulses
    activePulses: [],
  };

  bacterium.emitPulse = function (currentTime) {
    if (currentTime - this.pulse.lastPulseTime > this.pulse.pulseInterval) {
      const position = this.position;
      this.pulse.activePulses.push(
        new Pulse(
          position.x,
          position.y,
          currentTime,
          1000 // pulse duration in ms
        )
      );
      this.pulse.lastPulseTime = currentTime;

      // Randomize next pulse interval for organic feel
      this.pulse.pulseInterval = randomBetween(1000, 3000);
    }
  };

  bacterium.updatePulses = function (currentTime) {
    this.pulse.activePulses = this.pulse.activePulses.filter((pulse) =>
      pulse.isActive(currentTime)
    );
  };

  // Add color state properties
  bacterium.colorState = {
    baseColor: "#0F0", // Original color
    affectedUntil: 0,
    affectedColor: "#F00", // Color when hit by pulse
    effectEndTime: 0,
    effectDuration: 500,
    isAffected: false,
  };

  bacterium.updateAppearance = function (currentTime) {
    if (
      this.colorState.isAffected &&
      currentTime >= this.colorState.effectEndTime
    ) {
      this.colorState.isAffected = false;
      this.colorState.currentColor = this.colorState.baseColor;

      // Directly update render styles
      this.parts[1].render.fillStyle = this.colorState.currentColor;
    }
  };

  return bacterium;
}

var bacteria = [];

for (let i = 0; i < 1; i++) {
  bacteria.push(createBacterium());
}

Composite.add(engine.world, [...bacteria, ...walls]);

Render.run(render);
const pulseContext = render.context;
var runner = Runner.create();
Runner.run(runner, engine);

Matter.Events.on(engine, "beforeUpdate", function () {
  const currentTime = Date.now();

  bacteria.forEach(function (bacterium) {
    bacterium.pulse.activePulses.forEach((pulse) => {
      pulse.draw(pulseContext, currentTime);
    });
    bacterium.updateAppearance(currentTime);
    bacterium.move();
    // bacterium.emitPulse(currentTime);
    bacterium.updatePulses(currentTime);
    bacterium.pulse.activePulses.forEach((pulse) => {
      bacteria.forEach((receiver) => {
        if (bacterium !== receiver) {
          const dist = Matter.Vector.magnitude(
            Matter.Vector.sub(receiver.position, { x: pulse.x, y: pulse.y })
          );
          const pulseRadius = pulse.getCurrentRadius(currentTime);

          if (dist < pulseRadius && !receiver.colorState.isAffected) {
            // Trigger color change
            receiver.colorState.isAffected = true;
            receiver.colorState.effectEndTime =
              currentTime + receiver.colorState.effectDuration;
            receiver.colorState.currentColor = "#F00"; // Yellow when hit

            // Immediate visual update
            receiver.parts[1].render.fillStyle =
              receiver.colorState.currentColor;
          }
        }
      });
    });
  });
});
