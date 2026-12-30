# MARVINS

A fast, responsive portfolio for Minecraft plugin development, custom builds, and server setup.

## Run locally

Open `index.html` in a browser, or serve the repository root with any static web server:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Personalize before sharing

1. Edit `site-config.js` and add your real Fiverr URL, Discord username, Discord invite, and contact email. Empty values intentionally render as setup notes instead of fake links.
2. Replace each clearly marked portfolio slot in `index.html` with real project details and screenshots. WaypointKit is a self-initiated demonstration, not commissioned work; keep that distinction clear.
3. Replace the GitHub profile if your preferred public profile differs.
4. Update the page title, description, and social metadata in `index.html` if your public brand wording changes.

The inquiry form does not send data to a server. It generates a brief in the visitor's browser and copies it to their clipboard; when an email is configured, it also offers an email draft. No visitor data is collected.

## Current configuration

- GitHub: <https://github.com/Marvelade13>
- Discord: `Marvins13`
- Email: `marvellousadebanjo1@gmail.com`
- Fiverr: not yet configured
- Discord server invite: not configured

The portfolio uses clearly labelled placeholders where real work has not been provided. The WaypointKit plugin is original self-initiated demonstration work, not commissioned client work. Its source and build instructions are in `examples/waypoint-kit`.

For a domain, a strong personal brand option is `marvins.dev`. Other available choices should be checked through a registrar before purchase. A custom domain can be added later without changing the portfolio structure.

## Research note

Fiverr search listings, Discord server discovery, and the SpigotMC wiki were attempted during setup, but external DNS resolution was unavailable. The design therefore avoids claims about competitor performance or buyer statistics and uses common portfolio usability patterns without attributing them to specific sellers.

## Publish

The public portfolio is published with GitHub Pages at <https://marvelade13.github.io/marvins-minecraft-portfolio/>. The workflow in `.github/workflows/pages.yml` deploys the repository root whenever changes are pushed to `main`; it can also be started manually from the Actions tab.
