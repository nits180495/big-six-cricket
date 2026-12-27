/* the start of the game: the Nits Gaming ninja, while everything loads. It stays for 2.4 seconds at least, a tap ends it as soon as the game is ready. Loaded first, right after the picture */
(()=>{const e=document.getElementById("nits"),t0=Date.now();/* the drawings, for the hoardings at the ground, see board.js */window.NITSA=[...e.querySelectorAll(".nnj,.nwd")];if(navigator.webdriver&&!window.NITSON){e.remove();window.nitsReady=()=>{};return}
 const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,least=calm?900:2400;let ok=0,skip=0,gone=0;
 const end=()=>{if(gone||!ok)return;const left=skip?0:least-(Date.now()-t0);if(left>0)return void setTimeout(end,left);gone=1;e.classList.add("off");setTimeout(()=>e.remove(),420)};
 e.addEventListener("pointerdown",x=>{x.preventDefault();skip=1;end()});
 /* called by the last script of the game. now: straight to the game, without the wait */
 window.nitsReady=now=>{ok=1;e.classList.add("ok");if(now)skip=1;end()};
 /* whatever happens, it never stays in the way */setTimeout(()=>{ok=skip=1;end()},15000)})();
