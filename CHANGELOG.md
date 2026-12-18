# Changelog

## 1.12.0

### Cartridges per console (new)
- The launch animation knows six cartridges now, not one: **Switch card, DS card, 3DS card, NES cart, SNES cart and GBA cart**, each with its own size, outline, label and plastic. A console cartridge is pushed home with a heavier clunk than a card clicking in.
- **GameCube's small disc**: an 80 mm disc in a smaller well, instead of a full-size 120 mm one. Also used by the Wii looks. It is set **per collection** (press a collection in *Looks → Collections* → *Disc size*), because one console frame can be shared by collections that want different discs; left on Automatic it is read from the collection's console overlay, so a GameCube or Wii frame still gets the small disc with no setup.
- The **GBA cartridge** is drawn as one: a wide grey slab with the label across the top, a ridged lip along the bottom and the contacts recessed behind it. It used to be a tall, dark, notched card, which is a Switch game card. Its landscape label is printed with the game's **banner art**, since a portrait cover cropped into that strip shows only the middle of the cover; the case itself keeps the cover.
- Both are picked from the name, so an overlay or collection called SNES, GBA, 3DS, Famicom or GameCube gets the right one with no setup. Each overlay can also be set by hand, and there is a default for everything else under *Case shape*.

### Console overlays from SteamGridDB (new)
- Paste a SteamGridDB image address in *Looks → Colours → Console overlays* and the frame is downloaded straight to the Deck; no Desktop Mode, no file copying. You can still drop pictures into the folder by hand.
- Overlays belong to a **collection**, not to the look system: press a collection and pick its console. Every game in it gets that console's printed cover with its own art inside the window. Only collections you actually set one on count, and if a game is in two of them the smaller collection wins, so a 40-game "PS3" beats a 300-game "Favourites" and never flips between restarts. Overlays set the old way are moved across for you.
- The self-check counts how many covers really show their overlay. A cover Steam draws without a wrapper element has nowhere to put the frame and quietly falls back to its plain colour, which looked like the overlay only working on some games.
- **A console takes two frames**: a tall one for the normal covers and a wide one for Home's banner art. Give both the same name and they pair up; which slot a frame lands in is decided by the picture's own shape, so a file dropped into the folder by hand lands right either way. A console with only one frame still works, and that frame is fitted to the other shape rather than stretched.
- Case shape and cartridge settings belong to the console, so its two frames always agree. Disc size is a collection's own setting instead.
- **A default console overlay**, under Colours, for every game no collection overlay and no look of its own covers. A game's or collection's own look still wins over it, so it behaves like the default colour it stands in for.
- Overlays can be removed from the panel, and any game or collection using one is cleaned up with it.
- Only `https://…steamgriddb.com` addresses are accepted, the file type is checked from its first bytes (not its name), and the size is capped at 2 MB.

### Cases on Home's banner art (new)
- The game you played last on Home uses wide banner art instead of a portrait cover, so it was the one tile that stayed flat while everything around it was a case. *Banner art too*, under "Also on Home and game pages", gives it one as well.
- The hinge, colour band and sleeve edge are laid out for a wide cover, so they read at the same thickness as on a portrait case rather than being stretched.
- **Every effect now reaches banner art**: the plastic sleeve, gloss, colour band, wear and the full 3D box with its spine, top and back, the foil shine and the gentle float on hover. Steam draws banner art as a bare `<img>`, and nothing can be put inside a picture -- no child element and no `::after` either -- so it could only ever be given a coloured edge and a shadow. The case is drawn by a layer placed over the picture instead, the same trick the console frames use, and the picture's flat coloured edge comes off now that the side is a real 3D face. A picture that is itself the tile Steam moves still has none: a layer beside it would not turn with it, and the self-check says so.

### Which screens get cases
- **Cases on the collections screen** can be switched off, so the list of collections stays flat and the cases start once you press into one. On by default, so nothing changes unless you ask.
- **Fixed: no option about screens worked at all.** *Also on Home and game pages* did nothing either -- cases turned up everywhere whatever it was set to. Steam's UI is one single page: the window's address stays where it started no matter which screen you move to, and that address was the only thing the plugin had to go on, so Home, a game's page, a collection and the library grid all looked identical to it and every screen counted as the library. The plugin now asks Steam's own router which screen a window is on, and falls back to the address only when the router cannot be reached. A screen is also recognised by the shape of its route rather than one fixed prefix, so `/library/home` and `/home` both count, as do `/library/app/440` and `/app/440`.
- **Cases stay out of other plugins' pages.** The change-artwork pages that the SteamGridDB and PlayHub plugins add are full pages of cover art on a route of their own, and an unknown route used to count as the library grid, so every piece of art you were picking from turned into a 3D case. Now that Steam's router can be asked, a screen that is not one of the library's own gets no cases at all -- those pages, the store, settings, friends, and this plugin's own page. An address the router could not be asked for is still treated as before, so this never switches cases off by guessing.
- The self-check names the screen Steam says you are on, how it was read and whether cases are on there, so this is visible in one line instead of having to be guessed from the covers.

