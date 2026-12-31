(() => {
  const button = document.querySelector('#new-year-button');
  const layer = document.querySelector('#new-year-layer');
  const assets = {
    dragon: {id: 6780, ticks: Array(24).fill(3)},
    greeting: {id: 8035, ticks: [1,1,2,2,2,2,3,4,4,4,4,3,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2]},
  };

  for (const effect of Object.values(assets)) {
    effect.frames = effect.ticks.map((_, index) => {
      const frame = new Image();
      frame.src = 'new-year/' + effect.id + '_' + index + '.png';
      return frame;
    });
    let elapsed = 0;
    effect.ends = effect.ticks.map(ticks => (elapsed += ticks) * 1000 / 24);
  }

  const originalSound = new Audio('new-year/4726.wav');
  originalSound.preload = 'auto';
  let animation = 0;
  let noticeTimer = 0;
  const notice = document.querySelector("#new-year-notice");

  function show({detail: firstClaim}) {
    cancelAnimationFrame(animation);
    clearTimeout(noticeTimer);
    notice.hidden = true;
    layer.replaceChildren();
    originalSound.currentTime = 0;
    originalSound.play().catch(() => {});

    const cues = [
      ['dragon', 0, 28, 30],
      ['dragon', 220, 72, 32],
      ['greeting', 630, 50, 44],
    ].map(([name, delay, x, y]) => {
      const img = document.createElement('img');
      img.alt = '';
      img.className = 'new-year-' + name;
      img.style.left = x + '%';
      img.style.top = y + '%';
      img.hidden = true;
      layer.append(img);
      return {img, delay, effect: assets[name], frame: -1};
    });

    const start = performance.now();
    function draw(now) {
      if (document.body.dataset.phase !== 'camp') {
        layer.replaceChildren();
        originalSound.pause();
        return;
      }
      let playing = false;
      for (const cue of cues) {
        const elapsed = now - start - cue.delay;
        const index = cue.effect.ends.findIndex(end => elapsed < end);
        playing ||= index >= 0;
        cue.img.hidden = elapsed < 0 || index < 0;
        if (!cue.img.hidden && index !== cue.frame) {
          cue.frame = index;
          cue.img.src = cue.effect.frames[index].src;
        }
      }
      if (playing) animation = requestAnimationFrame(draw);
      else {
        layer.replaceChildren();
        if (firstClaim) {
          notice.textContent = '已收下跨年禮物';
          notice.hidden = false;
          noticeTimer = setTimeout(() => { notice.hidden = true; }, 3500);
        }
      }
    }
    animation = requestAnimationFrame(draw);
  }

  button.addEventListener('new-year-play', show);
})();
