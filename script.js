(() => {
  const scene = document.getElementById('scene');
  const videoScreen = document.getElementById('videoScreen');
  const video = document.getElementById('rickrollVideo');
  const videoPrompt = document.getElementById('videoPrompt');
  const videoStartButton = document.getElementById('videoStartButton');
  const videoStatus = document.getElementById('videoStatus');

  const ENVELOPE_OPEN_DELAY = 1100;
  const LETTER_REVEAL_DELAY = 850;
  const GREETING_DISPLAY_TIME = 10000;
  const VIDEO_READY_TIMEOUT = 20000;

  let transitionStarted = false;
  let playbackStarted = false;

  // Загружаем видео заранее, пока пользователь читает поздравление.
  // Автозапуск со звуком браузеры часто блокируют, поэтому старт будет
  // происходить по явному нажатию пользователя.
  video.autoplay = false;
  video.preload = 'auto';
  video.playsInline = true;
  video.muted = false;
  video.defaultMuted = false;
  video.volume = 1;
  video.load();

  function setStatus(message) {
    videoStatus.textContent = message;
  }

  function waitForFirstFrame() {
    if (video.error) {
      return Promise.reject(new Error('Браузер не смог прочитать файл riikkk.mp4.'));
    }
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      let done = false;
      const finish = (callback, value) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        video.removeEventListener('loadeddata', onReady);
        video.removeEventListener('canplay', onReady);
        video.removeEventListener('error', onError);
        callback(value);
      };
      const onReady = () => finish(resolve);
      const onError = () => finish(reject, new Error('Не удалось загрузить riikkk.mp4. Проверь, что видео находится рядом с index.html.'));
      const timer = setTimeout(
        () => finish(reject, new Error('Видео загружается слишком долго. Проверь файл riikkk.mp4 и подключение к локальному серверу.')),
        VIDEO_READY_TIMEOUT
      );

      video.addEventListener('loadeddata', onReady);
      video.addEventListener('canplay', onReady);
      video.addEventListener('error', onError);
    });
  }

  function revealVideoScreen() {
    document.body.classList.add('video-mode');
    videoScreen.classList.add('show');
    videoScreen.setAttribute('aria-hidden', 'false');
    videoStartButton.focus({ preventScroll: true });
  }

  async function startPlaybackFromUserGesture() {
    if (playbackStarted) return;

    videoStartButton.disabled = true;
    videoStartButton.textContent = 'Запускаю видео…';
    setStatus('');

    // Важно: play() вызывается сразу внутри обработчика нажатия,
    // до любых await — так браузер распознаёт действие пользователя.
    video.muted = false;
    video.defaultMuted = false;
    video.volume = 1;

    try {
      const playRequest = video.play();
      await playRequest;
      playbackStarted = true;
      videoScreen.classList.add('has-video');
    } catch (error) {
      console.error('Не удалось запустить видео:', error);
      videoStartButton.disabled = false;
      videoStartButton.textContent = 'Повторить запуск';

      if (error && error.name === 'NotAllowedError') {
        setStatus('Браузер заблокировал воспроизведение. Нажми кнопку ещё раз.');
      } else if (video.error) {
        setStatus('Не удалось прочитать видео. Проверь, что riikkk.mp4 лежит рядом с index.html.');
      } else {
        setStatus('Видео не запустилось. Нажми «Повторить запуск».');
      }
    }
  }

  async function startVideo() {
    if (transitionStarted) return;
    transitionStarted = true;

    try {
      // Сначала ждём готовности видео и только потом переключаем экран.
      await waitForFirstFrame();
      video.currentTime = 0;
      setStatus('');
    } catch (error) {
      console.error(error);
      setStatus(error.message || 'Не удалось подготовить видео.');
    }

    // Даже при ошибке показываем экран с понятным сообщением,
    // а не оставляем пользователя перед пустым чёрным экраном.
    revealVideoScreen();
  }

  videoStartButton.addEventListener('click', startPlaybackFromUserGesture);

  // Нажатие на свободную область видеослоя тоже запускает/повторяет видео.
  videoScreen.addEventListener('click', (event) => {
    if (!playbackStarted && event.target === videoScreen) {
      startPlaybackFromUserGesture();
    }
  });

  video.addEventListener('playing', () => {
    playbackStarted = true;
    videoScreen.classList.add('has-video');
  });

  video.addEventListener('error', () => {
    console.error('Ошибка видео:', video.error);
    if (transitionStarted && !playbackStarted) {
      videoStartButton.disabled = false;
      videoStartButton.textContent = 'Повторить запуск';
      setStatus('Не удалось загрузить riikkk.mp4. Убедись, что файл находится в папке сайта.');
    }
  });

  setTimeout(() => {
    scene.classList.add('opened');
    setTimeout(() => {
      scene.classList.add('show-greeting');
      setTimeout(startVideo, GREETING_DISPLAY_TIME);
    }, LETTER_REVEAL_DELAY);
  }, ENVELOPE_OPEN_DELAY);
})();
