# **App Name**: Space Cat Navigator

## Core Features:

- Ship Movement: Control the cat-ship using 'Q' (left) and 'W' (right) keys for horizontal movement.
- Asteroid Generation: Dynamically generate asteroids with varying sizes and speeds.
- Shooting Mechanism: Enable the cat-ship to shoot projectiles to destroy asteroids with the spacebar. Each shot costs 5% energy.
- Energy Management: Implement an energy system with a maximum of 100. Energy depletes with shooting and regenerates 1% per second when autopilot is off.
- Hull Integrity: Track hull integrity with a maximum of 20. Collisions with asteroids reduce hull by 3, leading to game over when depleted.
- Text Command Interface: The player can enter text commands that serve as tools: 'meow' (enable autopilot), 'purr' (disable autopilot), 'meow-meow' (destroy all asteroids, costs 50% energy), 'purr-meow' (full recharge, limited to 3 uses). The LLM uses reasoning to assess how text commands can best influence some parameter of the game.
- Score Tracking: Maintain a score based on asteroids destroyed and time survived.
- Energy Indicator: UI element displaying the current energy percentage.
- Hull Indicator: UI element showing the current and maximum hull value.
- Autopilot Status Indicator: UI element indicating whether autopilot is currently enabled or disabled.
- PurrCharge Counter: UI element displaying the remaining uses of the 'purr-meow' command (full recharge), with a maximum of 3 uses.
- Command Input Field: Text input field where the player can enter special commands.
- Energy Pickup: When an asteroid is destroyed, spawn an energy pickup at that location. Energy pickups give +10% energy when collected.
- Ejection Sequence: When hull reaches 0, show escape pod moving up for 2 seconds, display "Cat saved!", then show explosion and "Again?" message.
- Autopilot Energy Drain: Improved autopilot drains energy at 1% per second (net effect is 0% change considering regeneration). Basic navigation module has 1.0s delay before movement starts.
- Command Feedback: Show feedback above console for 3 seconds when invalid commands are entered or resources are insufficient.

## Style Guidelines:

- Primary color: Electric blue (#7DF9FF) to evoke a futuristic and cosmic atmosphere.
- Background color: Dark grayish-blue (#293133) to enhance the contrast of the game elements against the dark space backdrop.
- Accent color: Yellow (#FFFF00) for highlights and interactive elements to draw the user's attention.
- Body and headline font: 'Space Grotesk' sans-serif, to provide a computerized, techy feel.
- Use minimalist vector icons for the HUD elements (energy, hull, score).
- Simple, uncluttered layout to focus on the game action. HUD elements are placed in the corners.
- Subtle animations for ship movement and asteroid explosions. Smooth transitions between game states.