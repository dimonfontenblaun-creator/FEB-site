const sceneHost = document.querySelector('#academy-scene');
if (sceneHost) {
  import('./academy-scene.js')
    .then(({ createAcademy }) => createAcademy(sceneHost))
    .catch(() => {
      sceneHost.dataset.renderMode = 'illustration';
    });
}

const mobileHero = document.querySelector('.hero');
const mobileCopy = document.querySelector('.hero-copy');
if (mobileHero && mobileCopy) {
  const layoutHero = () => {
    if (!matchMedia('(max-width:700px)').matches) return;
    const sceneTop = mobileCopy.offsetTop + mobileCopy.offsetHeight + 16;
    mobileHero.closest('.academy').style.setProperty('--mobile-scene-top', `${sceneTop}px`);
    mobileHero.style.setProperty('--mobile-hero-height', `${sceneTop + 430}px`);
  };
  new ResizeObserver(layoutHero).observe(mobileCopy);
  window.addEventListener('resize', layoutHero, { passive: true });
  document.fonts.ready.then(layoutHero);
  layoutHero();
}
