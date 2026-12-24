# Cinderillion

A daily college basketball trivia game where rare answers win. Every day brings 7 prompts with a 25-second shot clock each, and players keep guessing until one answer counts or time runs out. A correct answer scores up to 100 points, and the fewer players who gave it that day, the more it's worth. Each prompt's Cinderella pick adds a 25-point bonus. Points move the player through a tournament bracket, and reaching 590 makes them champion.

Each day is numbered, counting from `launchDate` in `config.js` as Game #1. Set that to the day the site goes live.

It's a static site, plain HTML with no build step, plus an optional Supabase database that counts players' answers.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The game |
| `prompts.json` | The prompt bank and the daily schedule |
| `data/schools.json` | Every Division I school with its state, conference and men's tournament record (through 2026) |
| `data/draft.json` | Every player drafted out of a college, both rounds, 1990–2025, with school, year and pick |
| `pool.js` | Builds answer lists for prompts that use `data/schools.json` |
| `daily.js` | Picks each day's 7 prompts (shared by the game and the checker) |
| `check.html` | Checks `prompts.json` and the data table for mistakes before you push them |
| `config.js` | Your Supabase URL and public key (blank means rarity is estimated) |
| `supabase/schema.sql` | Sets up the answers table and its security rules |

## 1. One-time setup on your Mac

1. **Install Git.** In Terminal, run the command below and accept the install prompt (it takes a few minutes):
   ```bash
   xcode-select --install
   ```
2. **Install Live Server in VS Code.** Open Extensions (⇧⌘X), search for **Live Server** by Ritwick Dey, and click Install.
3. **Make a GitHub account** at github.com if you don't have one.

## 2. Play it locally

1. In VS Code, choose **File → Open Folder…** and pick `Projects/cinderella`.
2. Right-click `index.html` and choose **Open with Live Server**. The game opens in your browser and reloads whenever you save.

Opening `index.html` by double-clicking won't work, because the browser won't let a file load `prompts.json`. Always use Live Server.

## 3. Add shared answers (Supabase)

Until you do this, the game uses my estimates of how popular each answer is.

1. Sign up at supabase.com and create a new project. The free plan is enough. Save the database password somewhere safe.
2. In the project, open **SQL Editor → New query**, paste all of `supabase/schema.sql`, and click **Run**.
3. Open **Project Settings → API Keys**. Copy the **Project URL** and the **publishable** key (older projects call it the **anon public** key).
4. Paste both into `config.js`.
5. Reload the game, answer a prompt correctly, and check that a row appears in Supabase under **Table Editor → answers**.

These two values are designed to be public. Never put the **secret** or **service_role** key in this project.

## 4. Put it on the internet

**Push to GitHub.** Create a new, empty repository on github.com named `cinderillion`, then run these in VS Code's terminal (Terminal → New Terminal), using your GitHub username:

```bash
git init
git add .
git commit -m "Cinderillion: first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cinderillion.git
git push -u origin main
```

You can also do the same through VS Code's Source Control panel (⌃⇧G).

**Deploy with Netlify** (Vercel and Cloudflare Pages work much the same way):

1. Sign up at netlify.com using your GitHub account.
2. Choose **Add new site → Import an existing project → GitHub**, then pick `cinderillion`.
3. Leave the build command empty and set the publish directory to `.`, then click Deploy.
4. You get an address like `cinderillion-abc123.netlify.app`.

From then on, every `git push` updates the site within about a minute.

**Custom domain (optional):** buy a domain from Namecheap, Cloudflare or a similar registrar, then follow Netlify's **Domain management → Add a domain** steps. HTTPS is set up for you.

## 5. A new game every day

You don't have to do anything for there to be a game each day:

- **Scheduled days:** if `prompts.json` has a `schedule` entry for today's date, players get exactly those 7 prompts.
- **Unscheduled days:** the game picks 7 prompts from the bank, shuffled by the date. Everyone gets the same set, and a new day starts at midnight Eastern for every player, wherever they live (`ZONE` in `index.html`).

With 66 prompts in the bank, players start seeing repeats within a couple of weeks. To keep the game fresh:

