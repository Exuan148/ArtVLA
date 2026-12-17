const $ = selector => document.querySelector(selector);
const clips = [...document.querySelectorAll('video[data-src]')];
const buttons = document.querySelectorAll('.motion');
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible = new Set();

function playClip(video) {
  if (!video.src) video.src = video.dataset.src;
  video.play().catch(error => { if (error.name !== "AbortError") video.controls = true; });
}
function updateClips() {
  buttons.forEach(button => button.textContent = paused ? 'Play clips' : 'Pause clips');
  for (const v of visible) {
    if (paused || document.hidden) v.pause();
    else if (v.paused) playClip(v);
  }
}
buttons.forEach(button => button.onclick = () => {
  paused = !paused;
  updateClips();
});
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const v = entry.target;
    if (entry.isIntersecting) visible.add(v);
    else {
      visible.delete(v);
      v.pause();
    }
  }
  updateClips();
}, {threshold: 0.01});
clips.forEach(v => observer.observe(v));
document.addEventListener('visibilitychange', updateClips);
updateClips();

for (const pair of document.querySelectorAll('.duo')) {
  const [left, right] = pair.querySelectorAll('video');
  left.ontimeupdate = () => {
    if (!left.paused && !right.paused && right.readyState >= 2 &&
        Math.abs(right.currentTime - left.currentTime) > .10) {
      right.currentTime = left.currentTime;
    }
  };
}
const links = [...document.querySelectorAll('nav a')];
const sections = links.map(link => $(link.hash));
function updateNav() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let current = -1;
  sections.forEach((section, i) => {
    if (atEnd || section.getBoundingClientRect().top <= 110) current = i;
  });
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('resize', updateNav);
updateNav();

$('#copy').onclick=async function(){
  try{await navigator.clipboard.writeText($('#bib').textContent);this.textContent='Copied!'}
  catch{
    const range=document.createRange();
    range.selectNodeContents($('#bib'));
    getSelection().removeAllRanges();getSelection().addRange(range);
    this.textContent=document.execCommand('copy')?'Copied!':'Text selected';
  }
  setTimeout(()=>this.textContent='Copy BibTeX',2000);
};
