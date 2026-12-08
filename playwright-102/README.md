# Playwright 102 Assignment (TestMu AI / HyperExecute)

## Structure
```
tests/scenario1.spec.js   Simple Form Demo
tests/scenario2.spec.js   Drag & Drop Sliders (15 -> 95)
tests/scenario3.spec.js   Input Form Submit
tests/support/env.js      env-var driven test data (BASE_URL, TEST_MESSAGE, FORM_PASSWORD ...)
tests/support/fixtures.js `page` fixture: cloud (CDP) or local browser
yaml/hyperexecute-win.yaml    Windows 10 + Chrome (cloud browser, gives Test Session IDs)
yaml/hyperexecute-linux.yaml  Linux VM + Chromium
.github/workflows/hyperexecute.yml  optional GitHub Actions trigger
```

## One-time setup
1. `npm install` (commit the generated `package-lock.json` - the cache key depends on it)
2. HyperExecute dashboard -> **Secrets** -> create `LT_USERNAME`, `LT_ACCESS_KEY`, `FORM_PASSWORD`
3. GitHub repo -> Settings -> Secrets -> add `LT_USERNAME`, `LT_ACCESS_KEY`
4. Share the private repo with admin@testmuaicertifications.com

## Run locally (sanity check)
```
npx playwright install chromium
npm run test:local
```

## Run on HyperExecute (CLI)
Download the CLI for your OS from the HyperExecute docs, then:
```
./hyperexecute --user $LT_USERNAME --key $LT_ACCESS_KEY --config yaml/hyperexecute-win.yaml   --download-artifacts --force-clean-artifacts
./hyperexecute --user $LT_USERNAME --key $LT_ACCESS_KEY --config yaml/hyperexecute-linux.yaml --download-artifacts --force-clean-artifacts
```
Each job fans out into 3 parallel tasks (one per spec file).

## What to submit
- GitHub repo URL
- Test Session IDs: Automation -> Builds -> open the build "Playwright 102 - Windows 10 / Chrome" and copy each session ID
  (plus the HyperExecute Job IDs for the Linux job)
