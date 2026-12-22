(() => {
  const scene = document.getElementById('scene');
  const videoScreen = document.getElementById('videoScreen');
  const video = document.getElementById('rickrollVideo');

  // Конверт появляется сам, открывается, затем показывается поздравление.
  // После 4 секунд чтения поздравления начинается видео.
  const ENVELOPE_OPEN_DELAY = 1100;
  const LETTER_REVEAL_DELAY = 850;
  const GREETING_DISPLAY_TIME = 4000;

  function showVideo() {
    document.body.classList.add('video-mode');
    videoScreen.classList.add('show');
    videoScreen.setAttribute('aria-hidden', 'false');

    // Звук пробуем включить на максимум. Браузер может запрещать
    // автоматическое воспроизведение со звуком без касания пользователя.
    video.volume = 1;
    video.muted = false;

    const playAttempt = video.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        // Беззвучный autoplay — запасной вариант, если браузер запретил звук.
        video.muted = true;
        video.play().catch(() => {});
      });
    }

    // Если браузер запустил ролик без звука, первое касание экрана включает звук.
    const enableSound = () => {
      video.muted = false;
      video.volume = 1;
      video.play().catch(() => {});
    };
    videoScreen.addEventListener('pointerdown', enableSound, { once: true });
    videoScreen.addEventListener('keydown', enableSound, { once: true });

    // Настоящий Fullscreen API требует пользовательского жеста в большинстве браузеров.
    // Само видео в любом случае растягивается на всё окно браузера.
    if (videoScreen.requestFullscreen) {
      videoScreen.requestFullscreen().catch(() => {});
    }
  }

  window.setTimeout(() => {
    scene.classList.add('opened');

    window.setTimeout(() => {
      scene.classList.add('show-greeting');
      window.setTimeout(showVideo, GREETING_DISPLAY_TIME);
    }, LETTER_REVEAL_DELAY);
  }, ENVELOPE_OPEN_DELAY);
})();
