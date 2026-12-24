# File folder of the Streambot server

[🇩🇪 Deutsch](README.md) · 🇬🇧 English

This is where the streamers' files are kept (installed overlays, `alerts.json`, sounds, images). The Streambot server mounts this folder as `/data/files` (see `streambot-server/docker-compose.yml`).

There used to be a separate web server here (Caddy + Samba). It is no longer needed: the Streambot server delivers the overlays itself.

Please do not delete the folder `overlays/`; it contains your data.
