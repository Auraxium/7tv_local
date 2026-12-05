const port = 'http://localhost:3124';
let tab = {};
let last_id = ''
const delay = (secs) => new Promise((resolve) => setTimeout(() => resolve(""), secs));

let msgs = {
  streamer: async (e, sendResponse) => {
    fetch(`http://localhost:3124/streamer?id=${e.id}`).then(res => res.json()).then(res => {
      console.log(res);
      chrome.tabs.sendMessage({ 'streamer': res });
    }).catch(console.log);
  },
  start: (e) => chrome.tabs.sendMessage(last_id || 0, e),
  username: (e) => chrome.tabs.sendMessage(last_id || 0, e),
};

let ev = {};

chrome.tabs.onActivated.addListener(function (activeInfo) {
  last_id = activeInfo.tabId;
  chrome.tabs.get(activeInfo.tabId, (t) => {
    if (chrome.runtime.lastError || !t) return console.error(chrome.runtime.lastError);
    tab = t;
    if (!t.url?.startsWith('chrome-extension://aojjiodaaogdbbcnbpjnojilccopgcbk/player.html?channel=')) return;
    let username = t.url.split('=').at(-1);
    fetch(port + `/streamer?username=${username}`);
  });
});

async function main() {
  while (!this.chrome?.runtime?.onMessage) {
    console.log('waiting for chrome', this.chorme.runtime);
    await delay(500);
  }
  this.chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
    console.log('req: ', request);
    msgs[request.port] && msgs[request.port](request, sendResponse)
    // return true;
  });
  console.log('hello from background', ev, this);
}

main();