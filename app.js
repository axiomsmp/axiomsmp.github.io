const IP = "bagelsmp.com";
const $ = (id) => document.getElementById(id);

for (const id of ["copy-ip", "copy-ip-2"]) {
  const btn = $(id);
  btn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(IP);
    const label = id === "copy-ip" ? $("copy-label") : btn;
    const old = label.textContent;
    label.textContent = "Copied!";
    setTimeout(() => (label.textContent = old), 1500);
  });
}

// Public status needs no key; mcsrvstat.us pings the server for us.
async function loadStatus() {
  const el = $("status");
  const dot = '<span class="dot"></span>';
  try {
    const d = await (await fetch(`https://api.mcsrvstat.us/3/${IP}`)).json();
    el.className = d.online ? "status on" : "status off";
    el.innerHTML = dot + (d.online ? `${(d.players?.online ?? 0).toLocaleString()} players on Bagel SMP` : "Bagel SMP is offline");
  } catch {
    el.innerHTML = dot + "couldn't check server status";
  }
}
loadStatus();
setInterval(loadStatus, 60000);
