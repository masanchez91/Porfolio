(function () {
  var canvas = document.querySelector(".station-pixels")
  if (!canvas || !canvas.getContext) return
  var ctx = canvas.getContext("2d", { alpha: false })
  if (!ctx) return
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  var width = 960
  var height = 540
  var image = ctx.createImageData(width, height)
  var data = image.data
  var timer = 0

  function paint() {
    var i = 0
    for (var y = 0; y < height; y++) {
      var band = y % 2 === 0 ? 1 : 0
      for (var x = 0; x < width; x++) {
        var n = 16 + ((Math.random() * 7) | 0) + band
        if (((x + y) & 7) === 0) n += 2
        data[i] = n
        data[i + 1] = n
        data[i + 2] = n + 1
        data[i + 3] = 255
        i += 4
      }
    }
    ctx.putImageData(image, 0, 0)
  }

  canvas.width = width
  canvas.height = height
  paint()
  if (!reduced) {
    timer = window.setInterval(paint, 420)
  }
  window.addEventListener("pagehide", function () {
    window.clearInterval(timer)
  })
})()
