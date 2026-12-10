# EnviroOS showcase

Public product site and interactive demo for the EnviroOS farm dashboard. The demo uses bundled sample weather and sensor readings and a local Agri response. No sign-in, API keys, backend, or live hardware are required.

## Local development

```sh
npm ci
npm run dev
```

Open the Vite URL printed in the terminal. The showcase is at `/` and the standalone app demo is at `/demo.html`. Run `npm run build` to type-check and produce the static site in `dist/`.

## Deploy on Render

In Render, choose **New → Blueprint** and connect this repository to use the included `render.yaml`. Alternatively, choose **New → Static Site**, select the `main` branch, set the build command to `npm ci && npm run build`, and set the publish directory to `dist`.

This uses Render Static Sites, which can be deployed on the free tier subject to the workspace’s usage allowances. [Render Static Sites documentation](https://render.com/docs/static-sites)

## Demo scope

- The workspace includes Overview, Soil, Weather, Crops, History, Agri AI text, Irrigation, Market, and Transport.
- Sample forecasts and readings are illustrative. Agri AI’s demo provides a local reading summary.
- The pump is simulated. Market and transport requests remain in browser storage and are never sent to a vendor or carrier.
- The build ignores local environment files and has no configuration step for a private key.
