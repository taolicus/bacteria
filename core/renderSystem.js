export const setupRenderSystem = (render, bacteria) => {
  return {
    drawPulses: (currentTime) => {
      bacteria.forEach((bacterium) => {
        bacterium.pulse.activePulses.forEach((pulse) => {
          pulse.draw(render.context, currentTime);
        });
      });
    },
  };
};
