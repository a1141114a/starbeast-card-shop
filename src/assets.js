'use strict';
(() => {
  const root = document.documentElement;
  const base = new URL("./assets/", document.baseURI);
  window.shopImageURL = id => new URL(id + ".webp?v=prints2", base).href;
  const images = ["store","faces","wraps","set0","set1","set2","set3","set4","set5","set6","set7","set8","set9","set10","set11","baby0","baby1","baby2","baby3","baby4","baby5","baby6","baby7","baby8","baby9","baby10","baby11"];
  for (const id of images) {
    root.style.setProperty("--" + id, "url(" + JSON.stringify(window.shopImageURL(id)) + ")");
  }
})();
