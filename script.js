(() => {
  const scene = document.getElementById('scene');
  const videoScreen = document.getElementById('videoScreen');
  const video = document.getElementById('rickrollVideo');

  // Тайминг от момента, когда поздравление полностью появилось на экране.
  const ENVELOPE_OPEN_DELAY = 1100;
  const LETTER_REVEAL_DELAY = 850;
  const GREETING_DISPLAY_TIME = 20000;
  const VIDEO_READY_TIMEOUT = 15000;

  let videoStarted = false;
  let waitingForVideo = false;

  // Готовим MP4 заранее, пока Таня читает поздравление.
  // Важно: никогда не включаем muted как запасной вариант — это и было
  // причиной ситуации, когда видео иногда запускалось без звука.
  video.autoplay = true;
  video.muted = false;
  video.defaultMuted = false;
  video.volume = 1;
  video.load();

  function waitUntilVideoCanPlay() {
    if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      let finished = false;
      const cleanup = () => {
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
        window.clearTimeout(timeoutId);
      };
      const finish = (callback, value) => {
        if (finished) return;
        finished = true;
        cleanup();
        callback(value);
      };
      const onReady = () => finish(resolve);
      const onError = () => finish(reject, new Error('Не удалось загрузить riikkk.mp4'));
      const timeoutId = window.setTimeout(
        () => finish(reject, new Error('Видео загружается слишком долго')),
        VIDEO_READY_TIMEOUT
      );

      video.addEventListener('canplay', onReady, { once: true });
      video.addEventListener('error', onError, { once: true });

      // Повторная проверка закрывает случай, когда canplay успел произойти
      // между первой проверкой readyState и установкой обработчика.
      if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) onReady();
    });
  }

  async function startVideoWithAudio() {
    if (videoStarted || waitingForVideo) return;
    waitingForVideo = true;

    document.body.classList.add('video-mode');
    videoScreen.classList.add('show');
    videoScreen.setAttribute('aria-hidden', 'false');

    try {
      await waitUntilVideoCanPlay();
      video.currentTime = 0;
      video.muted = false;
      video.defaultMuted = false;
      video.volume = 1;

      // Если браузер разрешает autoplay со звуком — воспроизведение начнётся.
      // Если запрещает, не переключаем ролик в беззвучный режим.
      await video.play();
      videoStarted = true;
    } catch (error) {
      // Не глушим видео. На некоторых браузерах нужен пользовательский жест.
      // Невидимая обработка касания/клика по самому экрану видео даст такую
      // возможность без отдельной кнопки или надписи поверх ролика.
      console.warn('Автозапуск видео со звуком не удался:', error);
    } finally {
      waitingForVideo = false;
    }
  }

  function retryPlaybackFromGesture() {
    if (videoStarted || video.error) return;

    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;

    // play() вызывается прямо внутри события касания/клика, чтобы браузер
    // распознал его как разрешённое пользователем действие.
    const playRequest = video.play();
    if (playRequest && typeof playRequest.then === 'function') {
      playRequest.then(() => {
        videoStarted = true;
      }).catch((error) => {
        console.warn('Повторный запуск видео не удался:', error);
      });
    }
  }

  videoScreen.addEventListener('pointerdown', retryPlaybackFromGesture, { passive: true });
  video.addEventListener('playing', () => {
    videoStarted = true;
    video.muted = false;
    video.volume = 1;
  });

  function showVideo() {
    startVideoWithAudio();
  }

  window.setTimeout(() => {
    scene.classList.add('opened');

    window.setTimeout(() => {
      scene.classList.add('show-greeting');
      window.setTimeout(showVideo, GREETING_DISPLAY_TIME);
    }, LETTER_REVEAL_DELAY);
  }, ENVELOPE_OPEN_DELAY);
})();