### Fixed: the game art came out over the console frame
- On banner art, the picture and the case paint drifted on hover while the console frame between them stayed still, so the art slid out from behind the frame's window and uncovered its border. The drift now moves the one element that holds all three, as a wrapped cover has always done, so the frame travels with the picture it is printed over.
- The picture, the frame and the case paint also all sat at the same depth once a cover turned. Inside a 3D view depth decides what is on top, not `z-index`, so which of them came out in front was the renderer's choice and differed from cover to cover. They are now spaced out at fixed depths, in the order a wrapped cover has them: the game art, the frame over it, then the case's own gloss, band and sleeve.
- The case paint and the (invisible) front face of the 3D box were coplanar too, which could make the paint blink away behind it. The face now sits a hair in front.

### Shine colour (new)
- The foil shine's colour is yours now: type a hex code under *Effects → Foil shine on hover*, as in the CSS Loader theme's "Game Cover Shine Animation Color", with six presets to hand, a live preview, and brightness and opacity sliders. Default is the same plain white as before.

### Fixed
- **A collection's colour did nothing once it had a console overlay, and its case went black.** The overlay replaced the look outright, so the colour of the case itself was read off the frame picture's own border -- black for most console frames -- and picking red in *Looks → Collections* changed nothing. A colour you pick by hand for the collection (or for one game of it) now paints the case: its spine, edges, back and the side it turns on. With nothing picked the frame's own colour is still used, so existing overlays look exactly as they did. The printed front stays the console's, colour band and all, and the Collections list shows both (`Overlay: Switch - Secret Console red case`).
- **The disc's rim never drew, and its hub was the wrong size.** The rings are written as fractions of the disc's radius, but CSS measures a radial gradient to the farthest corner, which on a square is 1.41x that. Every ring sat ~41% too far out and the rim highlight at 96-98% fell outside the disc entirely. The rings now use `closest-side` and the hub matches a real CD (15 mm hole, 26 mm clamping ring on 120 mm).
- **The insert animation showed a blank disc for non-Steam games.** Steam's own cover addresses (`/assets/<id>/…`) exist only for real Steam app ids, so for a Playnite, emulator or launcher shortcut three of the four addresses tried were certain misses and the case fell back to a plain colour. Shortcuts are now recognised and skipped, Steam's capsule art is asked for them too instead of being pre-filtered out, and more of your own art is tried.
- **A cover that hadn't finished loading was used as artwork anyway.** Steam loads covers lazily, so its address can still be a placeholder; it is now checked before use and otherwise joins the search with the rest.
- A hand-made cover that is nearly square is no longer rejected as "not a portrait cover".
- *Check what it found* and the saved report now explain where the last animation's artwork came from: the game it asked for, whether its cover was on screen, every address tried and what each one did. One press diagnoses a blank disc.

