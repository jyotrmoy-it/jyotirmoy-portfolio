(function () {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  const source = params.get("source");
  const id = params.get("id");
  const allowed = new Set([
    "windows-server-guides.html",
    "file-server.html",
    "it-troubleshooting-guides.html",
    "tips-tricks.html",
    "it-asset-management.html"
  ]);
  const hero = document.querySelector(".page-hero .container");
  const content = document.getElementById("article-content");
  const fail = (message) => {
    if (hero) hero.innerHTML = '<p class="eyebrow">Knowledge Hub</p><h1>Article <span>unavailable.</span></h1><p class="lead">' + message + '</p>';
    if (content) content.innerHTML = '<p>Please return to the <a href="knowledge.html">Knowledge Hub</a> and choose an article.</p>';
    document.title = "Article unavailable | Byte By Jyotirmoy";
  };
  if (!allowed.has(source) || !/^guide-(0[1-9]|10)$/.test(id || "")) {
    fail("The requested article link is invalid.");
    return;
  }
  fetch(source, { credentials: "same-origin" })
    .then((response) => {
      if (!response.ok) throw new Error("The source guide could not be loaded.");
      return response.text();
    })
    .then((markup) => {
      const parsed = new DOMParser().parseFromString(markup, "text/html");
      // Preserve guide-specific layout and visual styles on the standalone article page.
      parsed.head.querySelectorAll("style").forEach((sourceStyle, index) => {
        const style = document.createElement("style");
        style.dataset.articleSource = source;
        style.dataset.articleStyleIndex = String(index);
        style.textContent = sourceStyle.textContent;
        document.head.appendChild(style);
      });
      const card = parsed.getElementById(id);
      if (!card) throw new Error("This article could not be found in the guide.");
      const title = card.querySelector("summary b");
      const description = card.querySelector("summary small");
      const visual = card.querySelector(".library-visual");
      const detail = card.querySelector(".library-detail");
      if (!title || !detail) throw new Error("The article content is incomplete.");
      const cleanTitle = title.textContent.trim();
      const cleanDescription = description ? description.textContent.trim() : "";
      hero.innerHTML = '<p class="eyebrow"><a href="knowledge.html">Knowledge Hub</a> / Full article</p><h1></h1><p class="lead"></p>';
      hero.querySelector("h1").textContent = cleanTitle;
      hero.querySelector(".lead").textContent = cleanDescription;
      content.replaceChildren();
      const standaloneCard = document.importNode(card, true);
      standaloneCard.open = true;
      const summary = standaloneCard.querySelector("summary");
      if (summary) summary.remove();
      content.appendChild(standaloneCard);
      const back = document.createElement("a");
      back.className = "text-link";
      back.href = "knowledge.html";
      back.textContent = "← Back to Knowledge Hub";
      content.appendChild(back);
      document.title = cleanTitle + " | Byte By Jyotirmoy";
      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = window.location.href.split("?")[0] + "?source=" + encodeURIComponent(source) + "&id=" + encodeURIComponent(id);
      document.head.appendChild(canonical);
    })
    .catch((error) => fail(error.message || "The article could not be loaded."));
})();