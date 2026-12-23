const input = document.querySelector('#mediaInput');
const audio = document.querySelector('#audio');
const video = document.querySelector('#video');
const stage = document.querySelector('#mediaStage');
const list = document.querySelector('#mediaList');
const empty = document.querySelector('#emptyState');
const count = document.querySelector('#count');
const title = document.querySelector('#trackTitle');
const meta = document.querySelector('#trackMeta');
const playBtn = document.querySelector('#playBtn');
const seek = document.querySelector('#seek');
const volume = document.querySelector('#volume');
const currentTimeLabel = document.querySelector('#currentTime');
const durationLabel = document.querySelector('#duration');

let items = [];
let current = -1;
let filter = 'all';
let objectUrl = null;

const fmt = value => {
  if (!Number.isFinite(value)) return '0:00';
  const seconds = Math.floor(value);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
const activeMedia = () => items[current]?.kind === 'video' ? video : audio;

function updatePlayButton() {
  playBtn.textContent = current >= 0 && !activeMedia().paused ? 'Ⅱ' : '▶';
}
function updateTimeline() {
  if (current < 0) return;
  const media = activeMedia();
  seek.value = media.duration ? String(media.currentTime / media.duration * 1000) : '0';
  currentTimeLabel.textContent = fmt(media.currentTime);
  durationLabel.textContent = fmt(media.duration);
}
function stopAndClearSources() {
  audio.pause();
  video.pause();
  audio.removeAttribute('src');
  video.removeAttribute('src');
  audio.load();
  video.load();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = null;
}
function load(index, autoplay = true) {
  if (index < 0 || index >= items.length) return;
  stopAndClearSources();
  current = index;
  const item = items[index];
  objectUrl = URL.createObjectURL(item.file);
  const isVideo = item.kind === 'video';
  video.hidden = !isVideo;
  stage.classList.toggle('is-video', isVideo);
  const media = isVideo ? video : audio;
  media.src = objectUrl;
  media.volume = Number(volume.value);
  title.textContent = item.name;
  meta.textContent = `${item.kind.toUpperCase()} · LOCAL FILE`;
  seek.value = '0';
  currentTimeLabel.textContent = '0:00';
  durationLabel.textContent = '0:00';
  render();
  if (autoplay) media.play().catch(() => updatePlayButton());
  updatePlayButton();
}
function render() {
  list.innerHTML = '';
  const visible = items.map((item, index) => ({ ...item, index }))
    .filter(item => filter === 'all' || item.kind === filter);
  empty.style.display = visible.length ? 'none' : 'flex';
  count.textContent = `${items.length} ITEMS`;

  visible.forEach(item => {
    const row = document.createElement('div');
    row.className = `media-item${item.index === current ? ' selected' : ''}`;
    const icon = document.createElement('div');
    icon.className = 'file-icon';
    icon.textContent = item.kind === 'video' ? '▣' : '♫';
    const info = document.createElement('div');
    info.className = 'file-info';
    const name = document.createElement('b');
    name.textContent = item.name;
    const details = document.createElement('span');
    details.textContent = `${item.kind.toUpperCase()} · ${(item.file.size / 1000000).toFixed(1)} MB`;
    info.append(name, details);
    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    remove.textContent = '×';
    row.append(icon, info, remove);
    row.addEventListener('click', () => load(item.index));
    remove.addEventListener('click', event => {
      event.stopPropagation();
      const wasCurrent = current === item.index;
      items.splice(item.index, 1);
      if (wasCurrent) {
        stopAndClearSources();
        current = -1;
        video.hidden = true;
        stage.classList.remove('is-video');
        title.textContent = 'Nothing playing yet';
        meta.textContent = 'Choose a file from your device';
        playBtn.textContent = '▶';
        seek.value = '0';
        currentTimeLabel.textContent = durationLabel.textContent = '0:00';
      } else if (current > item.index) {
        current--;
      }
      render();
    });
    list.append(row);
  });
}

input.addEventListener('change', () => {
  [...input.files].forEach(file => {
    const kind = file.type.startsWith('video/') ? 'video' :
      file.type.startsWith('audio/') ? 'audio' : null;
    if (kind) items.push({ file, name: file.name, kind });
  });
  render();
  input.value = '';
});
playBtn.addEventListener('click', () => {
  if (current < 0) {
    if (items.length) load(0);
    return;
  }
  const media = activeMedia();
  if (media.paused) media.play().catch(() => {});
  else media.pause();
});
[ audio, video ].forEach(media => {
  media.addEventListener('play', updatePlayButton);
  media.addEventListener('pause', updatePlayButton);
  media.addEventListener('timeupdate', updateTimeline);
  media.addEventListener('loadedmetadata', updateTimeline);
  media.addEventListener('ended', () => {
    updatePlayButton();
    if (current < items.length - 1) load(current + 1);
  });
});
seek.addEventListener('input', () => {
  if (current < 0) return;
  const media = activeMedia();
  if (Number.isFinite(media.duration)) media.currentTime = Number(seek.value) / 1000 * media.duration;
});
volume.addEventListener('input', () => {
  audio.volume = video.volume = Number(volume.value);
});
document.querySelector('#prevBtn').addEventListener('click', () => {
  if (items.length) load(Math.max(0, current - 1));
});
document.querySelector('#nextBtn').addEventListener('click', () => {
  if (items.length) load(Math.min(items.length - 1, current + 1));
});
document.querySelectorAll('.tab').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    button.classList.add('active');
    filter = button.dataset.filter;
    render();
  });
});
document.querySelector('#demoBtn').addEventListener('click', () => input.click());

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
