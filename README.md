# Bashkë

A small pixel world for Rinea and Jeta. It runs on its own website, with no Claude account needed.

It has two modes:
- **Without setup** it works right away, but each of you plays alone on your own device.
- **With Firebase** (free, about 15 minutes) you share one world: you see each other move, and you share letters, lists, notes, the kitchen, your rooms, games and music.

---

## 1. Put it online with GitHub Pages

1. Make a free account at **github.com**.
2. Click **+** (top right) → **New repository**. Name it `bashke`, choose **Public**, then click **Create repository**.
3. On the new page, click **uploading an existing file**. Drag in **all the files from this folder**, not the folder itself. Then click **Commit changes**.
4. Go to **Settings** → **Pages**. Under "Branch", choose **main** and **/ (root)**, then click **Save**.
5. After about a minute your game is live at
   `https://YOUR-GITHUB-NAME.github.io/bashke/`

At this point it already works on its own device.

## 2. Make it shared with Firebase

1. Go to **console.firebase.google.com** and sign in with a Google account.
2. Click **Create a project**, name it `bashke`, turn Google Analytics off, then click **Create**.
3. In the left menu, open **Build → Realtime Database** and click **Create Database**. Pick the location **Belgium (europe-west1)** and choose **Start in locked mode**.
4. Open the **Rules** tab, replace everything with the rules below, then click **Publish**:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "bashke": {
      "$room": {
        ".read": "$room.length >= 20",
        ".write": "$room.length >= 20"
      }
    }
  }
}
```

5. Click the **gear icon → Project settings**. Under "Your apps", click the **</>** (Web) icon, name it `bashke`, then click **Register app**. You will see a block called `firebaseConfig`.
6. On GitHub, open **config.js** in your repository and click the **pencil icon** to edit it. Replace the `PASTE` values with your own values from that block. The `databaseURL` must be included. Then click **Commit changes**.

## 3. Start playing together

1. Open your game link and pick your character.
2. Tap **Make our world**. The address changes to end with `#k=…`. That is your private world.
3. Open **Me → Copy our private link** and send it to Jeta. She opens it and picks Jeta.
4. On your phones: on iPhone, tap **Share → Add to Home Screen**. On Android, use the menu → **Install app**.

**Keep the link private.** Anyone who has it can enter your world. The game remembers the world on each phone, so the plain link also works after the first visit.

---

## What is inside

| File | What it is |
|---|---|
| `index.html` | the page, the layout and the styles |
| `config.js` | **your Firebase settings** (the only file you change) |
| `net.js` | being together online, through Firebase |
| `talk.js` | everything the people in the city can say |
| `books.js` | the 224 books and when new ones arrive |
| `food.js` | the vegetarian supermarket and recipes |
| `world.js`, `props.js`, `iso.js`, `engine.js` | the isometric world and drawing |
| `app.js`, `panels.js`, `games.js`, `music.js` | the game itself, the menus, the board games, music and YouTube |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | home-screen app and offline support |

Other details:
- The weather comes from **Open-Meteo**, which is free and needs no account.
- YouTube songs play in a small window inside the game, for both of you at the same moment. A few videos don't allow being played on other sites. If you hit one, try another link.