1. **Grow the bank.** Add prompts to `prompts.json`. Each answer looks like `["Name", estimated popularity, "alias|alias"]`. Set `"ppl": true` for prompts about people, so a unique last name counts.
   Give each prompt a `"pick"` and a `"sleeper"`, each spelled exactly like one of its answers:
   - **pick** is the Cinderella pick: a fun deep cut worth a 25-point bonus.
   - **sleeper** is the answer that feels obscure but isn't. Results label it "Sleeper pick", so give it a fairly high popularity number.

   **Aim for 15 or more answers.** Small, fixed lists leave nothing rare to find. The checker warns about any prompt under 15 answers unless it's tagged `"cat": "deep"` (a small, hard list; at most one a day).

   **Prompts built from the school table** don't list answers by hand. They name a `"pool"` and a `"where"` rule, and the game picks the matching schools from `data/schools.json`:
   ```json
   {"id": "nowin", "q": "Name a school that has played in the men's tournament but never won a game there.", "pool": "schools", "where": {"apps": [1, null], "wins": [0, 0]}, "pick": "Houston Christian", "sleeper": "Boise State"}
   ```
   `[min, max]` is a number range (`null` means no limit), a plain value like `"state": "TX"` must match exactly, and a list like `"state": ["OH", "IN", "MI"]` matches any of them (add `"place": "Ohio, Indiana or Michigan"` so misses read well). You can filter on `state`, `conf`, `apps` (tournament trips), `wins`, `losses`, `net` (wins minus losses) and `last` (most recent trip). Every other school becomes a near miss with a one-line reason, like "Duke is 129–43 in 48 men's tournament trips." Add `"est": {"School": 10}` to raise or lower a school's starting popularity.

   Schools also carry double-digit seed records (1985–2026, First Four games not counted): `dd` (tournament wins as a 10–16 seed), `dd13` (wins as a 13–16 seed), `dd12` (first-round wins as a 12 seed), `ddrun` (most such wins in one tournament, so 2 means a Sweet 16 run) and `ddlast` (the latest year). For prompts like these, add `"miss": "{name} has never ..."` so the near-miss reason fits the question. After each tournament, update these too.

   **Prompts built from the draft table** work the same way with `"pool": "draft"`. Answers are players from `data/draft.json`, and you can filter on `y` (draft year), `r` (round), `p` (overall pick), `letter` (first letter of the last name), `stateword` (`true` if the school's name has "State" in it), `d1` (the school is D-I today), plus the school's `state`, `conf`, `apps`, `wins` and `last`. For example, `{"r": 1, "p": [1, 14]}` is every lottery pick. `conf` is the school's conference today, so word those prompts as "a school that plays in the SEC today". Players marked `"f": 1` are stars and start out as common answers. Fathers and sons with the same name (Gary Trent and Gary Trent Jr.) count as one answer. After each June draft, add that year's college picks to `data/draft.json`.

   After each tournament, update `apps`, `wins`, `losses` and `last` in `data/schools.json` for the teams that played. The school records came from Wikipedia, so spot-check any you're unsure of.

   To keep one kind of prompt from crowding a day, give similar prompts the same `"cat"`. Automatic sets and practice rounds use at most one prompt per category. State prompts share `"cat": "state"`. Don't add "name a school in conference X" prompts: conference lineups are too short to leave rare answers.

   The `coaches` and `arenas` prompts list current head coaches and home arenas (2026–27, from Wikipedia). Refresh them before each new season, since coaches change jobs and arenas get renamed.
2. **Schedule your best sets**, for example a full week at a time:
   ```json
   "2026-12-21": ["never", "mop90s", "coach1", "mvc", "ff8plus", "sttx", "runnerup"]
   ```
3. **Check your changes.** With Live Server running, open `check.html`. It flags broken JSON, duplicate ids, answers that can never be matched, bad schedule dates, and shows which of the next 14 days are scheduled.
4. **Publish.** Commit and push, and the site updates.

Once a prompt is live, never change its `id`, because that's how players' answers are counted. You can still edit the question text and add answers.

**Freeze past days before changing the bank.** Unscheduled days are picked from the bank, so adding, removing or reordering prompts changes which prompts a past day gets, and the archive would no longer match what people played. Before any of those changes:

1. Open `check.html` (through Live Server).
2. Under **Freeze past days**, click **Download prompts.json with past days frozen**.
3. Replace `prompts.json` in the project folder with the downloaded file, then make your changes.

The checker warns you whenever a day since launch isn't frozen yet.

## 6. Streaks, stats and the archive

All three are saved in each player's browser only. There are no accounts, and nothing extra goes to Supabase. Clearing browser data or switching devices starts a player over.

- **Streaks:** days in a row with a finished daily game, played on its own day. Practice rounds and archive games don't count. A streak stays alive until the end of the day after the last game.
- **Stats** (the Stats button): games played, average and best score, current and best streak, Cinderella picks found, how far each game got in the bracket, and the player's rarest answer ever. Archive games count here.
- **Archive** (the Archive button): every past day from `launchDate` in `config.js` to yesterday. Players can play each missed day once, or review a day they played. Archive answers aren't sent to Supabase, so they don't change that day's rarity.

Set `launchDate` to your real launch day before going public, so the archive starts there.

## 7. Sharing and link previews

- **Shared results:** the Copy result button (Share result on phones, which opens the share sheet) gives the game number, score, round reached, streak, one square per prompt and the site's address. Set `siteUrl` in `config.js` to your real address once the site is live, so shared results link there.
- **Link previews:** `og.jpg` is the picture that shows when someone texts or posts the link. `favicon.svg` is the browser tab icon and `apple-touch-icon.png` is the icon for an iPhone home screen. Once you have your address, change `og:image` in `index.html` to the full address (for example `https://your-site/og.jpg`) and add `<meta property="og:url" content="https://your-site/">`: some apps ignore a relative image.

## Things to know

- **How rarity works:** rarity is counted per day: the share of today's players who gave each answer. Until a prompt has a few answers, the estimates in `prompts.json` blend in, so early players don't all score 100.
- **Abuse protection is light:** each browser can submit one answer per prompt per day. Someone determined could clear their browser data and submit again. That's fine among friends. If the site gets popular, add Supabase sign-in or a server-side rate limit.
- **Answer lists cover results through the 2025 season.** They were written from memory. If players report a correct answer being marked wrong, add it to that prompt's list.
