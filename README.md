# Sonny & Billie: Space Adventure

A two-player co-op platform game. Sonny and Billie fly from planet to planet to rescue the princess. On each planet they collect star crystals, free three friends to open the gate, and beat the boss at the end.

## Planets

| # | Planet | What's new | Boss |
|---|---|---|---|
| 1 | Ocularis, Planet of the Eyeballs | Bounce pads, floating islands, slime pits | King Bloodshot |
| 2 | Glacia, the frozen moon | Slippery ice, crumbling ledges, falling icicles, wind, a giant snowball chase, ice walls | Grumbleflake, a snow golem in ice armour |
| 3 to 6 | Fungara, Magmor, Aquaria, Vortex Citadel | Coming soon | |

## Hero skills

| Skill | Who | How |
|---|---|---|
| Blaster | Sonny | Tap the lightning button |
| Charged shot (from Glacia) | Sonny | Hold the lightning button, then let go. Smashes ice walls and frozen friends |
| Shield | Billie | Tap the shield button. Bounces shots back and protects Sonny too if he's close |
| Double jump (from Glacia) | Billie | Tap jump again in the air |
| Team jump | Both | Land on your partner's head to bounce extra high |

**Helper mode** is on by default for Sonny and off for Billie. It gives easier jumps, softer hits, no penalty for falling in, a faster charge and an auto-aiming blaster. Toggle it on the title screen.

Progress and best crystal counts are saved on each iPad.

## Play

- **On one iPad:** tap *Play on one iPad*, then choose a planet. Use *Swap* to switch heroes.
- **On two iPads:** both open the game link. One taps *Play together*, then *Start a new game* and reads out the 4-letter code. The other taps *Play together*, types the code and taps *Join*. The first iPad then chooses the planet.

Two-iPad play needs an internet connection. The iPads connect directly to each other (WebRTC), using the free PeerJS service to find each other.

## Controls

| Action | Touch | Keyboard |
|---|---|---|
| Move | Left and right buttons | Arrow keys or A/D |
| Jump | Big up button | Up, W or Space |
| Blaster (Sonny) / Shield (Billie) | Lightning or shield button | X, Z or Enter (hold for a charged shot) |
| Swap hero (one iPad only) | Swap | Tab or Q |

## Code layout

No build step. Plain script files loaded by `index.html`:

- `js/core.js`: canvas, maths, sky, audio, particles, input
- `js/art.js`: heroes, eyeballs, star crystals
- `js/world.js`: level loader, physics, hazards, enemies, drawing
- `js/net.js`: two-iPad networking
- `js/levels/*.js`: one file per planet (layout, art, enemies, boss)
- `js/game.js`: menus, world map, save, HUD, main loop

## Host it with GitHub Pages

1. In this repo, go to **Settings > Pages**.
2. Under *Build and deployment*, set *Source* to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. After a minute or two the game is live at `https://<your-username>.github.io/sonny-billie-ocularis/`.
4. On each iPad, open that link in Safari, tap **Share > Add to Home Screen**.

## Testing on one computer

Open the game in two tabs with `?net=local` on the end of the address. The tabs talk to each other without going online.
