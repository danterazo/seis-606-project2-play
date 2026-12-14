# Shipping Pier Pressure to a partner site

The frontend is a static bundle — no build step, no server code, no third-party JS beyond Google Fonts. That is deliberate so it can be hosted
anywhere and dropped into a Shopify (or any CMS) page with one `<iframe>`.

## 1. Host the bundle

Upload the `frontend/` folder as-is to any static host. Free, fits-in-an-afternoon options:

| Host                       | How                                                       | Notes                                                  |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| GitHub Pages               | repo → Settings → Pages → folder `frontend/`              | Tied to our repo; easiest for the class deployment     |
| Cloudflare Pages / Netlify | drag-and-drop or connect the repo, publish dir `frontend` | Custom subdomain (e.g. `play.partner.com`) via a CNAME |
| The partner's own host     | copy `frontend/` to `/play/`                              | Only if they want it on their origin                   |

Then add `config.js` beside `index.html` (copy `config.example.js`). Nothing in it is secret — backend URL and branding only. **No credentials, ever**
(working agreement + contract).

## 2. Embed it in a Shopify page

Shopify pages accept raw HTML (Online Store → Pages → `<>` source view), and themes accept a "Custom Liquid" section. Either way:

```html
<div style="max-width:960px;margin:0 auto;aspect-ratio:400/240">
  <iframe
    src="https://play.example.com/?embed=1"
    title="Pier Pressure"
    style="width:100%;height:100%;border:0;display:block"
    allow="gamepad; fullscreen"
    loading="lazy"
  ></iframe>
</div>
```

`?embed=1` (or just being inside an iframe) switches the game to screen-only layout: no page header, no how-to, black background, touch pad still
shown on phones. The canvas takes keyboard focus on the first click/tap, so arrow keys, Z, and X work inside the frame.

Gamepads work inside an iframe only when the frame has `allow="gamepad"`.

## 3. Branding (partner-supplied assets only)

`config.js`:

```js
PP.PARTNER = { name: "Partner Name", url: "https://partner.example", label: "Presented by" };
```

That puts a "Presented by …" line under the page title and on the title screen. Logos, rider names, likenesses, and kit graphics are **not** built
into the game. If the partner wants them in, they provide the assets and written permission, and we add a `partner skin` the same way
`themes.js → PP.KIT_MTB` and `render.js → SKINS.mtb` are built — palette and shapes from their files, behind the `PP.PARTNER` config so the class
build stays unbranded.

## 4. Backend from another origin

The `contract.md` v0.8 proposal hosts the game on GitHub Pages while Supabase runs GitHub OAuth and the database. The browser SDK connects over HTTPS
to the Supabase project; configure exact Pages/localhost redirect URLs in Supabase Auth. The GitHub OAuth client secret and all database credentials
stay in hosted Supabase, not browser files. See [Supabase deployment](../docs/supabase-deployment.md).

Iframe mode remains screen-only and hides account controls. Use the top-level Pages game URL for GitHub login. Third-party cookie/storage restrictions
mean embedded account features are not a supported authentication workflow in this release; do not promise them without separate integration testing.

Auth note: Shopify customer accounts are **not** a drop-in identity provider for our backend. The account screen intentionally uses Supabase's GitHub
provider; do not promise a partner-site login or leaderboard without a separately approved integration.

## 5. What to agree before any of this goes live

Team (working agreement: "jointly approve big changes"):

- Shipping the class project on a third party's site is a scope + IP decision for both of us.
- Who owns the code and the art; what license the partner gets.

Partner:

- Permission to use their name (and any marks/likeness, if ever).
- Where it lives (subdomain vs. their origin) and who pays for hosting (free tiers suffice).
- Whether class-member accounts and a public leaderboard are appropriate on a commercial site.
