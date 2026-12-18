# Sonny & Billie: Ocularis

A two-player co-op platform game set on Ocularis, Planet of the Eyeballs. Sonny and Billie collect star crystals, rescue three friendly eyes to open the fortress gate, and defeat King Bloodshot.

The whole game is one file: `index.html`. It needs no build step.

## Play

- **On one iPad:** tap *Play on one iPad*. Use *Swap* to switch heroes.
- **On two iPads:** both open the game link. One taps *Play together*, then *Start a new game* and reads out the 4-letter code. The other taps *Play together*, types the code and taps *Join*.

Two-iPad play needs an internet connection. The iPads connect directly to each other (WebRTC), using the free PeerJS service to find each other.

## Controls

| Action | Touch | Keyboard |
|---|---|---|
| Move | Left and right buttons | Arrow keys or A/D |
| Jump | Big up button | Up, W or Space |
| Blaster (Sonny) / Shield (Billie) | Lightning or shield button | X, Z or Enter |
| Swap hero (one iPad only) | Swap | Tab or Q |

## Host it with GitHub Pages

1. In this repo, go to **Settings > Pages**.
2. Under *Build and deployment*, set *Source* to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
3. After a minute or two the game is live at `https://<your-username>.github.io/sonny-billie-ocularis/`.
4. On each iPad, open that link in Safari, tap **Share > Add to Home Screen**.

## Testing on one computer

Open the game in two tabs with `?net=local` on the end of the address. The tabs talk to each other without going online.
