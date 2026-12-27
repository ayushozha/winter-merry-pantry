# Merry Pantry

Plan a holiday dinner by chatting with a little red saucepan. Turn pantry quantities, guest changes and a serving time into a menu, shopping list and prep schedule.

[Open Merry Pantry](https://winterlabs.srv1165436.hstgr.cloud/merry-pantry/) · [Watch the 30-second film](https://winterlabs.srv1165436.hstgr.cloud/merry-pantry/watch.html) · [Read the project notes](projects/merry-pantry/README.md)

[![Merry Pantry film poster](projects/merry-pantry/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/merry-pantry/watch.html)

Built for [Smarter Dev Holiday Chatbot Jam](https://smarter.dev/jam). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/merry-pantry/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/merry-pantry/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py merry-pantry
```

To test the hosted app and film playback, run `python test/flows.py merry-pantry --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/merry-pantry/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/8819027c0eea3c352d949bbbc1282263059a45e9/projects/merry-pantry/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/8819027c0eea3c352d949bbbc1282263059a45e9/motion/merry-pantry) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/merry-pantry.mp4). The film’s SHA-256 digest is `ada95975c6b5a9831737d4cf0c1cf637cb9ebf0ec31eefb07fd8f94ddff7cf3a`.
