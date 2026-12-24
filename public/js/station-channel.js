(function () {
  var root = document.documentElement
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  function clearTune() {
    root.classList.remove("channel-in")
    try {
      sessionStorage.removeItem("holy-channel")
    } catch (e) {}
    window.setTimeout(function () {
      root.classList.remove("channel-tune")
    }, 80)
  }

  if (root.classList.contains("channel-in")) {
    if (reduced) clearTune()
    else window.setTimeout(clearTune, 640)
  }

  document.addEventListener("click", function (event) {
    var link = event.target instanceof Element ? event.target.closest("a[data-channel]") : null
    if (!link || event.defaultPrevented) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    var url = new URL(link.href, window.location.href)
    if (url.origin !== window.location.origin) return
    if (url.pathname === window.location.pathname) return
    event.preventDefault()
    if (reduced) {
      window.location.href = link.href
      return
    }
    if (root.classList.contains("channel-out")) return
    root.classList.add("channel-out")
    try {
      sessionStorage.setItem("holy-channel", "1")
    } catch (e) {}
    window.setTimeout(function () {
      window.location.href = link.href
    }, 680)
  })
})()
