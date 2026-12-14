import content from "./content.html?raw";
import styles from "./guide.css?url";

// Only the fixed shell goes in srcdoc. The host loads the controller on demand.
// A fresh document owns the guide's keyboard handlers, timers and responsive styles.
export function openGuide(host) {
  const frame = document.createElement("iframe");
  frame.id = "guideframe";
  frame.title = "手順書デモ";
  frame.onload = async () => {
    const doc = frame.contentDocument;
    const { initGuide } = await import("./guide");
    if (frame.isConnected && doc === frame.contentDocument)
      initGuide(frame.contentWindow, () => openGuide(host));
  };
  frame.srcdoc =
    '<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>手順書</title><link rel="stylesheet" href="' +
    styles +
    '"></head><body>' +
    content +
    "</body></html>";
  host.replaceChildren(frame);
}
