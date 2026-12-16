const STORAGE_KEYS = {
  tracks: 'sonora-tracks-v1',
  playlists: 'sonora-playlists-v1',
  liked: 'sonora-liked-v1',
};

const starterTracks = [
  { id: 'track-01', title: 'Afterglow', artist: 'Mira Sol', genre: 'Chill', duration: '3:42', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 'track-02', title: 'Neon Reverie', artist: 'The Satellites', genre: 'Electronic', duration: '4:08', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 'track-03', title: 'Soft Focus', artist: 'June Wilder', genre: 'Indie', duration: '3:16', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
  { id: 'track-04', title: 'Velvet Hours', artist: 'Oro & The Blue', genre: 'Jazz', duration: '5:02', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
  { id: 'track-05', title: 'Electric Bloom', artist: 'Nia Voss', genre: 'Pop', duration: '3:31', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
  { id: 'track-06', title: 'Midnight Swim', artist: 'Low Season', genre: 'Chill', duration: '4:24', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3' },
  { id: 'track-07', title: 'Parallel Lines', artist: 'Kairo', genre: 'Electronic', duration: '3:57', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3' },
  { id: 'track-08', title: 'Paper Moons', artist: 'Elio Grey', genre: 'Indie', duration: '3:48', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
];

const starterPlaylists = [
  { id: 'liked', name: 'Piesele apreciate', trackIds: [], special: true },
  { id: 'late-night', name: 'Late night drive', trackIds: ['track-02', 'track-06'] },
  { id: 'new-finds', name: 'New discoveries', trackIds: ['track-01', 'track-05'] },
];

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`Nu s-au putut încărca datele pentru ${key}.`, error);
    return fallback;
  }
}

let tracks = readStorage(STORAGE_KEYS.tracks, starterTracks);
let playlists = readStorage(STORAGE_KEYS.playlists, starterPlaylists);
let likedIds = readStorage(STORAGE_KEYS.liked, []);
let activeGenre = 'Toate';
let activePlaylistId = null;
let currentTrackId = null;
let isAdminOpen = false;
let isShuffle = false;
let isRepeat = false;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const audio = $('#audio-player');
const playerPlayButton = $('#play-button');

function saveState() {
  localStorage.setItem(STORAGE_KEYS.tracks, JSON.stringify(tracks));
  localStorage.setItem(STORAGE_KEYS.playlists, JSON.stringify(playlists));
  localStorage.setItem(STORAGE_KEYS.liked, JSON.stringify(likedIds));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
}

function getVisibleTracks() {
  const query = $('#search-input').value.trim().toLocaleLowerCase('ro');
  let visibleTracks = tracks;
  if (activePlaylistId) {
    const playlist = playlists.find((item) => item.id === activePlaylistId);
    visibleTracks = playlist?.special
      ? tracks.filter((track) => likedIds.includes(track.id))
      : tracks.filter((track) => playlist?.trackIds.includes(track.id));
  }
  if (activeGenre !== 'Toate') visibleTracks = visibleTracks.filter((track) => track.genre.toLocaleLowerCase('ro') === activeGenre.toLocaleLowerCase('ro'));
  if (query) {
    visibleTracks = visibleTracks.filter((track) =>
      `${track.title} ${track.artist} ${track.genre}`.toLocaleLowerCase('ro').includes(query),
    );
  }
  return visibleTracks;
}

function renderTracks() {
  const visibleTracks = getVisibleTracks();
  const grid = $('#track-grid');
  grid.innerHTML = visibleTracks.map((track, index) => `
    <article class="track-card ${currentTrackId === track.id ? 'playing' : ''}">
      <div class="cover-wrap">
        ${track.cover
          ? `<img src="${escapeHtml(track.cover)}" alt="Coperta albumului ${escapeHtml(track.title)}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.hidden=false" />
            <div class="cover-art art-default" hidden><span class="cover-symbol">✳</span><strong>${escapeHtml(track.title)}</strong></div>`
          : `<div class="cover-art art-${['chill', 'electronic', 'indie', 'jazz', 'pop'].includes(track.genre.toLowerCase()) ? track.genre.toLowerCase() : ['default', 'chill', 'pop', 'indie'][index % 4]}" >
            <span class="cover-symbol">${['✳', '⌁', '✦', '♬'][index % 4]}</span><strong>${escapeHtml(track.title)}</strong></div>`}
        <button class="card-play" data-play="${escapeHtml(track.id)}" aria-label="Redă ${escapeHtml(track.title)}">
          ${currentTrackId === track.id && !audio.paused ? 'Ⅱ' : '▶'}
        </button>
      </div>
      <div class="card-title-row">
        <span class="track-title">${escapeHtml(track.title)}</span>
        <button class="like-button ${likedIds.includes(track.id) ? 'liked' : ''}" data-like="${escapeHtml(track.id)}" aria-label="Apreciază ${escapeHtml(track.title)}">${likedIds.includes(track.id) ? '♥' : '♡'}</button>
      </div>
      <div class="track-artist">${escapeHtml(track.artist)}</div>
      <div class="track-meta"><span>${escapeHtml(track.genre)}</span><span>${escapeHtml(track.duration || '—')}</span></div>
    </article>
  `).join('');
  $('#empty-state').hidden = visibleTracks.length > 0;
  grid.hidden = visibleTracks.length === 0;
}

function renderPlaylists() {
  $('#playlist-list').innerHTML = playlists.map((playlist) => {
    const count = playlist.special ? likedIds.length : playlist.trackIds.length;
    return `<button class="playlist-item ${activePlaylistId === playlist.id ? 'active' : ''}" data-playlist="${escapeHtml(playlist.id)}">
      <span class="playlist-thumb">${playlist.special ? '♥' : '♫'}</span>
      <span>${escapeHtml(playlist.name)}</span><span class="track-count">${count}</span>
    </button>`;
  }).join('');
}

function renderAdminTracks() {
  $('#admin-track-count').textContent = `${tracks.length} piese`;
  $('#admin-track-list').innerHTML = tracks.map((track) => `
    <div class="admin-track-row">
      <div><strong>${escapeHtml(track.title)}</strong><span>${escapeHtml(track.artist)} · ${escapeHtml(track.genre)}</span></div>
      <button class="delete-track" data-delete-track="${escapeHtml(track.id)}" aria-label="Șterge ${escapeHtml(track.title)}">×</button>
    </div>
  `).join('');
}

function render() {
  renderTracks();
  renderPlaylists();
  renderAdminTracks();
  const playlist = playlists.find((item) => item.id === activePlaylistId);
  $('#section-title').textContent = playlist ? playlist.name : 'Descoperă muzică';
}

function updatePlayer() {
  const track = tracks.find((item) => item.id === currentTrackId);
  if (!track) return;
  $('#player-title').textContent = track.title;
  $('#player-artist').textContent = track.artist;
  $('#player-cover').innerHTML = track.cover
    ? `<img src="${escapeHtml(track.cover)}" alt="" onerror="this.style.display='none'; this.parentElement.textContent='♫'" />`
    : '♫';
  $('#like-current').classList.toggle('liked', likedIds.includes(track.id));
  $('#like-current').textContent = likedIds.includes(track.id) ? '♥' : '♡';
  renderTracks();
}

async function playTrack(trackId) {
  const track = tracks.find((item) => item.id === trackId);
  if (!track) return;
  if (currentTrackId === trackId && !audio.paused) {
    audio.pause();
    return;
  }
  if (currentTrackId !== trackId) {
    currentTrackId = trackId;
    audio.src = track.audio;
    updatePlayer();
  }
  try {
    await audio.play();
    playerPlayButton.textContent = 'Ⅱ';
    playerPlayButton.setAttribute('aria-label', 'Pauză');
    renderTracks();
  } catch (error) {
    console.error('Nu s-a putut reda previzualizarea audio.', error);
    showToast('Previzualizarea nu este disponibilă momentan.');
  }
}

function toggleLike(trackId) {
  if (likedIds.includes(trackId)) likedIds = likedIds.filter((id) => id !== trackId);
  else likedIds.push(trackId);
  saveState();
  render();
  if (currentTrackId === trackId) updatePlayer();
}

function playNext(direction = 1) {
  const collection = getVisibleTracks();
  if (!collection.length) return;
  const currentIndex = collection.findIndex((track) => track.id === currentTrackId);
  const nextIndex = isShuffle
    ? Math.floor(Math.random() * collection.length)
    : (currentIndex + direction + collection.length) % collection.length;
  playTrack(collection[nextIndex].id);
}

function createPlaylist(name) {
  const cleanName = name.trim();
  if (!cleanName) return;
  playlists.push({ id: `playlist-${Date.now()}`, name: cleanName, trackIds: [] });
  saveState();
  render();
  showToast(`Playlistul „${cleanName}” a fost creat.`);
}

document.addEventListener('click', (event) => {
  const playButton = event.target.closest('[data-play]');
  const likeButton = event.target.closest('[data-like]');
  const playlistButton = event.target.closest('[data-playlist]');
  const deleteButton = event.target.closest('[data-delete-track]');
  if (playButton) playTrack(playButton.dataset.play);
  if (likeButton) toggleLike(likeButton.dataset.like);
  if (playlistButton) {
    activePlaylistId = activePlaylistId === playlistButton.dataset.playlist ? null : playlistButton.dataset.playlist;
    activeGenre = 'Toate';
    document.querySelectorAll('.genre-chip').forEach((chip) => chip.classList.toggle('selected', chip.dataset.genre === 'Toate'));
    render();
  }
  if (deleteButton) {
    const trackId = deleteButton.dataset.deleteTrack;
    tracks = tracks.filter((track) => track.id !== trackId);
    playlists = playlists.map((playlist) => ({ ...playlist, trackIds: playlist.trackIds.filter((id) => id !== trackId) }));
    likedIds = likedIds.filter((id) => id !== trackId);
    if (currentTrackId === trackId) {
      audio.pause();
      audio.removeAttribute('src');
      currentTrackId = null;
      $('#player-title').textContent = 'Alege o piesă';
      $('#player-artist').textContent = 'Sonora';
      $('#player-cover').textContent = '♫';
      playerPlayButton.textContent = '▶';
    }
    saveState();
    render();
    showToast('Piesa a fost eliminată din catalog.');
  }
});

document.querySelectorAll('.genre-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeGenre = chip.dataset.genre;
    activePlaylistId = null;
    document.querySelectorAll('.genre-chip').forEach((item) => item.classList.toggle('selected', item === chip));
    render();
  });
});

