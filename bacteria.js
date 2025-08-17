import { createEngine, createRunner } from "./core/engine.js";
import { createRenderer } from "./core/renderer.js";
import { createWalls } from "./entities/walls.js";
import { createBacterium } from "./entities/bacterium.js";
import { setupPulseSystem } from "./systems/pulseSystem.js";
import { setupRenderSystem } from "./core/renderSystem.js";
import Matter from "matter-js";

// Initialize core systems
const engine = createEngine();
const render = createRenderer(document.body, engine);
const runner = createRunner();

// Create game entities
const walls = createWalls(render.options.width, render.options.height);
const bacteria = Array(100)
  .fill()
  .map(() => createBacterium(render.options.width, render.options.height));

// Add all entities to the world
Matter.Composite.add(engine.world, [...bacteria.map((b) => b.body), ...walls]);

// Setup systems
const renderSystem = setupRenderSystem(render, bacteria);
setupPulseSystem(engine, bacteria, renderSystem);

// Start the engine and renderer
Matter.Render.run(render);
Matter.Runner.run(runner, engine);
