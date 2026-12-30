# Contributing

You don't need to be an expert, and you don't need any accounts to run the tests or the demo.

1. Open an issue describing the problem or idea.
2. Fork the repository and make your change on a branch.
3. Run `npm test`, and add a test if behaviour changes.
4. Open a pull request explaining what changed and why.

To see the interface, serve the project folder with any static server (for example `python3 -m http.server`) and open `/public/?demo`.

## Good places to start
- **Translations:** interface text is in `public/index.html`. Say whether you are a native speaker.
- **Accessibility:** keyboard use, screen readers, contrast and small screens.
- **AI providers:** add an OpenAI-compatible entry in `lib/providers.js` and a test.
- **Setup guide:** tell us where you got stuck.

## Ground rules
- Never commit API keys, user data or private coaching material.
- Write in plain language and be kind in reviews.
- Contributions are shared under the project's AGPL-3.0 licence.
- Report security problems through [SECURITY.md](SECURITY.md), not a public issue.
