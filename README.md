# Big Bang Game

Open `index.html` directly in a desktop browser. The prototype uses Canvas 2D and plain JavaScript and runs offline without installation.

Keep index.html, cosmos.js, matter.js, hud.js, lessons.js and transitions.js together. Use WASD or arrows, Shift to sprint, P or Esc to pause, G for elements and B for substances. Change the substance shortcut in the pause menu.

The first two waves teach steering, contact and dashing through live keyboard prompts. New mechanics get a separate lesson as they appear. Dismiss one with the close button. Use Pause to replay the current lesson, review controls or turn lessons off. The setting persists between runs.

In Pause, hold the backtick key to reveal developer controls. While holding it, press W or click Skip wave to skip one wave. Planet setup, starting elements, practice recipes, population and reaction settings are in this panel. Releasing the key, losing focus or leaving Pause locks it again. Completing the epilogue still offers normal Planet access.

The opening follows the first particles into the tutorial in three eight-second scenes. The four-scene ending follows the same material through stars and the young Sun to the planets. Press P to pause or resume either sequence. Space, Esc or the skip button advances to the first tutorial introduction or the completion menu. Replay the opening from Pause during the first tutorial or replay the ending from the completion menu.

Each tutorial and main wave begins with a short scene about the cosmic era, the process you are about to play and its objective. Scale changes happen within the same scene. Simulation time, decay and hints wait for the scene to end. Objective introductions play in full and gameplay starts automatically. Press P to pause or select Replay wave intro in the pause menu to watch again without restarting the wave.

Completing an objective starts a 4.2-second illustrated recap before the next introduction or the epilogue. Delivery recaps show the substances in delivery order. Space or Esc advances just one scene. Pause lets you replay the current recap.

Bind a neutron to form deuterium, then collect another proton and neutron to make helium-4. The 20 main waves advance immediately on contact with the last required target. The wave bar shows progress. During delivery waves it also shows the selected recipe or the product ready to deliver. Each element has one count. Hover or focus a stack to expand the isotopes and charge states, then hover or tab to a configuration to see its particles and electron shells. Counts exclude the player. The lower-left panel shows the main objective and any available recovery actions.

The tutorial highlights a suitable target. After that the ring and offscreen arrow appear after 60 seconds without progress, 90 seconds for bonding, helium burning and the last two waves, 120 seconds for wave 15 and 150 seconds for wave 16. The pulsing ring checks for a closer eligible target once per second. After another 30 seconds without progress, Skip wave appears under the objective. It advances directly to the next scene without awarding a delivery. Pausing freezes the timer. Losing and repeating a step does not reset it.

The arena expands and contracts around persistent bodies, with faster motion in hot stellar stages, inward drift in clouds and outward drift in stellar ejecta. Relative density uses compressed gameplay values. The camera scale stays fixed during these changes. Gas gathering, carbon and oxygen fusion, later molecular waves and rocky growth use a larger arena sized by population settings so merging and absorption do not shrink the field.

## Cosmic fields

In molecular waves the dark purple background marks a fixed dark matter well. Near the core the pull reaches 90% of your current dash speed. Hold Shift and steer directly away to escape. After eight seconds where normal movement cannot overcome gravity, a reminder appears. Only the pale foreground gas accepts deliveries. White ripples radiate from gravity sources, including growing bodies in the later waves. These outlines stay visible independently of the timed hints.

Moving nuclei with 12 or more nucleons can exchange momentum with passing free protons, neutrons and electrons. A pass behind a moving nucleus can increase speed, while one ahead can reduce it. Free particles coast during close passes and for two seconds afterward before ambient speed control resumes. The simulation uses softened inverse-square gravity with exaggerated strengths for play. Gravity between real subatomic particles is far too weak to do this.

Purple wisps at the boundary represent dark energy. Each campaign wave adds 0.65% of the local arena radius to the expansion allowance. Cloud collapse can still shrink the arena. These are stylised visual and gameplay effects, not a physical model of dark energy acting inside a cloud.

## Reactions and control

The wave sets the goal and incoming ingredients. Player and ambient particles share the same reaction rules. Positive ions can capture electrons, bare nuclei can fuse along supported pathways, and atoms can form any recipe in the gallery. A molecule can keep reacting if its structure starts a longer recipe. For example, CO can become CO₂ before reaching the cloud.

Light nuclei through helium retain easy capture. Heavier charged nuclei need a more direct impact or a hotter environment to fuse. The game uses the ambient speed setting as a heat proxy. Two large nuclei have a lower chance of merging even above the threshold. Free neutrons bypass the charge barrier.

Fast, direct impacts from a free proton or neutron can knock one to four nucleons out of a nucleus heavier than helium-4. Slower or glancing collisions can still fuse. This is a simplified spallation effect. The incoming particle rebounds, and fragments have a brief window to separate before reacting again.

The arena checks for free ingredients separately from its overall population. A missing objective target gets priority. When too much matter is bound up in large nuclei, extra ingredients and occasional fast protons or neutrons enter from the edge. Near-empty arenas refill more quickly.

Press X to undo the last attachment or eject an electron from a single atom. Fast incompatible impacts can also ionise atoms or break bonds. When a control transfer is offered, hold E during contact to react with that particle instead. Clouds absorb all particles immediately on contact, even loose atoms and incomplete molecules. If you enter early, control passes to a suitable starting atom without delivery credit. Deliveries count once per requested formula, in either order. In wave 16 any three distinct catalogue products count.

