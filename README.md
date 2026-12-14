# Digital Time Capsule

A browser-based digital time capsule application for creating notes and optional image attachments locked behind a scheduled unlock date and live countdown timer.

**Live Demo:** [https://rishav-raj-genx.github.io/Digital-Time-Capsule/](https://rishav-raj-genx.github.io/Digital-Time-Capsule/)

## Features

- **Time-Locked Capsules:** Save notes with a title, message body, `Private` or `Public` visibility tag, and optional uploaded image preview.
- **Custom Date & Time Picker:** Interactive calendar modal with month navigation, past-date disabling, and 30-minute time slot selection.
- **Live Unlock Countdown:** Displays real-time remaining days, hours, minutes, and seconds for locked capsules, automatically revealing content when the target timestamp arrives.
- **Summary Metrics & Deletion:** Tracks Total, Locked, and Unlocked capsule counts in `localStorage`.

## Tech Stack

- HTML5 (`<dialog>`-role picker modal, `FileReader` base64 image upload)
- CSS3 (dark gradient UI, responsive grid & modal scrolling)
- Vanilla JavaScript (`ES6+`, `localStorage`, HTML escaping, image data URL validation)

## Project Structure

```text
Digital-Time-Capsule/
├── index.html   # Capsule form, summary stats, capsule list, and picker modal
├── styles.css   # Dark theme, modal grid, and mobile responsive rules
├── script.js    # Capsule state, countdown timer, custom date/time picker, rendering
└── LICENSE      # MIT License
```

## Running Locally

No build step is required. Serve the static directory over HTTP:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser.

## Limitations

- All capsules, visibility labels, and base64-encoded images are stored unencrypted in local browser `localStorage`; there is no backend sharing, server-enforced access control, or cross-device sync.
- Large image attachments are constrained by browser `localStorage` quota (~5 MB depending on browser).
- No automated test suite is configured.

## License

Licensed under the [MIT License](LICENSE).
