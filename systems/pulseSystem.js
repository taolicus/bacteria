import Matter from "matter-js";

export const setupPulseSystem = (engine, bacteria, renderSystem) => {
  Matter.Events.on(engine, "beforeUpdate", function () {
    const currentTime = Date.now();

    // Let the render system handle drawing
    renderSystem.drawPulses(currentTime);

    bacteria.forEach((bacterium) => {
      bacterium.pulse.activePulses.forEach((pulse) => {
        bacterium.checkPulseCollision(pulse, currentTime, bacteria);
      });

      bacterium.updateAppearance(currentTime);
      bacterium.move();
      // bacterium.emitPulse(currentTime);
      bacterium.updatePulses(currentTime);
    });
  });
};