$('#search-input').addEventListener('input', () => {
  activePlaylistId = null;
  render();
  if ($('#search-input').value) $('#section-title').textContent = 'Rezultatele căutării';
});

$('#new-playlist').addEventListener('click', () => $('#playlist-dialog').showModal());
$('#playlist-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  createPlaylist(new FormData(form).get('name'));
  form.reset();
  $('#playlist-dialog').close();
});

$('#explore-button').addEventListener('click', () => {
  $('#search-input').focus();
  $('.music-section').scrollIntoView({ behavior: 'smooth' });
});
$('#see-all').addEventListener('click', () => {
  activeGenre = 'Toate';
  activePlaylistId = null;
  $('#search-input').value = '';
  document.querySelectorAll('.genre-chip').forEach((chip) => chip.classList.toggle('selected', chip.dataset.genre === 'Toate'));
  render();
});
document.querySelectorAll('[data-mood]').forEach((button) => {
  button.addEventListener('click', () => {
    activeGenre = button.dataset.mood;
    activePlaylistId = null;
    document.querySelectorAll('.genre-chip').forEach((chip) => chip.classList.toggle('selected', chip.dataset.genre === activeGenre));
    render();
    $('.music-section').scrollIntoView({ behavior: 'smooth' });
  });
});
document.querySelectorAll('.nav-link').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach((item) => item.classList.toggle('active', item === button));
    if (button.dataset.view === 'search') $('#search-input').focus();
    if (button.dataset.view === 'home') {
      activePlaylistId = null;
      activeGenre = 'Toate';
      $('#search-input').value = '';
      render();
    }
    if (button.dataset.view === 'library') {
      activePlaylistId = 'liked';
      render();
    }
  });
});

