try {
  if (sessionStorage.getItem("holy-channel") === "1") {
    document.documentElement.classList.add("channel-tune", "channel-in")
  }
} catch (e) {}
