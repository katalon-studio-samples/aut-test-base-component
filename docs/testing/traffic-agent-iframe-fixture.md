# Traffic Agent Iframe Fixture

Route URL: `/traffic-agent-iframe-fixture`

This page validates Traffic Agent event capture across parent and iframe contexts for GitHub product issue #1005.

Covered controls and contexts:

- Parent page: button, text input, select, debug log controls.
- Initial same-origin iframe: button, link, text input, textarea, checkbox, radio group, select, file input, submit button.
- Legacy same-origin siblings: `legacy-frame-1` and `legacy-frame-2` use `src="javascript:false;"`. The parent adds controls directly to each initial document.
- Dynamic same-origin iframe: created by `Add dynamic iframe`, with button, input, select, file input, and a remove button.
- Iframe reload/navigation: `Reload iframe` swaps the initial iframe between version 1 and version 2 content.
- Already-instrumented iframe: sets `window.__trafficAgentIframeFixtureAlreadyLoaded = true` and uses unique control ids/action event ids.
- Nested same-origin iframe: parent iframe contains a child iframe whose controls report depth 2.
- Cross-origin iframe: embeds `https://example.com/`; the parent catches and logs skipped DOM access.
- iPipeline-like modal flow: `Open attachments modal` renders `CossScreenFrame`, which contains `iFrameModal` with `beneficiaryOption`, upload, and preview controls.

How to use:

1. Open `/traffic-agent-iframe-fixture`.
2. Interact with parent controls and each iframe section.
3. Compare Traffic Agent capture output with the on-page debug panel.
4. Use `Clear debug log`, `Export debug log JSON`, and `Show fixture state` while testing.

Expected debug log behavior:

- Same-origin iframe events post messages to the parent and appear in the debug panel.
- Each event includes timestamp, frame name, frame depth, action type, target tag, stable id/name/text, and safe values.
- File inputs log only the number of selected files, never file content.
- Cross-origin DOM access is skipped and logged without breaking parent or same-origin controls.

### Legacy iframe replay check (#7014)

1. Enable Traffic Agent with Session Replay and reload the fixture in Chrome.
2. Type in both legacy frames. Wait at least six seconds to cover delayed agent initialization.
3. Remove the second frame, click the first frame's button and the parent button, then restore the second frame and click its button.
4. Check the debug log for the corresponding frame names. With a compatible agent, verify separately in DevTools that both siblings use the parent replay worker without repeated worker startup errors. Confirm both frames' actions in replay.

The debug log reports DOM interactions independently of Traffic Agent. Chrome 157 can fail to start a dedicated Blob Worker in these initial documents even when the same worker starts in the parent and the existing srcdoc frame.

### Blank iframe handshake (KSR-12794)

1. Open the fixture with the desired Traffic Agent environment and client code. Verify the parent can upload actions before testing the frames.
2. Under **Blank Iframe Variants**, open **javascript:void(0)** (variant J). The parent populates the frame through the DOM without using `document.write` or `srcdoc`.
3. Enter test notes, change **Priority** to High and click **Save notes**. Keep the frame open for at least ten seconds. Check the debug log for input, change and click events from `blank-void-frame` at depth 1.
4. Open **about:blank#modal** to replace the first frame. Repeat the same steps for `blank-fragment-frame`, then close it.

For each frame, check the browser console for a parent handshake timeout. In DevTools Network, verify action and config requests include the page origin in `X-Origin` and check for 401 responses and repeated config recovery requests. The Saved indicator and debug log confirm local interactions only.
