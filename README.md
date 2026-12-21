# GlitchLab Web

[Open the darkroom](https://lucassogna.github.io/rx-link/)

Edit photos and video locally in a WebGL 2 browser. Start with the demo, choose a film profile, then explore nine procedural textures in Lab. Tap a value to enter a precise number.

Photos export as JPEG or PNG up to 15 MP. Video recording requires MediaRecorder, runs in real time without sound and is limited to 1920 px on the long side. GitHub Pages logs IP addresses for security.

GlitchLab is an independent creative photography project. All film simulations are artistic interpretations. All trademarks belong to their respective owners. No affiliation or endorsement is implied.

## Light and curves

Adjust whites, blacks, exposure, contrast, shadows, highlights, saturation, temperature, tint and RGB highlight color. Mask A and Mask B each have independent adjustments. Use a radial or linear mask and drag on the image, or select a luminance range. Masks stay in frame coordinates on video. The master and individual RGB curves each have five adjustable nodes. These controls affect decoded images, not raw sensor data.


## Masks and cropping

Choose Light → Mask A or B, then Radial or Square. Drag to position and pull a corner to resize. In Crop, drag the edges or corners and move the frame from inside. Presets provide starting shapes.

[Download for Mac](https://github.com/lucassogna/rx-link/releases/latest) · Apple Silicon, macOS 14+. The native apps also offer on-device subject and background masks for photos and experimental Wi-Fi import from compatible UPnP ContentDirectory cameras. Camera testing is limited to the Sony RX100 III. The web editor opens local files.

For still images, Subject and Background use a local color selection starting at the edges. Tap the background to sample a color, then tune tolerance and softness. It works best with contrasting, simple backgrounds. This differs from Apple Vision in the native apps.

In Export, enable Exact photo size and enter width and height. A different aspect ratio crops the center to fill the output without stretching.
