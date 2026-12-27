# Merry Pantry

A holiday dinner planner you can talk to. Merry is a little red saucepan with a short memory for the essentials. Tell it who is coming, what you have and when you want to serve dinner. It builds a three-course menu, nets the groceries against your pantry and works backward to a prep schedule.

[Open planner](https://winterlabs.srv1165436.hstgr.cloud/merry-pantry/) · [Watch 30 seconds](https://winterlabs.srv1165436.hstgr.cloud/merry-pantry/watch.html) · [Smarter Dev Holiday Chatbot Jam](https://smarter.dev/jam)

## Try a conversation

1. “Christmas for six at 7pm”
2. “I have 1 kg potatoes, 4 apples and oil”
3. “Actually, make it 8 at 6:30pm”
4. “Shopping list”
5. “Swap main”
6. “Timeline”

The potato shortfall grows from 200 g to 600 g. Oil stays covered because naming a pantry item without a quantity means there is enough. “Remove oil” puts it back on the shopping list. “Save 2 extra portions” scales all dishes for leftovers. “No leftovers” returns to the original head count. Tap a dish to view quantities, see a preparation outline or swap the course.

**Save plan** downloads a plain text checklist, ingredients and prep times. The chat itself stays out of the file. Reloading clears the session.

## Local setup

Serve the project directory with `python -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/). A static web server is needed for JavaScript modules. There is no package installation or backend.

Use `node --test plan.test.mjs` with Node 22 or later. Tests cover all 27 menu combinations, partial pantry amounts, integer fruit quantities, corrections, extra portions, invalid input, export and midnight rollover.

## How it works

- `merry.mjs` recognizes a small English grammar, parses time and quantities, and carries forward confirmed details across turns. Ask for help to see examples.
- `plan.mjs` chooses from three dishes per course. A fully stocked main ingredient scores four points, a supporting ingredient one. Partial amounts earn the same proportion of points as the requirement covered. Explicit swaps lock in a choice. The shopping list aggregates shared ingredients before subtracting known stock.
- `chat.mjs` renders the conversation and menu using browser APIs. User text is always inserted as text. There are no model calls, storage writes, tracking scripts or remote assets.

## Limits

Merry handles 1–24 guests and up to six extra portions. The introductory plan is an editable sample until you provide details. Bare hours 1 to 9 mean afternoon or evening. Use AM, PM or a 24-hour time for precision. Use grams and kilograms for produce sold by weight, millilitres and litres for liquids, whole counts for fruit. A new quantity for the same ingredient replaces the earlier quantity.

The fixed dish library is for general planning. It cannot assess allergies, dietary rules or suitability for a particular holiday tradition. Preparation times are estimates. Check ingredients, recipes, equipment and batch sizes before cooking.

## Credits

OpenAI Codex created the concept, conversation logic, interface, tests and video composition for Ayush Ojha during December 2026. OpenAI ImageGen created the original artwork. Fraunces and Source Serif 4 are bundled via Fontsource under their [Fraunces](assets/OFL-fraunces.txt) and [Source Serif](assets/OFL-source-serif-4.txt) SIL Open Font Licenses. Winter Labs handles hosting, browser tests and production. The separate short uses [Motion Studio](https://github.com/sarupurisailalith/motion-studio), FFmpeg and synthesized effects, with no music or narration.
