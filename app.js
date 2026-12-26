/* phone app only: what the Android back button does. Returns "exit" on the main menu. */
function appBack(){if(scr==="menu")return"exit";if(scr===null){pause();return"ok"}if(scr==="pre"){preBack();return"ok"}const b=scr==="paused"?$("cont"):scr==="wear"?$("wback"):scr==="card"&&!M?document.querySelector("#cardb [data-k=no]"):null;if(b)b.click();else if(scr in PAGES)$("bk").click();return"ok"}
