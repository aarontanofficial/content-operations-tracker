# Content Operations - OpenArt Windows Worker

This local worker connects the Content Operations AI Studio to the OpenArt CLI already installed on your Windows PC.

## Start
1. Make sure OpenArt CLI is installed and logged in (run openart account).
2. Install Node.js 20 or later.
3. Double-click start-worker.cmd.
4. On first launch, copy the pairing token printed in the terminal into AI Studio. Do not share that token.
5. Keep the worker terminal open while generating.

The worker binds only to 127.0.0.1:43127 and accepts browser requests only from https://aarontanofficial.github.io. The token is saved outside this repository at %USERPROFILE%\.content-ops-openart\worker-token. OpenArt credentials remain in the CLI's own local credential store.

## Supported jobs
- Image: muse-image-2, text-to-image, model-default settings, one output.
- Video: vivix-w1, text-to-video, model-default settings, one output.

AI Studio requires a separate user confirmation before each generation. The worker never publishes to Meta or any social platform.

## Notes
- Keep the PC awake and connected while generating.
- The worker uses the OpenArt CLI's synchronous download flow, so the browser waits for the job to finish.
- Generated media is transferred back to AI Studio and saved to the user's private Supabase creative-assets storage.
- If openart is not found in PATH, set the Windows environment variable OPENART_BIN to the full path of the OpenArt executable and restart the worker.
