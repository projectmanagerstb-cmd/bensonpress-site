(function () {
  var stateCode = "CA";
  var goalId = null;
  var catalog = null;

  function money(amount, currency) {
    var cents = Math.round(Number(amount) * 100);
    var hasCents = cents % 100 !== 0;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: 2
    }).format(amount);
  }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value == null || value === false) return;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "disabled") node.disabled = true;
        else node.setAttribute(key, value);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      if (arguments[i]) node.appendChild(arguments[i]);
    }
    return node;
  }

  function jurisdictionLabel(code) {
    if (code === "US") return "Federal";
    if (code === "US+CA") return "Federal + CA";
    if (code === "CA") return "California";
    return code;
  }

  function productById(id) {
    return catalog.products.find(function (product) { return product.id === id; });
  }

  function setNote(text) {
    var note = document.getElementById("statemsg");
    if (!text) {
      note.hidden = true;
      note.textContent = "";
      return;
    }
    note.hidden = false;
    note.textContent = text;
  }

  function card(product) {
    var pills = el("div", { class: "diy-pills" });
    if (product.badge) pills.appendChild(el("span", { class: "diy-pill best", text: product.badge }));
    pills.appendChild(el("span", { class: "diy-pill", text: jurisdictionLabel(product.jurisdiction) }));
    if (product.status === "draft_in_review") {
      pills.appendChild(el("span", { class: "diy-pill rev", text: catalog.status_labels.draft_in_review || "In review" }));
    }
    var flags = product.flags || product.badges || [];
    if (flags.indexOf("rules_changing") !== -1) {
      pills.appendChild(el("span", { class: "diy-pill warn", text: catalog.status_labels.rules_changing || "Rules changing" }));
    }
    if (product.status === "on_hold") {
      pills.appendChild(el("span", { class: "diy-pill hold", text: catalog.status_labels.on_hold || "On hold" }));
    }

    var article = el("article", { class: "tile diy-card span-4" });
    if (product.cover_image) {
      var cover = el("div", { class: "diy-cover" });
      cover.appendChild(el("img", {
        src: product.cover_image,
        alt: product.name + " cover",
        width: "900",
        height: "1165"
      }));
      article.appendChild(cover);
    }
    article.appendChild(pills);
    article.appendChild(el("h3", { text: product.name }));
    article.appendChild(el("p", { text: product.description || "Part of the DIY documentation catalog." }));

    if (product.whats_inside && product.whats_inside.length) {
      var list = el("ul");
      product.whats_inside.forEach(function (item) {
        list.appendChild(el("li", { text: item }));
      });
      article.appendChild(list);
    }

    article.appendChild(el("p", { class: "diy-price", text: money(product.price, catalog.currency) }));
    article.appendChild(el("button", {
      class: "btn",
      type: "button",
      disabled: true,
      text: product.buy_label || "Coming soon"
    }));
    return article;
  }

  function render() {
    var selectedState = catalog.states.find(function (item) { return item.code === stateCode; });
    var selectedGoal = catalog.goals.find(function (item) { return item.id === goalId; });
    var showAll = document.getElementById("show-all").checked;
    var launchIds = catalog.launch_sets[catalog.active_launch_set] || [];
    var always = ["bundle-mission-certified"];

    if (selectedState && selectedState.status !== "live") {
      setNote(selectedState.name + " kits are coming soon. Federal kits below work in every state.");
    } else if (selectedGoal && selectedGoal.status !== "live") {
      setNote(selectedGoal.label + " kits are coming soon. They are on hold until a licensed California attorney reviews them.");
    } else {
      setNote("");
    }

    var list = catalog.products.filter(function (product) {
      return showAll || launchIds.indexOf(product.id) !== -1 || always.indexOf(product.id) !== -1;
    });
    if (selectedState && selectedState.status !== "live") {
      list = list.filter(function (product) { return product.jurisdiction === "US"; });
    }
    if (goalId) list = list.filter(function (product) { return product.goal === goalId; });
    if (!showAll) {
      list.sort(function (a, b) {
        return (b.featured - a.featured) || ((a.launch_order || 99) - (b.launch_order || 99));
      });
    }

    document.getElementById("listtitle").textContent = showAll ? "Full catalog" : "Launch kits";
    var count = document.getElementById("count");
    count.textContent = list.length + (list.length === 1 ? " kit shown" : " kits shown");

    var grid = document.getElementById("grid");
    grid.textContent = "";
    if (!list.length) {
      grid.appendChild(el("p", { class: "diy-count span-12", text: "No kits here yet. Check back soon." }));
      return;
    }
    list.forEach(function (product) { grid.appendChild(card(product)); });
  }

  function init() {
    var params = new URLSearchParams(location.search);
    var requested = params.get("launch");
    if (requested && catalog.launch_sets[requested]) catalog.active_launch_set = requested;

    var select = document.getElementById("state");
    catalog.states.forEach(function (item) {
      var option = el("option", {
        value: item.code,
        text: item.name + (item.status === "live" ? "" : " (coming soon)")
      });
      if (item.code === "CA") option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", function () {
      stateCode = select.value;
      render();
    });

    var goals = document.getElementById("goals");
    catalog.goals.forEach(function (item) {
      var button = el("button", {
        class: "diy-goal" + (item.status === "live" ? "" : " soon"),
        type: "button",
        "aria-pressed": "false",
        text: item.label
      });
      if (item.status !== "live") button.appendChild(el("span", { class: "tag", text: "Coming soon" }));
      button.addEventListener("click", function () {
        goalId = goalId === item.id ? null : item.id;
        Array.prototype.forEach.call(goals.children, function (child) {
          child.classList.remove("on");
          child.setAttribute("aria-pressed", "false");
        });
        if (goalId) {
          button.classList.add("on");
          button.setAttribute("aria-pressed", "true");
        }
        render();
      });
      goals.appendChild(button);
    });

    document.getElementById("show-all").addEventListener("change", render);

    var sdvosb = productById("fed-sdvosb");
    var sam = productById("fed-sam");
    if (sdvosb) document.getElementById("price-sdvosb").textContent = money(sdvosb.price, catalog.currency);
    if (sam) document.getElementById("price-sam").textContent = money(sam.price, catalog.currency);
    render();
  }

  var count = document.getElementById("count");
  fetch("catalog.json")
    .then(function (response) {
      if (!response.ok) throw new Error("catalog");
      return response.json();
    })
    .then(function (data) {
      catalog = data;
      init();
    })
    .catch(function () {
      if (count) count.textContent = "The kit catalog could not be loaded.";
    });
})();
