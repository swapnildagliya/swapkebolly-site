/* Plain YouTube links until pressed; then the lesson plays in the page from
   that moment. Nothing loads from YouTube before the click. */
(() => {
  "use strict";
  if (location.protocol === "file:") return;
  const film = document.getElementById("lesson");
  const play = (start) => {
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/SypNK7RtMg8?autoplay=1&rel=0&start=${start}`;
    frame.title = "Kalbeliya hand movements, lesson by Swapnil Dagliya";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    film.replaceChildren(frame);
    film.scrollIntoView({ block: "start" });
    frame.focus({ preventScroll: true });
  };
  document.querySelectorAll(".wt-film-play, .kh-jump").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      play(link.dataset.start);
    });
  });
})();
