# Big Bang Game

Open `index.html` directly in a desktop browser. The prototype uses Canvas 2D and plain JavaScript and runs offline without installation.

The first visit opens a controls card. Steer with WASD or the arrow keys. Bind a neutron to form deuterium, then collect a proton and a neutron to form helium-4. The same nucleus carries into 20 main waves. Steer through each dashed white survey ring and stay in the arena until the wave timer expires. An edge pointer locates off-screen rings. The bottom-right diagram previews the corresponding neutral atom.

Hold Shift to sprint. Press P or Esc to pause or resume. The pause screen also offers controls, a tutorial restart, and a free sandbox.

## Sandbox experiments

The simulation runs at 120 fixed steps per second. The development controls change the population used for the next arena spawn and toggle reactions for a bounce-only comparison. Electrons bounce. Nuclei conserve their nucleons across fusion and fragmentation.

Compatible nuclei merge on contact at any approach speed. The combined proton and neutron counts must fall within the current wave's limits. Incompatible nuclei bounce. Above 215 units/s relative speed, each participating composite can also eject one nucleon. Fragments have 0.45 seconds of reaction protection. Electrons only bounce.

## Main-wave playtest

The tutorial starts in a 380-unit-wide arena. Arena width scales with nucleon count to the power 0.18 and a gradually increasing epoch scale. The boundary and particle positions ease together. Later stellar and nebular environments concentrate particles into local groups within the wider arena. These are playtest scales, not measured cosmic distances or densities.

Each of the ten epochs lasts two waves. Wave durations rise from 81 to 100 seconds, and the survey quota rises from two to five rings. Timers total 30 minutes 10 seconds. Steering to unfinished rings can extend that time. Survey quotas, speeds, and density are provisional. Growth is limited to lithium until the first stars and reaches neon in later waves. Isotope binding is simplified. The last wave ends with a completion message.

Timeline reference: https://science.nasa.gov/asset/webb/first-stars-timeline-of-the-universe/
