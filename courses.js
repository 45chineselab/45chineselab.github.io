let activeLesson = null;

function closePlayer() {
  if (!activeLesson) return;

  const player = activeLesson.closest(".course-unit").querySelector(".course-player");
  player.querySelector(".player-viewport").replaceChildren();
  player.hidden = true;
  activeLesson.removeAttribute("aria-current");
  activeLesson = null;
}

document.querySelectorAll(".lesson-link[data-video]").forEach((lesson) => {
  lesson.addEventListener("click", (event) => {
    if (location.protocol === "file:" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closePlayer();

    const unit = lesson.closest(".course-unit");
    const player = unit.querySelector(".course-player");
    const heading = player.querySelector("h3");
    const part = lesson.querySelector(".lesson-name").textContent;
    const course = unit.querySelector(".course-topic-name").textContent.trim();
    const frame = document.createElement("iframe");

    heading.textContent = part;
    frame.src = "https://www.youtube-nocookie.com/embed/" + lesson.dataset.video + "?autoplay=1&rel=0";
    frame.title = course + " " + part;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    player.querySelector(".player-viewport").replaceChildren(frame);
    player.querySelector(".player-external").href = lesson.href;
    player.hidden = false;
    activeLesson = lesson;
    lesson.setAttribute("aria-current", "true");

    heading.focus({ preventScroll: true });
    player.scrollIntoView({ block: "start" });
  });
});

document.querySelectorAll(".player-close").forEach((button) => {
  button.addEventListener("click", () => {
    const lesson = activeLesson;
    closePlayer();
    lesson?.focus();
  });
});

const topics = Array.from(document.querySelectorAll(".course-topic"));
topics.forEach((topic) => {
  topic.addEventListener("toggle", () => {
    if (!topic.open && topic.contains(activeLesson)) closePlayer();
  });
});

const search = document.querySelector("#course-search");
const catalog = document.querySelector(".course-catalog");
const aisles = Array.from(catalog.querySelectorAll(".course-category"));
const status = document.querySelector("#course-count");
const noResults = document.querySelector("#course-no-results");
const jumps = document.querySelector(".course-category-links");
const normalize = (text) => text.normalize("NFKC").toLowerCase().replace(/[《》「」\s‧・·]/g, "");
const searchIndex = topics.map((topic) => normalize(topic.closest(".course-category").querySelector("h2").textContent + topic.textContent));

search.addEventListener("input", () => {
  const terms = search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  let visible = 0;

  topics.forEach((topic, index) => {
    const matches = terms.every((term) => searchIndex[index].includes(term));
    topic.hidden = !matches;
    if (matches) visible += 1;
    else if (topic.open) topic.open = false;
  });
  aisles.forEach((section) => {
    const hasMatches = Boolean(section.querySelector(".course-topic:not([hidden])"));
    section.hidden = !hasMatches;
    jumps.querySelector('a[href="#' + section.id + '"]').hidden = !hasMatches;
  });
  status.textContent = terms.length
    ? "找到 " + visible + " 個課題"
    : topics.length + " 個課題 · " + catalog.querySelectorAll(".lesson-link").length + " 段影片";
  noResults.hidden = visible > 0;
});

function openLinkedTopic() {
  const topic = document.getElementById(location.hash.slice(1));
  if (topic?.classList.contains("course-topic")) topic.open = true;
}
window.addEventListener("hashchange", openLinkedTopic);
openLinkedTopic();
