// The app sets the status line (window.sendSplash("Connecting…")) and plays the hand-over (window.sendSplash(null)).
(() => {
  const status = document.getElementById("status"), main = document.querySelector(".splash");
  window.sendSplash = (text) => {
    if (text === null) { main.classList.add("leaving"); return; }
    if (typeof text === "string" && text !== status.textContent) status.textContent = text;
  };
})();
