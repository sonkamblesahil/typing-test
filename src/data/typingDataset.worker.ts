import { processTypingDataset } from "./typingDataset";

self.onmessage = (event: MessageEvent<string>) => {
  try {
    const tests = processTypingDataset(JSON.parse(event.data));
    self.postMessage(tests);
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : "Unable to process typing dataset",
    });
  }
};
