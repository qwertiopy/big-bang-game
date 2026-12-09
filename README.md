# Big Bang Game

Open `index.html` directly in a desktop browser. The prototype uses Canvas 2D and plain JavaScript and runs offline without installation.

The first visit opens a controls card. Steer with WASD or the arrow keys. Bind a neutron to form deuterium, then collect a proton and a neutron to form helium-4. The same nucleus carries into the first main-wave arena. The bottom-right diagram previews the corresponding neutral atom.

Hold Shift to sprint. Press P or Esc to pause or resume. The pause screen also offers controls, a tutorial restart, and a free sandbox.

## Sandbox experiments

The simulation runs at 120 fixed steps per second. The development controls change the population used for the next arena spawn, adjust the maximum binding speed, and toggle reactions for a bounce-only comparison. Electrons bounce. Nuclei conserve their nucleons across fusion and fragmentation.

This first experiment uses one collision body per nucleus and relative-speed thresholds. A gentle collision can bind a light nucleus, an intermediate impact bounces, and a fast impact on a composite can eject a nucleon. These rules are gameplay abstractions. The initial range is limited to hydrogen and helium nuclei. Heavy-element progression and nuclear stability modelling are still open.

Compare normal approaches with sprinting into the same target. If accidental binding dominates, the next experiment is an explicit bind input. An energy-based rule could distinguish impacts by mass but would make the result harder to predict from speed alone. Playtest these choices before designing tutorial waves.