$('#admin-toggle').addEventListener('click', () => {
  isAdminOpen = !isAdminOpen;
  $('#admin-panel').hidden = !isAdminOpen;
  $('#admin-toggle').classList.toggle('active', isAdminOpen);
});
$('#close-admin').addEventListener('click', () => {
  isAdminOpen = false;
  $('#admin-panel').hidden = true;
  $('#admin-toggle').classList.remove('active');
});
$('#track-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
  const track = {
    id: `track-${Date.now()}`,
    title: fields.title.trim(),
    artist: fields.artist.trim(),
    genre: fields.genre.trim(),
    audio: fields.audio.trim(),
    cover: fields.cover.trim(),
    duration: '—',
  };
  tracks.unshift(track);
  saveState();
  render();
  event.currentTarget.reset();
  showToast(`„${track.title}” a fost adăugată în catalog.`);
});

playerPlayButton.addEventListener('click', () => {
  if (!currentTrackId) {
    const firstTrack = getVisibleTracks()[0] || tracks[0];
    if (firstTrack) playTrack(firstTrack.id);
  } else if (audio.paused) {
    playTrack(currentTrackId);
  } else {
    audio.pause();
  }
});
$('#previous-button').addEventListener('click', () => playNext(-1));
$('#next-button').addEventListener('click', () => playNext(1));
$('#shuffle-button').addEventListener('click', (event) => {
  isShuffle = !isShuffle;
  event.currentTarget.classList.toggle('active', isShuffle);
});
$('#repeat-button').addEventListener('click', (event) => {
  isRepeat = !isRepeat;
  audio.loop = isRepeat;
  event.currentTarget.classList.toggle('active', isRepeat);
});
$('#like-current').addEventListener('click', () => {
  if (currentTrackId) toggleLike(currentTrackId);
});
$('#volume-control').addEventListener('input', (event) => { audio.volume = Number(event.currentTarget.value); });
$('#seek-bar').addEventListener('input', (event) => {
  if (Number.isFinite(audio.duration)) audio.currentTime = (Number(event.currentTarget.value) / 100) * audio.duration;
});

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

audio.volume = Number($('#volume-control').value);
audio.addEventListener('play', () => {
  playerPlayButton.textContent = 'Ⅱ';
  playerPlayButton.setAttribute('aria-label', 'Pauză');
  renderTracks();
});
audio.addEventListener('pause', () => {
  playerPlayButton.textContent = '▶';
  playerPlayButton.setAttribute('aria-label', 'Redă');
  renderTracks();
});
audio.addEventListener('timeupdate', () => {
  $('#current-time').textContent = formatTime(audio.currentTime);
  $('#duration').textContent = formatTime(audio.duration);
  $('#seek-bar').value = Number.isFinite(audio.duration) && audio.duration
    ? (audio.currentTime / audio.duration) * 100
    : 0;
});
audio.addEventListener('ended', () => { if (!isRepeat) playNext(1); });
audio.addEventListener('error', () => {
  if (currentTrackId) showToast('Previzualizarea nu a putut fi încărcată.');
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('#search-input').focus();
  }
  if (event.key === 'Escape' && isAdminOpen) {
    isAdminOpen = false;
    $('#admin-panel').hidden = true;
    $('#admin-toggle').classList.remove('active');
  }
});

render();
