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
const reviews = document.querySelector(".reviews ul");
const cards = REVIEWS.map(r => `<li><span class="five" role="img" aria-label="5/5">★★★★★</span><blockquote lang="${r.lang}">${r.text}</blockquote><small data-region="${r.region}" data-year="${r.year}"></small></li>`).join("");
// Twice, so that they can go round without a gap.
reviews.innerHTML = cards + cards.replaceAll("<li>", '<li aria-hidden="true">');
onLanguage.push(() => {
  const regions = new Intl.DisplayNames(language.code, { type: "region" });
  reviews.querySelectorAll("small").forEach(el => { el.textContent = `${regions.of(el.dataset.region)}, ${el.dataset.year}`; });
});
