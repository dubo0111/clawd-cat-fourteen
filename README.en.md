[简体中文](README.md) · English

<p align="center"><img src="previews/idle.webp" width="260" alt="Shisi tucks in a paw and blinks"></p>

# Clawd Cat · Fourteen

Build a Clawd on Desk theme from transparent PNG sequences. The packer aligns clips to a shared ground line, checks every frame’s alpha channel and timing, and writes a ZIP you can import. The cat above is Shisi. These previews were made with Google Flow using the owner’s photos. Supply your own frames to create a theme.

| Wave | Stretch | Yawn |
|---|---|---|
| ![Wave](previews/01-wave.webp) | ![Stretch](previews/03-stretch.webp) | ![Yawn](previews/09-yawn.webp) |

## Run the demo

Use Node.js 22.20 or newer and npm in the source directory.

```sh
npm ci
npm test
npm run demo
```

The demo prints the path to a ZIP containing a floating teal ball. In Clawd on Desk, open Settings → Themes → User themes and import the ZIP. Keep the default idle animation set to the theme default. Local import checks used macOS and Clawd on Desk 1.7.0.

## Use your own footage

Export 2–600 square RGBA PNGs per action, 128–2048 pixels wide, with a fully transparent margin on every side. Use a fixed camera and consistent scale. Filenames sort numerically. Use a whole frame rate from 1 to 60.

```sh
npm run build -- ./frames my-pet 24
npm run build -- pet.config.json --out ./dist
```

The first command builds a single loop. For the second, create frames/idle, frames/wave and frames/working alongside [the config](pet.config.json). Remove optional actions you do not have. Use keys from theme.json states, plus wave for a click reaction. Unspecified states use idle. Set baseline in each action to override the estimated ground line in pixels measured from the top. Use a short lowercase ID starting with a letter, followed by letters, digits or hyphens (2–40 characters total).

Each build gets a separate output directory. The ZIP limit is 80 MiB. Open [preview.html](preview.html) locally in Chrome or Edge and select the exported WebP files in assets. Use Space to play and the arrow keys to step. The viewer stays offline. The packer does not generate video, remove backgrounds or reproduce the full Shisi interaction set.

## Rights

Code and configuration use [MIT](LICENSE). Documentation text uses [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with credit to dubo0111 / Clawd Cat · Fourteen. [Preview media](ASSETS_LICENSE.md) have separate personal-use terms with limited GitHub permissions. See [third-party notices](THIRD_PARTY_NOTICES.md) and [contributing](CONTRIBUTING.md). This independent project is unaffiliated with Anthropic and Clawd on Desk.
