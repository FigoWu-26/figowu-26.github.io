(function () {
  var toggle = document.querySelector(".dark-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var dark = document.documentElement.classList.toggle("dark");
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch (e) {}
    });
  }

  var role = document.getElementById("role");
  if (role) {
    var roles = ["a builder.", "a note-taker.", "still learning."];
    var i = 0;
    window.setInterval(function () {
      role.classList.add("fade-out");
      window.setTimeout(function () {
        i = (i + 1) % roles.length;
        role.textContent = roles[i];
        role.classList.remove("fade-out");
      }, 500);
    }, 2800);
  }

  document.querySelectorAll(".subscribe-form").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var note = form.parentElement.querySelector(".form-note") || form.querySelector(".form-note");
      if (!note) {
        note = document.createElement("p");
        note.className = "form-note";
        form.insertAdjacentElement("afterend", note);
      }
      note.hidden = false;
      note.textContent = "Nothing was sent. Connect this form to your newsletter when you want updates to go out.";
    });
  });

  var listings = document.querySelectorAll(".cp-listing");
  var cloud = document.querySelector(".tag-cloud");
  if (cloud && listings.length) {
    var current = new URLSearchParams(location.search).get("tag") || "all";

    function paint(tag) {
      current = tag || "all";
      cloud.querySelectorAll("a[data-tag]").forEach(function (link) {
        link.classList.toggle("is-on", current !== "all" && link.dataset.tag === current);
      });
      var shown = 0;
      listings.forEach(function (item) {
        var tags = (item.dataset.tags || "").split(/\s+/);
        var match = current === "all" || tags.indexOf(current) !== -1;
        item.hidden = !match;
        if (match) shown += 1;
      });
      var empty = document.querySelector(".empty-note");
      if (empty) empty.hidden = shown !== 0;
    }

    cloud.addEventListener("click", function (event) {
      var link = event.target.closest("a[data-tag]");
      if (!link) return;
      event.preventDefault();
      var tag = link.dataset.tag;
      var url = new URL(location.href);
      if (tag === "all") url.searchParams.delete("tag");
      else url.searchParams.set("tag", tag);
      history.replaceState(null, "", url);
      paint(tag);
    });

    paint(current);
  }

  var searchInput = document.querySelector("[data-search]");
  var searchRoot = document.querySelector("[data-search-results]");
  if (searchInput && searchRoot) {
    var indexNode = document.getElementById("search-index");
    var index = [];
    try {
      index = JSON.parse(indexNode.textContent);
    } catch (e) {}

    function render(query) {
      var q = query.trim().toLowerCase();
      var hits = index.filter(function (item) {
        if (!q) return true;
        return (item.title + " " + item.desc + " " + item.tags + " " + item.kind)
          .toLowerCase()
          .indexOf(q) !== -1;
      });
      if (!hits.length) {
        searchRoot.innerHTML = '<p class="empty-note">No matches.</p>';
        return;
      }
      searchRoot.innerHTML = hits
        .map(function (item) {
          return (
            '<div class="cp-listing">' +
            '<h4 class="cp-title"><a href="' + item.href + '">' + item.title + "</a></h4>" +
            '<p class="cp-desc">' + item.desc + "</p>" +
            '<p class="cp-date">' + (item.kind === "Prototype" ? "Prototype" : item.date + " · " + item.kind) + "</p>" +
            "</div>"
          );
        })
        .join("");
    }

    var initial = new URLSearchParams(location.search).get("q") || "";
    searchInput.value = initial;
    render(initial);
    searchInput.addEventListener("input", function () {
      render(searchInput.value);
    });
  }
})();
