// Real App Store reviews, word for word and in the language they were written in.
// Fills <section class="reviews">; load it after site.js.
const REVIEWS = [
  { lang: "en", region: "GB", year: 2024, text: "“This is the best of the best. No ‘advice’, no line charts or diagrams, no feeding plan or monthly fee, just what you need and nothing more.”" },
  { lang: "en", region: "US", year: 2025, text: "“The watch feature is a lifesaver…”" },
  { lang: "en", region: "CA", year: 2024, text: "“This is the first app I have ever rated, but felt the need to review it for other moms. This app has been a lifesaver for peace of mind…”" },
  { lang: "en", region: "AU", year: 2024, text: "“I would rate this higher than 5 stars if that was possible!”" },
  { lang: "en", region: "US", year: 2026, text: "“Delete the other apps that are stressing you out and switch to Feedr”" },
  { lang: "en", region: "US", year: 2026, text: "“…I’m mom of 5 and this app is my salvation”" },
  { lang: "en", region: "AU", year: 2026, text: "“…being able to just pay a small one off fee for use it is such a refreshing change to all the subscription based models out there.”" },
  { lang: "en", region: "US", year: 2022, text: "“This app does one thing and it does it perfectly!”" },
  { lang: "de", region: "DE", year: 2025, text: "„Wir haben 10 Apps ausprobiert, alle machen viel mehr als sie sollen und sind unnötig komplex. Diese App ist einfach gut designed!“" },
  { lang: "en", region: "US", year: 2024, text: "“Thank you for making new mom life just a little easier.”" },
];
const strip = document.querySelector(".reviews");
const reviews = strip.querySelector("ul");
const cards = REVIEWS.map(r => `<li><span class="five" role="img" aria-label="5/5">★★★★★</span><blockquote lang="${r.lang}">${r.text}</blockquote><small data-region="${r.region}" data-year="${r.year}"></small></li>`).join("");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Four times, so that they can go round, and be swiped both ways, without a gap.
reviews.innerHTML = cards + (still ? "" : cards.replaceAll("<li>", '<li aria-hidden="true">').repeat(3));
onLanguage.push(() => {
  const regions = new Intl.DisplayNames(language.code, { type: "region" });
  reviews.querySelectorAll("small").forEach(el => { el.textContent = `${regions.of(el.dataset.region)}, ${el.dataset.year}`; });
});

// The strip moves by an animation; swiping and dragging scroll it on top of that. While
// someone does, the animation waits.
const round = () => reviews.children[REVIEWS.length].offsetLeft - reviews.children[0].offsetLeft;
let touching = false, resting, going;
// Back to the second of the four lists, which looks the same, so there is room on both sides.
function centre() {
  if (!still) strip.scrollLeft = round() + strip.scrollLeft % round();
}
function hold() {
  strip.classList.add("held");
  clearTimeout(resting);
  if (touching) return;
  resting = setTimeout(() => { centre(); strip.classList.remove("held"); }, 900);
}
centre();
let settled = strip.scrollLeft;
strip.addEventListener("scroll", () => {
  if (Math.abs(strip.scrollLeft - settled) > 1 || strip.classList.contains("held")) hold();
  settled = strip.scrollLeft;
}, { passive: true });
strip.addEventListener("touchstart", () => { touching = true; hold(); }, { passive: true });
["touchend", "touchcancel"].forEach(name => strip.addEventListener(name, () => { touching = false; hold(); }, { passive: true }));

// With a mouse: grab and drag, and let it glide on.
strip.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse" || e.button) return;
  e.preventDefault();
  cancelAnimationFrame(going);
  centre();
  let x = e.clientX, at = e.timeStamp, speed = 0, left = strip.scrollLeft;
  touching = true;
  hold();
  strip.classList.add("dragged");
  strip.setPointerCapture(e.pointerId);
  const move = e => {
    const passed = Math.max(1, e.timeStamp - at);
    speed = .7 * (x - e.clientX) / passed + .3 * speed;
    left += x - e.clientX;
    strip.scrollLeft = left;
    x = e.clientX; at = e.timeStamp;
  };
  const drop = e => {
    strip.removeEventListener("pointermove", move);
    strip.removeEventListener("pointerup", drop);
    strip.removeEventListener("pointercancel", drop);
    strip.classList.remove("dragged");
    touching = false;
    hold();
    if (still || e.timeStamp - at > 80) return;
    let before = performance.now();
    going = requestAnimationFrame(function glide(now) {
      const passed = Math.min(40, now - before);
      before = now;
      left += speed * passed;
      speed *= Math.exp(-passed / 325);
      strip.scrollLeft = left;
      if (Math.abs(speed) > .02) going = requestAnimationFrame(glide);
    });
  };
  strip.addEventListener("pointermove", move);
  strip.addEventListener("pointerup", drop);
  strip.addEventListener("pointercancel", drop);
});