## 1.11.1
### Near-zero cost
- **Resting covers are flat now.** Before, every cover on screen was a full 3D object with its own GPU layers (in a 36-game Home row: 210 promoted elements and 70 3D overlay layers on top of Steam's own). Now resting covers are plain 2D paint with the same look (gloss, band, sleeve, wear, shadow): 0 extra layers. Only the game you are on becomes 3D, and it stays 3D until it has turned back, so the turn in and out look the same as before.
- **Nothing animates forever.** The gentle drift used to loop endlessly on the game you are on; it now plays two slow cycles and stops.
- **Sleeps while you play.** While a game is running the plugin stops watching Steam's pages, stops its timer and pauses its animations; when the game closes it catches up with one scan.
- Removed an invisible spine layer that every cover carried.

### Fixed
- **Insert and eject animations showed a plain black case and disc with the 3D cases switched off.** The animation took its art from the 3D-tagged cover, and with 3D off nothing is tagged; the fallback asked Steam for the art and gave up after 0.6 s. It now finds the game's cover on screen by itself, and otherwise tries Steam's art, your custom art (`customimages`) and Steam's standard cover address all at once, taking the best one that loads within 1.5 s.

## 1.11.0
### Eject animation (new, its own switch)
- When you quit a game, the case flies out and opens, the disc (or game card) comes back out of the slot, drops into its tray, and the case closes and flies back to its place. Its own switch under *Insert animation*, with a **Preview the eject** button; it works without the insert animation too.
- Sounds: the case opens, the drive spins down and pushes the disc out, it drops into the tray, the case shuts.
- Waits until Steam's window is back after the game closes (up to 8 seconds).

### Shrink-wrap tear on first launch (new)
- A sealed game (never played, or set to *Sealed* itself) gets its shrink-wrap torn off when you launch it: the glossy wrap with the gold seal is gripped, ripped in two and the pieces fly off, then the case opens as usual. With crinkle and rip sounds.
- A game you set to *Sealed* yourself switches to normal wear after that. Games sealed because they were never played switch on their own once Steam has played them.

### Less motion (new)
- *Full motion*, *Less on battery* or *Less motion* (Effects). Less motion turns off the drifting, the foil shine and the leaning neighbours. The covers stay 3D.
- *Less on battery* follows Steam's charger state and switches back when you plug in.

### Other
- The insert and eject animations no longer start in a window that isn't laid out yet; the eject tries again a moment later.
- `npm test` also checks the less-motion settings.

## 1.10.3
- **Fixed the insert animation sometimes playing twice.** Steam reports a launch twice: when you press Play, and again when the game is actually running. The second report was ignored only for 15 seconds, so when Steam Cloud sync (or a cloud conflict dialog that restarts the launch) took longer, the animation played again. Now each launch plays it once, until that game has exited. Pressing Play again after closing or cancelling still plays it.
- `npm test` replays Steam's launch reports (cloud sync delay, restarted launch, relaunch...) and checks the animation plays exactly once per launch.

## 1.10.2
Update from 1.9.0: install the new zip the same way as before. It replaces the old version and keeps all your looks, wears, names and settings.

### Fixed: huge, blocky ghost with a white ring around the focused game on Home
- Steam's Home draws every cover twice: the real cover inside the tile you move onto (a role=link Focusable), and a blurred glow copy in a box right next to it, outside that tile. Steam's class names are scrambled now, so the plugin no longer recognised the copy and turned it into a case too. On focus that copy was tilted, un-blurred and drawn on top of the real cover.
- The copy is now recognised by where it sits (same picture, next to the cover, outside Steam's focus target), is never turned into a case, and keeps Steam's own glow. When two copies can't be told apart, both are kept, so the real cover is never dropped.
- Works whichever of the two Steam creates first, and when Steam re-creates them. On Home the panel now shows about as many "glow/reflection copies left alone" as covers.

### Template frames (new)
- Use printed console frames instead of plain colours. Put frame pictures (PNG, WebP or JPG, 2:3, for example the SteamGridDB collection "Templates" by MANE0395) in `~/homebrew/settings/3d-game-cases/templates/` and press **Reload templates** (Looks, colours and presets → Colours → Templates).
- Every picture appears as a look next to the colours and can be set as the default, per collection or per game. The game's own cover art is drawn inside the frame's window and the frame over it, on the resting cover and on the 3D case.
- The window is found automatically. If one is off, add `<same name>.json` next to the picture, for example `{"window":[0.04,0.11,0.04,0.04]}` (left, top, right, bottom, as fractions of the frame).
- Nothing is downloaded or included in the plugin; only files you put in that folder are used. Works with the fallback injection too.

### Other
- The tilt no longer picks up a strong perspective that Steam sets on a parent (it could magnify the case); the plugin sets its own. Very wide items get a slightly smaller tilt.
- Covers whose tilting item is the cover itself keep their gloss, band and sleeve.

## 1.9.0
Update from 1.8.2: install the new zip the same way you installed 1.8.2. It replaces the old version and keeps all your looks, wears, names and settings.

### Insert animation (new, with its own switch)
- **Its own section and switch** in the panel; it works with the 3D cases switched off.
- Plays the moment you press **Play**, in the library or on a game page.
- The case flies out with a little overshoot, a light sweeps across the cover, and it opens on its hinge with a soft glow in the game's colour behind it.
- The disc (or a game card for cartridge looks) is printed with the game's cover art (your custom art first, then Steam's) and is already in the tray when the case opens. It lifts with a wobble, swings along an arc, spins up and is pulled into the slot, which sits in a bezel and lights up, with a small jolt when it clicks. Then the case snaps shut and flies back to its place.
- **Timing:** *Before game logo* (covers the screen, Steam's logo shows after it) or *After game logo* (Steam's logo first, then the animation, before Steam's small loading animation).
- **Insert sounds:** the case clicks open, the disc lifts, slides into the slot, the drive spins up, the case snaps shut. Made with Web Audio, no sound files.
- Self-check: new "Play button seen" line.

## 1.8.2
- Renamed to **Finally 3D Game Cases**.
- Steam's focus outline is never cut by the case or its shadow any more.
- Fixed the emergency safe-mode path in the panel and README (`~/homebrew/settings/3d-game-cases/SAFE_MODE`).

## 1.8.1
- Fixed a one-frame dark flicker over the selected cover (cover and background shared one depth plane).

## 1.8.0
- Plastic sleeve edge and rounded keepcase corners.
- Pick-up animation when you open a game.
- Neighbouring games lean away, like books on a shelf.
- Animation speed: Calm / Normal / Snappy.
- Self-check lists other themes and warns when they also change the cases.

## 1.7.x
- Smooth turn in and out; the spine name was removed.
- The case stays inside its own slot (hinges on its right edge).
- Built against Valve's current Steam UI: the glow copy is left alone, Steam's focus lift and perspective are replaced, the 3D is never flattened.
- First-run self-check, saved reports in `~/Downloads`, fallback injection through Steam's debug port, safe mode, per-game wear.

## 1.6 and earlier
- Per-game and per-collection looks, 21 console presets, custom colours, case shapes, wear (also from playtime), bulk assign, editable console names, experimental launch animation, non-Steam game support.
