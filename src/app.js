const videos = [
  { id: 1, title: "A quiet moment in nature", category: "Nature", description: "Take a breath and enjoy the little things.", icon: "🌿", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
  { id: 2, title: "The beauty of small details", category: "Learning", description: "A closer look at the world around us.", icon: "✦", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
  { id: 3, title: "Slow days, clear mind", category: "Lifestyle", description: "A little pause in a busy day.", icon: "☀", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
  { id: 4, title: "A world in bloom", category: "Nature", description: "Watch nature unfold in motion.", icon: "🌱", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
  { id: 5, title: "Learn by observing", category: "Learning", description: "Curiosity starts with a closer look.", icon: "◉", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
  { id: 6, title: "Make room for calm", category: "Lifestyle", description: "A simple reminder to slow down.", icon: "☁", src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" }
];
let activeCategory = "All";
const saved = new Set();
const grid = document.querySelector("#videoGrid");
const search = document.querySelector("#searchInput");

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = videos.filter(video =>
    (activeCategory === "All" || video.category === activeCategory) &&
    `${video.title} ${video.description} ${video.category}`.toLowerCase().includes(query)
  );
  grid.innerHTML = visible.map(video => `
    <article class="video-card">
      <div class="thumb ${video.category.toLowerCase()}"><span class="thumb-icon">${video.icon}</span></div>
      <div class="card-body">
        <div class="card-top">
          <span class="category">${video.category}</span>
          <button class="save-btn ${saved.has(video.id) ? "saved" : ""}" data-save="${video.id}" aria-label="Save ${video.title}">${saved.has(video.id) ? "♥" : "♡"}</button>
        </div>
        <h3>${video.title}</h3><p>${video.description}</p>
        <button class="watch-btn" data-play="${video.id}">Watch video <span>→</span></button>
      </div>
    </article>`).join("");
  document.querySelector("#resultCount").textContent = `${visible.length} videos`;
  document.querySelector("#emptyState").hidden = visible.length !== 0;
  document.querySelector("#watchlistItems").textContent = saved.size
    ? [...saved].map(id => videos.find(video => video.id === id).title).join(" · ")
    : "Your saved videos will appear here.";
}

document.querySelector("#filters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
  render();
});
search.addEventListener("input", render);

grid.addEventListener("click", event => {
  const saveButton = event.target.closest("[data-save]");
  if (saveButton) {
    const id = Number(saveButton.dataset.save);
    saved.has(id) ? saved.delete(id) : saved.add(id);
    render();
    return;
  }
  const playButton = event.target.closest("[data-play]");
  if (!playButton) return;
  const video = videos.find(item => item.id === Number(playButton.dataset.play));
  document.querySelector("#playerTitle").textContent = video.title;
  const player = document.querySelector("#videoPlayer");
  player.src = video.src;
  document.querySelector("#playerDialog").showModal();
  player.play().catch(() => {});
});

function closePlayer() {
  const player = document.querySelector("#videoPlayer");
  player.pause();
  player.removeAttribute("src");
  player.load();
  document.querySelector("#playerDialog").close();
}
document.querySelector("#closePlayer").addEventListener("click", closePlayer);
document.querySelector("#playerDialog").addEventListener("click", event => {
  if (event.target === event.currentTarget) closePlayer();
});
document.querySelector("#year").textContent = new Date().getFullYear();
render();

// Text-to-video prompt studio: prepares a detailed prompt and copies it for use
// with a connected video-generation provider. It does not render video by itself.
const promptForm = document.querySelector("#videoPromptForm");
if (promptForm) {
  promptForm.addEventListener("submit", async event => {
    event.preventDefault();
    const scene = document.querySelector("#videoPrompt").value.trim();
    const cast = document.querySelector("#castChoice").value;
    const format = document.querySelector("#videoFormat").value;
    const captions = document.querySelector("#captionsOn").checked;
    const subtitle = document.querySelector("#subtitleText").value.trim();
    const castDescription = {
      boys: "Include boys or young men as characters, shown respectfully and naturally.",
      girls: "Include girls or young women as characters, shown respectfully and naturally.",
      mixed: "Include a mixed group of boys and girls as characters, shown respectfully and naturally.",
      none: "Do not show any people."
    }[cast];
    const prompt = [
      "Create an original video based on this scene: " + scene,
      castDescription,
      "Aspect ratio: " + format + ".",
      captions ? "Add readable, accurately spelled subtitles at the bottom: " + (subtitle || "Generate concise subtitles matching the spoken dialogue.") : "Do not add subtitles or text overlays.",
      "Use clear visuals, natural movement, consistent characters, and suitable lighting."
    ].join("\n");
    const status = document.querySelector("#creatorStatus");
    try {
      await navigator.clipboard.writeText(prompt);
      status.textContent = "Your video prompt has been copied. Paste it into a connected AI video generator to render the video.";
    } catch {
      status.textContent = "Your prompt is ready. Select and copy the text below, then paste it into an AI video generator.";
      let output = document.querySelector("#generatedPrompt");
      if (!output) {
        output = document.createElement("textarea");
        output.id = "generatedPrompt";
        output.rows = 7;
        output.readOnly = true;
        output.style.width = "100%";
        output.style.marginTop = "12px";
        promptForm.append(output);
      }
      output.value = prompt;
    }
  });
}