Molecules move as one body. In atom view each atom and shared electron has its own circular hitbox. In particle view collisions follow individual protons, neutrons and orbiting electrons. Bond lines, orbit paths and empty spaces do not block movement. The same circles determine contact with other species, clouds and arena walls.

## Main waves

- 1–4. Contact three free protons and then four free electrons as any species. Contact counts even if the particles react. Then neutralise helium-4 and hydrogen. High-speed impacts can remove electrons.
- 5–6. Assemble helium hydride and molecular hydrogen. Carry each structure into the cloud. One cloud stays fixed in world space throughout consecutive molecular waves. It absorbs the structure and control passes to the nearest available starting atom for the next recipe. X releases the most recent bond.
- 7–12. Merge with cold gas 10 times in wave 7, encounter ionisation and stellar fusion, then merge with enriched gas 10 times in wave 12. Loose gas forms clumps of up to four units. The collecting core can grow beyond that limit.
- 13–16. Neutralise oxygen and build compounds in enriched gas. Deliver CO, then water and ammonia in either order, then any three different products. In waves 15 and 16, press P to choose a remaining recipe or R to cycle before attaching atoms.
- 17–20. Make 10 merges per wave as you grow from dust to a protoplanet. In all six gathering waves, collecting a clump adds its full mass and counts as one merge. Only your own merges count.

Between waves, existing bodies keep moving. When a different starting atom is needed, touch a suitable starting particle to transfer control. Ingredients enter from the arena edge. A brief animation explains changes of scale, with the same positions and velocities carried into the new view. The player follows successive examples of matter across cosmic history. Movement and contact controls stay consistent. The game saves isotope and substance discoveries separately in browser storage.

## Planet and decay

Choose Enter Planet after the epilogue or hold backtick in Pause to explore Planet with custom settings. The periodic table and substance gallery keep your discoveries across runs. Start as a neutral atom or bare nucleus of any of the 118 elements, or choose a practice recipe to spawn every required atom immediately. You control the first atom. The remaining ingredients appear in rings, with the earliest ingredients closest to you.

Planet samples neutral atoms from a whole-planet composition model. Initial populations and replacement atoms use the 78 elemental concentrations in [Langmuir and Broecker, chapter 7, table 7-2](https://sseh.uchicago.edu/doc/Langmuir_and_Broecker_ch_7_compressed.pdf#page=17). Each mass concentration is divided by the representative isotope mass number to approximate relative atom counts. Reactions change the mix during play. Use the element picker for rare elements and those outside the model.

Discover all 118 elements and unlock all 815 recipes to reveal the planet and the element you inhabit. Both pickers mark completed entries. The reveal follows your starting atom through the bonds of your current molecule. Replay it from the Planet pause menu.

In Planet mode, tap or hold 1 for protons, 2 for neutrons or 3 for electrons. Press X to separate a molecule before editing its nucleus. Removing a proton releases an electron too if the remaining atom would have excess electrons. You keep the last proton. New elements and isotopes go into the periodic table automatically. Planet nuclei have no automatic decay or neutron limit. Fast impacts can still knock particles loose.

On contact, compatible atoms and fragments rearrange according to their combined composition. A complete catalogue structure takes priority over an unfinished one. Otherwise the game looks for a compatible recipe with the fewest missing atoms. Ingredients can wait for a missing bonding partner, and you can press X to undo the last merge. Only a completed structure unlocks a recipe.

This is a gameplay approximation of stability. Each composition has one catalogue structure. The game does not calculate energies or compare isomers.

The 815 recipes include salts and straight-chain hydrocarbons through 100 carbons. Practice a 100-carbon alkane to build C100H202. Long chains wrap into rows for display. The catalogue models selected bonding patterns and omits other structures such as arbitrary branches and rings.

In the campaign, bare nuclei can combine up to atomic number 118 within the game's neutron limits. A countdown beside the composition preview shows impending decay. Below atomic number 84, nuclei from lithium onward with a large excess of neutrons or protons shed individual particles and fragment more easily on impact. From atomic number 84 onward, each decay emits a helium fragment and reduces the parent's proton and neutron counts by two each. A bound nucleus breaks its compound apart when it decays. The timers and decay paths are artistic choices. They do not predict isotope lifetimes.

Run node transitions.test.cjs to check interactive lessons, pause controls, gallery search, the opening, 22 wave cinematics, ending, playback controls, restart, Planet composition and discovery, particle ejection, long-chain practice and species stack tooltips. Run node reactions.test.cjs to check the catalogue, cloud reuse, control transfers, fusion thresholds and decay.

## Simulation choices

The fixed-step simulation uses approximate shell drawings, bounded electric forces and simplified reaction pathways. In particular, the stellar waves combine steps of hydrogen and helium burning. The recipe gallery includes simplified formula units for salts, silica and metallic iron. The last waves count bulk parcels instead of tracking every atom. Sizes and durations are compressed for play. Planet mode uses the same chemical recipes, with a pause-menu option to disable them.

Timeline reference: https://science.nasa.gov/asset/webb/first-stars-timeline-of-the-universe/
