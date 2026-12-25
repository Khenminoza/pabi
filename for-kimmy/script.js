const $ = id => document.getElementById(id);
const theme = $('theme'), song = $('song');
const PIN = '0326';
let entered = '', started = false;

function showLock() {
  $('loading').hidden = true;
  $('lock').hidden = false;
  $('player').hidden = false;
}
const play = a => a.play().catch(() => {});

// Try to start the music when loading ends. If the browser blocks it, ask for one tap.
setTimeout(() => {
  theme.play().then(showLock).catch(err => {
    if (err.name === 'NotAllowedError') $('open').hidden = false;
    else showLock();
  });
}, 3200);
$('open').onclick = () => { play(theme); showLock(); };

$('toggle').onclick = () => theme.paused ? (song.pause(), play(theme)) : theme.pause();
theme.onplay = () => { $('toggle').textContent = '❚❚'; $('player').classList.add('playing'); };
theme.onpause = () => { $('toggle').textContent = '▶'; $('player').classList.remove('playing'); };

['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k => {
  const b = document.createElement('button');
  b.textContent = k;
  if (!k) b.disabled = true;
  b.onclick = () => press(k);
  $('keys').append(b);
});

function press(k) {
  if (k === '⌫') entered = entered.slice(0, -1);
  else if (entered.length < 4) entered += k;
  else return;
  [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i < entered.length));
  if (entered.length < 4) return;
  setTimeout(() => {
    if (entered === PIN) {
      $('lock').hidden = true;
      $('home').hidden = false;
      scrollTo(0, 0);
    } else {
      $('dots').classList.add('shake');
      setTimeout(() => {
        $('dots').classList.remove('shake');
        entered = '';
        [...$('dots').children].forEach(d => d.classList.remove('on'));
      }, 400);
    }
  }, 200);
}

const tracks = [...document.querySelectorAll('.track')];
const cassette = document.querySelector('.cassette');
let current = null;

function select(btn) {
  if (current === btn && !song.paused) return song.pause();
  if (current !== btn) { current = btn; song.src = btn.dataset.src; $('seek').value = 0; }
  theme.pause();
  song.play().catch(() => $('now').textContent = 'Add the MP3 to the music folder to play this song.');
}
function paint() {
  const on = !song.paused;
  tracks.forEach(t => {
    const active = on && t === current;
    t.classList.toggle('on', active);
    t.textContent = active ? '❚❚' : '▶';
  });
  cassette.classList.toggle('playing', on);
  if (current) {
    const li = current.closest('li');
    $('now').textContent = (on ? 'Now playing: ' : 'Paused: ') + li.querySelector('strong').textContent + ' by ' + li.querySelector('small').textContent;
  }
}
song.onplay = song.onpause = paint;

tracks.forEach(btn => btn.closest('li').onclick = () => select(btn));
cassette.onclick = () => select(current || tracks[0]);
cassette.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cassette.click(); } };

song.ontimeupdate = () => { if (song.duration) $('seek').value = song.currentTime / song.duration * 100; };
$('seek').oninput = () => { if (song.duration) song.currentTime = $('seek').value / 100 * song.duration; };
// when a song ends, play the next one, then return to our song
song.onended = () => {
  const next = tracks[tracks.indexOf(current) + 1];
  if (next) select(next);
  else { $('seek').value = 0; play(theme); }
};

$('preview').innerHTML = $('full').innerHTML;
$('heart').onclick = $('more').onclick = () => $('letter').showModal();
$('close').onclick = () => $('letter').close();
