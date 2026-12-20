import { spend, type Bag } from "./game.js";
export function connectFeed(bag: Bag, notify: (message: string) => void) {
  const video = document.querySelector("video")!,
    dialog = document.querySelector<HTMLDialogElement>("#feed")!,
    picker = document.querySelector("input")!;
  let clips = ["bloom.webm", "orbit.webm", "sunset.webm"],
    index = -1,
    shared = false,
    busy = false;
  const next = document.querySelector<HTMLButtonElement>("#next")!;
  fetch("/api/clips")
    .then((r) => r.json())
    .then((files) => {
      shared = true;
      clips.push(...files);
    })
    .catch(() => {
      /* Static preview keeps clips in this tab. */
    });
  function play() {
    if (!bag.plays) return notify("Gather at a flag to earn plays");
    if (busy) return;
    busy = true;
    index = (index + 1) % clips.length;
    video.src = clips[index];
    if (!dialog.open) dialog.showModal();
    video.onplaying = () => {
      if (busy) {
        spend(bag, "plays");
        busy = false;
        next.textContent = `Next · ${bag.plays} left`;
        next.disabled = !bag.plays;
      }
    };
    video.play().catch(() => {
      if (!busy) return;
      busy = false;
      dialog.close();
      notify("Could not play that clip. No charge.");
    });
  }
  document.querySelector<HTMLButtonElement>("#watch")!.onclick = next.onclick =
    play;
  document.querySelector<HTMLButtonElement>("#close")!.onclick = () =>
    dialog.close();
  dialog.onclose = () => {
    busy = false;
    video.pause();
  };
  let start = 0;
  video.ontouchstart = (e) => (start = e.touches[0].clientY);
  video.ontouchend = (e) => {
    if (start - e.changedTouches[0].clientY > 55) play();
  };
  const upload = document.querySelector<HTMLButtonElement>("#upload")!;
  upload.onclick = () =>
    bag.posts ? picker.click() : notify("Gather at a flag to earn a post");
  picker.onchange = async () => {
    const file = picker.files?.[0];
    picker.value = "";
    if (!file || !bag.posts) return;
    if (
      !["video/mp4", "video/webm"].includes(file.type) ||
      file.size > 20000000
    )
      return notify("Choose an MP4 or WebM under 20 MB");
    if (
      !confirm(
        shared
          ? "Share original file and metadata with this server for 1 post?"
          : "Add to this tab only for 1 post?",
      )
    )
      return;
    upload.disabled = true;
    try {
      let source;
      if (shared) {
        const r = await fetch("/api/clips", {
          method: "POST",
          headers: { "X-Grass": "1" },
          body: file,
        });
        if (!r.ok) throw Error();
        source = await r.json();
      } else source = URL.createObjectURL(file);
      clips.splice(index + 1, 0, source);
      spend(bag, "posts");
      notify("Added! Your clip is next in the feed.");
    } catch {
      notify("Upload failed. No charge.");
    } finally {
      upload.disabled = false;
    }
  };
}
