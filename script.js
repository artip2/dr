(() => {
  const scene = document.getElementById('scene');
  const videoScreen = document.getElementById('videoScreen');
  const video = document.getElementById('rickrollVideo');

  const ENVELOPE_OPEN_DELAY = 1100;
  const LETTER_REVEAL_DELAY = 850;
  const GREETING_DISPLAY_TIME = 10000;
  const VIDEO_READY_TIMEOUT = 20000;

  let transitionStarted = false;
  let playbackStarted = false;
  let retryTimer = null;

  video.autoplay = true;
  video.preload = 'auto';
  video.playsInline = true;
  video.muted = false;
  video.defaultMuted = false;
  video.volume = 1;

  // Start loading immediately, while the greeting is on screen.
  video.load();

  function waitForFirstFrame() {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (fn) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        video.removeEventListener('loadeddata', onReady);
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
        fn();
      };
      const onReady = () => finish(resolve);
      const onError = () => finish(() => reject(new Error('Не удалось прочитать riikkk.mp4')));
      const timer = setTimeout(() => finish(() => reject(new Error('Истекло время ожидания видео'))), VIDEO_READY_TIMEOUT);
      video.addEventListener('loadeddata', onReady);
      video.addEventListener('canplay', onReady);
      video.addEventListener('error', onError);
    });
  }

  function revealVideoScreen() {
    document.body.classList.add('video-mode');
    videoScreen.classList.add('show');
    videoScreen.setAttribute('aria-hidden', 'false');
  }

  async function attemptPlay() {
    if (playbackStarted || video.error) return;
    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;
    try {
      await video.play();
      playbackStarted = true;
      videoScreen.classList.add('has-video');
    } catch (err) {
      // Do not mute as a fallback. Keep the prepared poster visible and retry.
      console.warn('Браузер пока не разрешил воспроизведение со звуком:', err);
      scheduleRetry();
    }
  }

  function scheduleRetry() {
    if (retryTimer || playbackStarted) return;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      attemptPlay();
    }, 900);
  }

  async function startVideo() {
    if (transitionStarted) return;
    transitionStarted = true;

    try {
      // Wait for a decoded frame BEFORE hiding the greeting, avoiding a black flash.
      await waitForFirstFrame();
      video.currentTime = 0;
      revealVideoScreen();
      await attemptPlay();
    } catch (err) {
      console.error(err);
      // Keep a designed dark fallback instead of exposing a plain black screen.
      revealVideoScreen();
    }
  }

  // A tap/click anywhere on the video is a retry gesture; no visible button.
  videoScreen.addEventListener('pointerdown', () => {
    if (!playbackStarted) attemptPlay();
  });
  video.addEventListener('playing', () => {
    playbackStarted = true;
    videoScreen.classList.add('has-video');
    video.volume = 1;
    video.muted = false;
  });
  video.addEventListener('waiting', () => {
    if (!playbackStarted) scheduleRetry();
  });
  video.addEventListener('stalled', scheduleRetry);
  video.addEventListener('canplay', () => {
    if (transitionStarted && !playbackStarted) attemptPlay();
  });
  video.addEventListener('error', () => {
    console.error('Ошибка видео:', video.error);
  });

  setTimeout(() => {
    scene.classList.add('opened');
    setTimeout(() => {
      scene.classList.add('show-greeting');
      setTimeout(startVideo, GREETING_DISPLAY_TIME);
    }, LETTER_REVEAL_DELAY);
  }, ENVELOPE_OPEN_DELAY);
})();
