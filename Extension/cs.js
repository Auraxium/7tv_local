let port = 'http://localhost:3124';

function log(s) {
  console.log('7tv local:', s)
}

async function waitForDOM(query, debug) {
  while (!document.querySelector(query)) {
    await new Promise((y, n) => setTimeout(() => y(""), 1000));
    if (debug) console.log('waiting for ' + query);
  }
  await new Promise((y, n) => setTimeout(() => y(""), 1000));
}

console.log({ ...window.sessionStorage })
// log(document.querySelector('.channel-root__right-column channel-root__right-column--expanded'));

let emotes;
let query = 'img[data-test-selector=image_test_selector]';
let READY = false;
let current_name = '';

function preChat() {
  if (!READY) return;
  if (!emotes) return;
  [...document.querySelectorAll('span.text-fragment[data-a-target="chat-message-text"]')].forEach(ele => {
    let msg = ele?.innerHTML;
    if (!msg) return;
    let add = msg.split(' ').map(e => {
      let child;
      if (emotes[e]) {
        child = document.createElement('img');
        child.src = `http://localhost:3124/emote?id=${emotes[e].id}`
        child.style.margin = '0px 2px';
        child.style.maxHeight = '26px';
        child.title = e;
        child.alt = e;
        child.loading = 'lazy';
        child.decoding = "async";
      } else {
        child = document.createTextNode(` ${e} `);
      }
      return child;
    })
    ele.replaceChildren(...add);
  });
}

async function getName(e = {}) {
  if(!window.location.href.includes("videos")) return current_name = window.location.pathname.split("/").at(-1).split('?').at(0);
  await waitForDOM("h1.tw-title", 1)
  let display_name = document.querySelector("h1.tw-title")?.innerHTML?.toLowerCase();
  let test = [...document.querySelectorAll('a')].find(e => e.innerText.split(' ')[0].toLowerCase() === display_name);
  if (!test) return null;
  current_name = test.href.split('/').at(-1).split('/')[0].toLowerCase();
  return current_name;
}

async function main() {
  let server_on = await fetch(port + '/test').then(e => 1).catch(e => 0)
  await waitForDOM('.channel-root__right-column', 1)
  let observer = new MutationObserver(callback);
  observer.observe(document.querySelector('.channel-root__right-column'), { childList: true, subtree: true });
  let name = await getName();
  if (!name) return console.log('no name')
  console.log('7TVLOCAL:', name);
  if (!server_on) return console.log('7TVLOCAL: Server isnt on ☠️')
  emotes = await fetch(port + `/streamer?username=${name}`).then(res => res.json()).catch(err => console.log(err));
  console.log('EMOTES:', emotes);
  window.emotes777 = emotes;
}

main()

var callback = function (mutationsList, observer) {
  if (!READY) return;
  for (var mutation of mutationsList) {
    mutation.addedNodes.forEach(function (node) {
      if (!node?.querySelector) return;
      let ele = node.querySelector('span.text-fragment[data-a-target="chat-message-text"]');
      // let ele = node.querySelector('span.text-token'); //data-v-2db31e35
      let msg = ele?.innerHTML;
      if (!msg) return;
      // console.log('msg', msg, emotes?.[msg])
      // node.style.display = 'none';

      let toLoad = 0;
      let add = msg.split(' ').map(e => {
        let child;
        if (emotes[e]) {
          // toLoad++;
          child = document.createElement('img');
          child.src = `http://localhost:3124/emote?id=${emotes[e].id}`
          child.onload = () => node.style.display = 'flex';
          child.onerror = (err) => {
            node.style.display = 'flex';
            console.log(`emote ${e} load failed`, err)
            // fetch(port + `/failed?id=${emotes[e].id}`);
          }
          child.style.margin = '0px 2px';
          child.style.maxHeight = '26px';
          child.title = e;
          child.alt = e;
          child.loading = 'lazy';
          child.decoding = "async";
        } else {
          child = document.createTextNode(` ${e} `);
        }
        if (!toLoad) node.style.display = 'flex';
        return child;
      })
      ele.replaceChildren(...add);
    });
  }
};

let msgs = {
  start: async (e) => {
    READY = !READY;
    console.log(READY ? 'STARTED' : "ENDED");
    if (!READY) return;
    emotes = await fetch(port + `/streamer?username=${current_name}`).then(res => res.json()).catch(err => console.log(err));
    if(!emotes) return console.log('failed emotes')
    console.log('EMOTES:', emotes);
    window.emotes777 = emotes;
    preChat();
  },
  username: (e) => {
    console.log('setting username', e)
    fetch(port + `/streamer?username=${e.username}`).then(res => res.json()).then(res => {
      emotes = res;
      console.log(res);
    }).catch(err => console.log(err));
  }
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log(request);
  msgs[request.port] && msgs[request.port](request, sendResponse);
})
console.log('chrome message started')
// log(chrome)
//sessionstorage now stores new watchstreak with id, and doesnt update till stream loads. so right when page load capture session storage keys, wait till stream load, find the new key. else query name

// class="Layout-sc-1xcs6mc-0 nvivF chat-scrollable-area__message-container chat-scrollable-area__message-container--paused"
// data-test-selector="chat-scrollable-area__message-container"
// role="log"

// document.addEventListener('onload', (e) => console.log('load', e))
// window.addEventListener('onload', (e) => console.log('load', e))