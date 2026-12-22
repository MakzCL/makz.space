# SEND trailer brief (single source of truth)

SEND is a free voice, video and text chat app for friends. The trailer is a mock-epic movie trailer whose hero turns
out to be a derpy quokka. The joke: the narrator and music are deadly serious, the quokka is not.

## Mascot: Hex the quokka (working name, from the hexagon logo)
- Lovable, goofy, sweet: never mean, never a stereotype of a disabled person. The humour is happy cluelessness.
- Round pear-shaped body, oversized head (about 45% of height), small round ears, tiny arms, big hind feet, thick
  short tail. Permanent huge quokka smile, two small buck teeth, little tongue tip out. Big glossy wide-set eyes
  pointing very slightly in different directions, tiny highlights. Warm brown fur (#A8743F), cream belly and muzzle
  (#EBCFA0), dark nose (#2A1B14).
- Wears a SEND Yellow headset, slightly too big and crooked, with a mic boom and a hexagon on each ear cup.
- Style: polished vinyl-toy / modern animated film. Clean shapes, soft fur feel, readable at icon size.

## Brand
SEND Yellow #F7BA00, Ink #0E0E0D, panels #121211 and #141413, white text. Flat: no glass, no white outlines, no noise
or stripe textures, no generic purple/blue AI gradients. Logo and wordmark: /home/user/makz.space/syndo/brand-kit
(SVG); the S-to-hexagon morph paths are in syndo/desktop-tauri/dist/splash.css and syndo/web/src/styles.css
(startup-morph). Do not distort the logo beyond that official morph. App font: see syndo/web.

## Format
1920x1080, 24 fps, 45.0 s (1080 frames). 3D is animated and rendered at a full 24 fps with motion blur (this replaces the earlier 12 poses a second idea).

## Timeline
| Time | Shot | Picture | Narrator |
|---|---|---|---|
| 0.0-6.0 | S1 3D | Black. A shaft of yellow light, dust, a colossal dark hexagon monolith, slow push in | "In a world of dropped calls... and silent group chats..." |
| 6.0-9.0 | S2 3D | Heroic silhouette on the monolith, back-lit, headset, cape-like wind | "One hero will answer." |
| 9.0-13.0 | S3 3D | Lights snap on, music cuts out. It is Hex, chewing a leaf, one eye drifting, slow blink, tiny wave | "...That's him? ...Okay." |
| 13.0-14.0 | S4 | Hex slaps a giant yellow button, music slams back in | (none) |
| 14.0-19.0 | M1 motion | Voice call grid popping in, speaking rings on the beat. Title: CLEAR VOICE | "Crystal clear voice." |
| 19.0-24.0 | M2 motion | Go live, stream fills the frame. Title: GO LIVE IN ONE CLICK | "Go live in one click." |
| 24.0-29.0 | M3 motion | Themes repaint the app on each beat. Title: MAKE IT YOURS | "A place that looks like you." |
| 29.0-33.0 | M4 motion | Emotes and reactions burst through chat. Title: EMOTES EVERYWHERE | "Emotes. So many emotes." |
| 33.0-36.0 | S5 3D | Hex dancing in the headset under yellow light | (none) |
| 36.0-41.0 | M5 motion | S spins, folds to hexagon, opens to S, becomes the SEND wordmark. "Everything's free. Really." | "SEND. Everything's free. Really." |
| 41.0-45.0 | S6 | Music ends. Hex peeks up beside the wordmark, headset slips over its eyes. Line: Get SEND free | "...Good job, buddy." |

## Rules for everyone
- Work only in /tmp/claude-0/s/477577258929/scratchpad/trailer/<your folder>. Do not edit, commit or push the repo at
  /home/user/makz.space; read it only. Do not deploy or publish anything.
- No em or en dashes in any text. Only claim features SEND really has (check syndo/site/index.html and the app).
- Do not name or show other companies' products, real people's names or copyrighted art. Invented names only.
- Never send the user's name, email or other personal details to an outside service.
- The machine has 4 CPU cores, no GPU, 15 GB RAM, shared by several agents. Use at most the threads you are given.
- 3D engine: Blender 5.3 as the Python module bpy (python3, already installed), Cycles CPU only. EEVEE is far slower here.
- Look at your own output with the Read tool, criticise it honestly, and iterate before reporting. Report what is
  finished, what is weak, and exact file paths.

## Locked audio sync (overrides the timeline where they differ)
Exact times are in audio/final/cues.json (sync_points, narrator, effects, beats). Key ones: light shaft 0.25, silhouette
6.0, lights on 9.0, chews 9.45 and 10.12, slow blink 11.42, tiny wave 12.45, button slap 13.5 (not 13.0), call pops
14.0/14.25/14.5/15.0/15.5/16.0, go live click 19.5, theme ticks every 0.5 from 24.5 to 28.5, emote pops 29.5 to 32.875,
logo spin 36.0, hexagon lock 37.0, logo opens 37.5, wordmark lands 38.0, peek 41.4, headset slip 42.2 (clack 42.6),
end squeak 44.25.

## Quality bar: feature-film character animation
The user wants the highest production value possible. Every 3D frame must hold up as a still.
- Acting first: clear silhouettes, anticipation, overlap and follow-through on ears, tail, belly and headset, breathing
  and weight in every hold, eyes leading the head. No pose pops, no floaty linear motion, no foot sliding.
- Camera: motivated moves, real lens choices, depth of field, parallax. Lighting: key, fill, rim, volumetric shafts that
  tell the story. Hex keeps the fur (no smooth-skin shortcut in close shots).
- Finish: motion blur, subtle bloom, contact shadows, one consistent grade. NO film grain, noise, scan lines, white
  outlines or glassy borders: the user dislikes them. Denoised frames must not shimmer or crawl.
- 3D frame count: S1 to S4 cover 0.0 to 14.0 (336 frames), S5 33.0 to 36.0 (72), S6 41.0 to 45.0 (96): 504 frames.

## Pipeline between agents
- mascot/: Hex (hex.blend, hex_rig.py, RIG.md). Owned by the character artist, who may still polish it; the control
  names stay stable. Others load Hex with hex_rig.load() and never edit those files.
- sets/: sets.py with one function per shot that builds the set, props, lights and world into the current scene.
- anim/: one script per shot that loads the set and Hex, then keys acting and camera. Produces animatics, then finals.
- comp/: post pipeline that takes EXR or PNG frames and produces the finished shots and the edit.
- Shared scene convention: metres-like units where Hex stands on z=0 at the origin facing -Y; 24 fps; scene frame 1 is
  the first frame of that shot; the local time is (frame-1)/24.
