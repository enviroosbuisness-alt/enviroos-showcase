# EnviroOS showcase

Public product site and interactive demo for the EnviroOS farm dashboard. Soil and weather use sample data. Agri AI text, photo questions, and Live voice use Gemini through a separate service.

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
- Sample forecasts and readings are illustrative. To enable Agri AI, set `GEMINI_API_KEY` on the `enviroos-agri-demo` Render Web Service. Keep it off the Static Site. The service applies per-client and overall limits, and Render may suspend it when idle.
- The pump is simulated. Market and transport requests remain in browser storage and are never sent to a vendor or carrier.
- The client build ignores local environment files and never receives the Gemini key.
