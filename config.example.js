/* Pier Pressure — deployment config. `make run` copies this to the git-ignored config.js when needed.
   Loaded after the game modules and before engine.js, so anything set here is live at boot. */

/* Supabase uses GitHub OAuth with a public project URL and publishable key.
   These two values are safe in browser code; never add a service-role secret.
   Local/static previews remain guest-only while the example is unchanged. */
// PP.SUPABASE_CONFIG = {
//   url: 'https://your-project-ref.supabase.co',
//   publishableKey: 'sb_publishable_your-public-key',
// };

/* Partner branding — shown under the title and on the title screen. Assets must be the partner's own. */
// PP.PARTNER = { name: 'Your Brand', url: 'https://example.com', label: 'Presented by' };

/* Embed: true forces the screen-only layout, false disables the iframe auto-detect. Default: auto. */
// PP.EMBED = true;

/* Flags */
PP.DEV_CONTROLS = true;
// PP.FLAGS.skipStory = true;
// PP.FLAGS.showPendingWorlds = true;

/* `make run` appends generated PP.AUDIO_DEFAULT and PP.MUSIC_DEFAULT values.
   The local .silence marker changes only the music default. Do not add the
   generated blocks here; they belong only to the ignored local config.js. */
