(function () {
  var VIEWS = [
    { id: "voice", label: "Voice Profile" },
    { id: "inbox", label: "Idea Inbox" },
    { id: "studio", label: "Post Studio" },
    { id: "comments", label: "Comment Copilot" },
    { id: "calendar", label: "Calendar" },
    { id: "results", label: "Results log" },
    { id: "settings", label: "Settings" },
  ];
  var PILLARS = ["Delivery lessons", "Sales stories", "Audience habits", "Opinion", "Behind the work"];
  var FORMATS = ["story", "lesson list", "contrarian take", "how-to", "behind-the-scenes", "carousel outline"];
  var STATUSES = ["inbox", "ready", "drafting", "parked"];

  var state = TLStore.load();
  var current = "voice";
  var studio = { ideaId: "", format: "story", variants: [], activeText: "", draftId: "" };

  function $(id) {
    return document.getElementById(id);
  }

  function toast(message) {
    var el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    setTimeout(function () {
      el.classList.remove("show");
    }, 1800);
  }

  function persist() {
    TLStore.save(state);
    renderBanner();
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderNav() {
    var side = $("side-nav");
    var mobile = $("mobile-nav");
    side.innerHTML = "";
    mobile.innerHTML = "";
    VIEWS.forEach(function (view) {
      [side, mobile].forEach(function (root) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = view.label;
        btn.setAttribute("data-view", view.id);
        if (view.id === current) btn.setAttribute("aria-current", "page");
        btn.addEventListener("click", function () {
          show(view.id);
        });
        root.appendChild(btn);
      });
    });
  }

  function renderBanner() {
    $("sample-banner").innerHTML = state.sample
      ? '<span class="badge badge-sample">Sample data</span> Replace it with your own posts, ideas, and results when you are ready.'
      : "Your studio data is stored in this browser.";
  }

  function show(id) {
    current = id;
    VIEWS.forEach(function (view) {
      $("panel-" + view.id).classList.toggle("active", view.id === id);
    });
    $("view-title").textContent = VIEWS.filter(function (v) {
      return v.id === id;
    })[0].label;
    renderNav();
    render();
  }

  function render() {
    if (current === "voice") renderVoice();
    if (current === "inbox") renderInbox();
    if (current === "studio") renderStudio();
    if (current === "comments") renderComments();
    if (current === "calendar") renderCalendar();
    if (current === "results") renderResults();
    if (current === "settings") renderSettings();
  }

  function renderVoice() {
    var p = state.profile;
    var fp = TLEngine.fingerprint(p.postsText);
    $("panel-voice").innerHTML =
      '<div class="two">' +
      '<form class="card stack" id="voice-form">' +
      "<h2>Onboarding</h2>" +
      "<p class='note'>Paste 3–5 past posts, separated by a line with --- . Tone sliders shape later drafts.</p>" +
      "<div><label for='profile-name'>Name on the preview</label><input id='profile-name' value='" +
      escapeHtml(p.name) +
      "'></div>" +
      "<div><label for='profile-role'>Role line</label><input id='profile-role' value='" +
      escapeHtml(p.role) +
      "'></div>" +
      "<div><label for='posts-text'>Past posts</label><textarea id='posts-text'>" +
      escapeHtml(p.postsText) +
      "</textarea></div>" +
      slider("casualFormal", "Casual", "Formal", p.casualFormal) +
      slider("storyTactical", "Story", "Tactical", p.storyTactical) +
      slider("shortLong", "Short", "Long", p.shortLong) +
      "<div><label for='banned'>Banned words</label><input id='banned' value='" +
      escapeHtml(p.bannedWords) +
      "'></div>" +
      "<div><label for='signatures'>Signature phrases, one per line</label><textarea id='signatures'>" +
      escapeHtml(p.signaturePhrases) +
      "</textarea></div>" +
      "<button class='btn btn-primary' type='submit'>Save voice profile</button>" +
      "</form>" +
      "<div class='card'>" +
      "<h2>Voice fingerprint</h2>" +
      "<p class='note'>Computed from the pasted posts, not from a live model.</p>" +
      "<div class='fingerprint' id='fingerprint'>" +
      metric("Posts found", fp.postCount) +
      metric("Avg sentence length", fp.avgSentenceLength + " words") +
      metric("Avg post length", fp.avgPostWords + " words") +
      metric("Emoji count", fp.emojiCount) +
      metric("Questions", fp.questionShare + "% of sentences") +
      metric("First person", fp.firstPersonShare + "% of words") +
      metric("Hook style", fp.hookStyle) +
      metric("Line breaks", fp.lineBreaks) +
      "</div></div></div>";

    $("voice-form").addEventListener("submit", function (event) {
      event.preventDefault();
      state.profile = {
        name: $("profile-name").value.trim() || "You",
        role: $("profile-role").value.trim() || "Publisher",
        postsText: $("posts-text").value,
        casualFormal: Number($("casualFormal").value),
        storyTactical: Number($("storyTactical").value),
        shortLong: Number($("shortLong").value),
        bannedWords: $("banned").value,
        signaturePhrases: $("signatures").value,
      };
      persist();
      toast("Voice profile saved");
      renderVoice();
    });
  }

  function slider(id, left, right, value) {
    return (
      "<div class='slider-row'><span>" +
      left +
      "</span><input id='" +
      id +
      "' type='range' min='0' max='100' value='" +
      value +
      "'><span>" +
      right +
      "</span></div>"
    );
  }

  function metric(label, value) {
    return "<div class='metric'><span class='note'>" + label + "</span><strong>" + escapeHtml(String(value)) + "</strong></div>";
  }

  function renderInbox() {
    $("panel-inbox").innerHTML =
      "<div class='two'><form class='card stack' id='idea-form'>" +
      "<h2>Capture an idea</h2>" +
      "<div><label for='idea-title'>Title</label><input id='idea-title' required></div>" +
      "<div><label for='idea-source'>Source</label><select id='idea-source'><option value='typed'>Typed note</option><option value='voice'>Voice note transcript</option></select></div>" +
      "<div><label for='idea-body'>Note or transcript</label><textarea id='idea-body' required></textarea></div>" +
      "<div><label for='idea-pillar'>Content pillar</label><select id='idea-pillar'>" +
      PILLARS.map(function (p) {
        return "<option>" + p + "</option>";
      }).join("") +
      "</select></div>" +
      "<button class='btn btn-primary' type='submit'>Add to inbox</button>" +
      "</form><div class='card'><h2>Inbox</h2><div class='idea-list' id='idea-list'></div></div></div>";

    var list = $("idea-list");
    if (!state.ideas.length) list.innerHTML = "<p class='note'>No ideas yet.</p>";
    state.ideas.forEach(function (idea) {
      var el = document.createElement("article");
      el.className = "idea";
      el.innerHTML =
        "<div class='row'><strong>" +
        escapeHtml(idea.title) +
        "</strong>" +
        (idea.sample ? "<span class='badge badge-sample'>Sample data</span>" : "") +
        "<span class='badge'>" +
        escapeHtml(idea.pillar) +
        "</span><span class='badge'>" +
        escapeHtml(idea.source) +
        "</span></div><p>" +
        escapeHtml(idea.body) +
        "</p><div class='row'><label class='sr-only' for='status-" +
        idea.id +
        "'>Status</label><select id='status-" +
        idea.id +
        "'>" +
        STATUSES.map(function (s) {
          return "<option" + (s === idea.status ? " selected" : "") + ">" + s + "</option>";
        }).join("") +
        "</select><button class='btn btn-ghost btn-small' type='button' data-draft='" +
        idea.id +
        "'>Open in studio</button></div>";
      list.appendChild(el);
      el.querySelector("select").addEventListener("change", function (event) {
        idea.status = event.target.value;
        persist();
      });
      el.querySelector("[data-draft]").addEventListener("click", function () {
        studio.ideaId = idea.id;
        show("studio");
      });
    });

    $("idea-form").addEventListener("submit", function (event) {
      event.preventDefault();
      state.ideas.unshift({
        id: TLStore.uid("idea"),
        title: $("idea-title").value.trim(),
        body: $("idea-body").value.trim(),
        source: $("idea-source").value,
        pillar: $("idea-pillar").value,
        status: "inbox",
        sample: false,
      });
      persist();
      renderInbox();
      toast("Idea saved");
    });
  }

  function renderStudio() {
    var ideaOptions = state.ideas
      .map(function (idea) {
        return (
          "<option value='" +
          idea.id +
          "'" +
          (idea.id === studio.ideaId ? " selected" : "") +
          ">" +
          escapeHtml(idea.title) +
          "</option>"
        );
      })
      .join("");
    $("panel-studio").innerHTML =
      "<p class='note'>Demo mode: drafts generated locally in your browser.</p>" +
      "<div class='card stack'><div class='two'>" +
      "<div><label for='studio-idea'>Idea</label><select id='studio-idea'><option value=''>Choose an idea</option>" +
      ideaOptions +
      "</select></div>" +
      "<div><label for='studio-format'>Format</label><select id='studio-format'>" +
      FORMATS.map(function (f) {
        return "<option" + (f === studio.format ? " selected" : "") + ">" + f + "</option>";
      }).join("") +
      "</select></div></div>" +
      "<button class='btn btn-primary' type='button' id='generate-drafts'>Generate 3 draft variants</button>" +
      "<div class='three' id='variant-list'></div></div>" +
      "<div class='two' style='margin-top:16px'>" +
      "<div class='card stack'><h2>Editor</h2>" +
      "<label for='editor'>Draft text</label><textarea id='editor'>" +
      escapeHtml(studio.activeText) +
      "</textarea>" +
      "<div class='row'><span class='note' id='char-count'></span><span class='note' id='readability'></span></div>" +
      "<div id='cliche-box'></div>" +
      "<div class='row'><button class='btn btn-ghost' type='button' id='copy-draft'>Copy to clipboard</button>" +
      "<button class='btn btn-primary' type='button' id='approve-draft'>Mark approved</button></div></div>" +
      "<div class='card'><h2>LinkedIn-style preview</h2><div class='preview' id='preview'></div></div></div>" +
      "<div class='card' style='margin-top:16px'><h2>Approved drafts</h2><div class='draft-list' id='approved-list'></div></div>";

    $("studio-idea").addEventListener("change", function (event) {
      studio.ideaId = event.target.value;
    });
    $("studio-format").addEventListener("change", function (event) {
      studio.format = event.target.value;
    });
    $("generate-drafts").addEventListener("click", generateDrafts);
    $("editor").addEventListener("input", function () {
      studio.activeText = $("editor").value;
      updateEditorMeta();
    });
    $("copy-draft").addEventListener("click", copyDraft);
    $("approve-draft").addEventListener("click", approveDraft);
    renderVariants();
    updateEditorMeta();
    renderApproved();
  }

  function generateDrafts() {
    var idea = state.ideas.filter(function (item) {
      return item.id === ($("studio-idea").value || studio.ideaId);
    })[0];
    if (!idea) {
      toast("Choose an idea first");
      return;
    }
    studio.ideaId = idea.id;
    studio.format = $("studio-format").value;
    studio.variants = TLEngine.generatePosts(idea, studio.format, state.profile);
    studio.activeText = studio.variants[0].text;
    studio.draftId = "";
    renderStudio();
    toast("Drafts generated locally");
  }

  function renderVariants() {
    var root = $("variant-list");
    if (!root) return;
    root.innerHTML = studio.variants
      .map(function (variant, index) {
        return (
          "<button class='draft' type='button' data-variant='" +
          index +
          "'><strong>Hook: " +
          escapeHtml(variant.hookType) +
          "</strong><p>" +
          escapeHtml(variant.text.slice(0, 140)) +
          "…</p></button>"
        );
      })
      .join("");
    Array.prototype.forEach.call(root.querySelectorAll("[data-variant]"), function (btn) {
      btn.addEventListener("click", function () {
        studio.activeText = studio.variants[Number(btn.getAttribute("data-variant"))].text;
        $("editor").value = studio.activeText;
        updateEditorMeta();
      });
    });
  }

  function updateEditorMeta() {
    var text = ($("editor") && $("editor").value) || studio.activeText || "";
    studio.activeText = text;
    if ($("char-count")) $("char-count").textContent = text.length + " characters";
    if ($("readability")) {
      var read = TLEngine.readability(text);
      $("readability").textContent = "Readability: " + read.label + " · " + read.score + " words/sentence";
    }
    var preview = TLEngine.previewTruncate(text, 210);
    if ($("preview")) {
      $("preview").innerHTML =
        "<div class='preview-name'>" +
        escapeHtml(state.profile.name) +
        "</div><div class='note'>" +
        escapeHtml(state.profile.role) +
        "</div><div class='preview-body'>" +
        escapeHtml(preview.shown) +
        (preview.truncated ? " <span class='see-more'>...see more</span>" : "") +
        "</div>";
    }
    var flags = TLEngine.findCliches(text);
    if ($("cliche-box")) {
      $("cliche-box").innerHTML = flags.length
        ? flags
            .map(function (flag) {
              return (
                "<div class='flag'>AI-sounding phrase: <strong>" +
                escapeHtml(flag.phrase) +
                "</strong> → try “" +
                escapeHtml(flag.rewrite || "cut this") +
                "”</div>"
              );
            })
            .join("") +
          "<button class='btn btn-small btn-ghost' type='button' id='rewrite-cliches'>Rewrite flagged phrases</button>"
        : "<p class='note'>No flagged clichés in this draft.</p>";
      var rewrite = $("rewrite-cliches");
      if (rewrite) {
        rewrite.addEventListener("click", function () {
          studio.activeText = TLEngine.rewriteCliches($("editor").value);
          $("editor").value = studio.activeText;
          updateEditorMeta();
        });
      }
    }
  }

  function copyDraft() {
    var text = $("editor").value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast("Copied");
      });
    } else {
      $("editor").select();
      document.execCommand("copy");
      toast("Copied");
    }
  }

  function approveDraft() {
    var text = $("editor").value.trim();
    if (!text) {
      toast("Write or generate a draft first");
      return;
    }
    var idea = state.ideas.filter(function (item) {
      return item.id === studio.ideaId;
    })[0];
    var draft = {
      id: TLStore.uid("draft"),
      ideaId: studio.ideaId,
      format: studio.format,
      hookType: (studio.variants[0] && studio.variants[0].hookType) || "edited",
      text: text,
      approved: true,
      sample: false,
      title: idea ? idea.title : "Untitled draft",
      pillar: idea ? idea.pillar : "Opinion",
    };
    state.drafts.unshift(draft);
    persist();
    renderApproved();
    toast("Draft approved");
  }

  function renderApproved() {
    var root = $("approved-list");
    if (!root) return;
    var approved = state.drafts.filter(function (d) {
      return d.approved;
    });
    root.innerHTML = approved.length
      ? approved
          .map(function (d) {
            return (
              "<article class='draft'><div class='row'><strong>" +
              escapeHtml(d.title || "Approved draft") +
              "</strong>" +
              (d.sample ? "<span class='badge badge-sample'>Sample data</span>" : "") +
              "<span class='badge badge-ok'>Approved</span></div><p>" +
              escapeHtml(d.text.slice(0, 180)) +
              "</p></article>"
            );
          })
          .join("")
      : "<p class='note'>No approved drafts yet.</p>";
  }

  function renderComments() {
    $("panel-comments").innerHTML =
      "<p class='note'>Demo mode: drafts generated locally in your browser.</p>" +
      "<div class='two'><form class='card stack' id='comment-form'>" +
      "<h2>Paste a post from your niche</h2>" +
      "<label for='source-post'>Their post</label><textarea id='source-post' required placeholder='Paste the post you want to comment on'></textarea>" +
      "<button class='btn btn-primary' type='submit'>Suggest 3 comments</button>" +
      "</form><div class='card'><h2>Comment options</h2><div id='comment-options' class='stack'></div></div></div>";
    $("comment-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var post = $("source-post").value.trim();
      var options = TLEngine.generateComments(post, state.profile);
      state.comments = options;
      persist();
      drawComments(options);
    });
    if (state.comments && state.comments.length) drawComments(state.comments);
  }

  function drawComments(options) {
    $("comment-options").innerHTML = options
      .map(function (opt, index) {
        var generic = TLEngine.isGenericComment(opt.text);
        return (
          "<article class='draft'><div class='row'><strong>" +
          escapeHtml(opt.kind) +
          "</strong>" +
          (generic ? "<span class='badge'>Generic — add a specific detail</span>" : "<span class='badge badge-ok'>Specific enough</span>") +
          "</div><p>" +
          escapeHtml(opt.text) +
          "</p><button class='btn btn-ghost btn-small' type='button' data-copy-comment='" +
          index +
          "'>Copy comment</button></article>"
        );
      })
      .join("");
    Array.prototype.forEach.call(document.querySelectorAll("[data-copy-comment]"), function (btn) {
      btn.addEventListener("click", function () {
        var text = options[Number(btn.getAttribute("data-copy-comment"))].text;
        if (navigator.clipboard) navigator.clipboard.writeText(text);
        toast("Comment copied");
      });
    });
  }

  function weekDates() {
    var today = TLStore.todayISO();
    var d = new Date(today + "T12:00:00");
    var day = d.getDay();
    var mondayOffset = day === 0 ? -6 : 1 - day;
    var monday = TLStore.addDays(today, mondayOffset);
    return [0, 1, 2, 3, 4, 5, 6].map(function (i) {
      return TLStore.addDays(monday, i);
    });
  }

  function monthDates() {
    var today = new Date();
    var year = today.getFullYear();
    var month = today.getMonth();
    var first = new Date(year, month, 1);
    var dates = [];
    var cursor = new Date(first);
    while (cursor.getMonth() === month) {
      dates.push(cursor.toISOString().slice(0, 10));
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }

  function renderCalendar() {
    var cadence = state.calendar.cadence || "weekly";
    var dates = cadence === "monthly" ? monthDates() : weekDates();
    var approved = state.drafts.filter(function (d) {
      return d.approved;
    });
    $("panel-calendar").innerHTML =
      "<div class='row' style='margin-bottom:12px'>" +
      "<button class='btn btn-small " +
      (cadence === "weekly" ? "btn-primary" : "btn-ghost") +
      "' type='button' id='cadence-week'>Weekly</button>" +
      "<button class='btn btn-small " +
      (cadence === "monthly" ? "btn-primary" : "btn-ghost") +
      "' type='button' id='cadence-month'>Monthly</button>" +
      "<span class='note' id='streak-view'></span></div>" +
      "<div class='two'><div class='card'><h2>Approved posts</h2><div id='cal-drafts' class='draft-list'></div></div>" +
      "<div class='card'><h2>Pillar balance</h2><div id='pillar-balance'></div></div></div>" +
      "<div class='card' style='margin-top:16px'><h2>Publishing slots</h2><div class='calendar-grid' id='calendar-grid'></div></div>";

    $("cadence-week").addEventListener("click", function () {
      state.calendar.cadence = "weekly";
      persist();
      renderCalendar();
    });
    $("cadence-month").addEventListener("click", function () {
      state.calendar.cadence = "monthly";
      persist();
      renderCalendar();
    });

    $("cal-drafts").innerHTML = approved
      .map(function (d) {
        return (
          "<article class='draft slot-post' draggable='true' data-draft-id='" +
          d.id +
          "'><strong>" +
          escapeHtml(d.title || "Approved draft") +
          "</strong><div class='note'>" +
          escapeHtml(d.pillar || "") +
          "</div></article>"
        );
      })
      .join("") || "<p class='note'>Approve a draft in Post Studio first.</p>";

    Array.prototype.forEach.call(document.querySelectorAll("[data-draft-id]"), function (el) {
      el.addEventListener("dragstart", function (event) {
        event.dataTransfer.setData("text/plain", el.getAttribute("data-draft-id"));
      });
    });

    var today = TLStore.todayISO();
    $("calendar-grid").innerHTML = dates
      .map(function (date) {
        var slot = state.calendar.slots[date];
        var draft = slot && state.drafts.filter(function (d) { return d.id === slot; })[0];
        return (
          "<div class='day" +
          (date === today ? " today" : "") +
          "' data-date='" +
          date +
          "'><strong>" +
          date.slice(5) +
          "</strong>" +
          (draft
            ? "<div class='slot-post'>" + escapeHtml(draft.title || "Post") + "</div>"
            : "<label class='sr-only' for='assign-" +
              date +
              "'>Assign post</label><select id='assign-" +
              date +
              "' data-assign='" +
              date +
              "'><option value=''>Assign</option>" +
              approved
                .map(function (d) {
                  return "<option value='" + d.id + "'>" + escapeHtml(d.title || "Draft") + "</option>";
                })
                .join("") +
              "</select>") +
          "</div>"
        );
      })
      .join("");

    Array.prototype.forEach.call(document.querySelectorAll(".day"), function (day) {
      day.addEventListener("dragover", function (event) {
        event.preventDefault();
      });
      day.addEventListener("drop", function (event) {
        event.preventDefault();
        var id = event.dataTransfer.getData("text/plain");
        state.calendar.slots[day.getAttribute("data-date")] = id;
        persist();
        renderCalendar();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-assign]"), function (sel) {
      sel.addEventListener("change", function () {
        if (!sel.value) return;
        state.calendar.slots[sel.getAttribute("data-assign")] = sel.value;
        persist();
        renderCalendar();
      });
    });

    var filled = Object.keys(state.calendar.slots).length;
    $("streak-view").textContent = "Consistency: " + filled + " planned slot" + (filled === 1 ? "" : "s") + " on the calendar.";
    var counts = {};
    PILLARS.forEach(function (p) {
      counts[p] = 0;
    });
    Object.keys(state.calendar.slots).forEach(function (date) {
      var draft = state.drafts.filter(function (d) {
        return d.id === state.calendar.slots[date];
      })[0];
      if (draft && draft.pillar) counts[draft.pillar] = (counts[draft.pillar] || 0) + 1;
    });
    $("pillar-balance").innerHTML = Object.keys(counts)
      .map(function (p) {
        return "<div class='metric'><span class='note'>" + escapeHtml(p) + "</span><strong>" + counts[p] + "</strong></div>";
      })
      .join("");
  }

  function renderResults() {
    $("panel-results").innerHTML =
      "<div class='two'><form class='card stack' id='result-form'>" +
      "<h2>Log a published post</h2>" +
      "<p class='note'>You type the numbers from LinkedIn after you publish. Thoughtline does not fetch them.</p>" +
      "<div><label for='res-title'>Post title</label><input id='res-title' required></div>" +
      "<div><label for='res-date'>Date</label><input id='res-date' type='date' required></div>" +
      "<div><label for='res-format'>Format</label><select id='res-format'>" +
      FORMATS.map(function (f) { return "<option>" + f + "</option>"; }).join("") +
      "</select></div>" +
      "<div><label for='res-pillar'>Pillar</label><select id='res-pillar'>" +
      PILLARS.map(function (p) { return "<option>" + p + "</option>"; }).join("") +
      "</select></div>" +
      "<div><label for='res-hook'>Hook type</label><select id='res-hook'><option>scene</option><option>opinion</option><option>question</option><option>edited</option></select></div>" +
      "<div><label for='res-imp'>Impressions</label><input id='res-imp' type='number' min='0' required></div>" +
      "<div><label for='res-react'>Reactions</label><input id='res-react' type='number' min='0' required></div>" +
      "<div><label for='res-com'>Comments</label><input id='res-com' type='number' min='0' required></div>" +
      "<button class='btn btn-primary' type='submit'>Save result</button>" +
      "</form><div class='card'><h2>Impressions</h2><svg class='chart' id='results-chart' viewBox='0 0 320 180' role='img' aria-label='Impressions chart'></svg><div id='insights'></div></div></div>" +
      "<div class='card' style='margin-top:16px'><h2>Logged posts</h2><div class='result-list' id='result-list'></div></div>";

    $("res-date").value = TLStore.todayISO();
    $("result-form").addEventListener("submit", function (event) {
      event.preventDefault();
      state.results.push({
        id: TLStore.uid("result"),
        title: $("res-title").value.trim(),
        date: $("res-date").value,
        format: $("res-format").value,
        pillar: $("res-pillar").value,
        hookType: $("res-hook").value,
        impressions: Number($("res-imp").value),
        reactions: Number($("res-react").value),
        comments: Number($("res-com").value),
        sample: false,
      });
      persist();
      renderResults();
    });

    $("result-list").innerHTML = state.results
      .map(function (r) {
        return (
          "<article class='result-item'><div class='row'><strong>" +
          escapeHtml(r.title) +
          "</strong>" +
          (r.sample ? "<span class='badge badge-sample'>Sample data</span>" : "") +
          "</div><p class='note'>" +
          escapeHtml(r.date) +
          " · " +
          escapeHtml(r.format) +
          " · " +
          escapeHtml(r.pillar) +
          "</p><p>Impressions " +
          r.impressions +
          " · Reactions " +
          r.reactions +
          " · Comments " +
          r.comments +
          "</p></article>"
        );
      })
      .join("");

    drawChart();
    drawInsights();
  }

  function drawChart() {
    var svg = $("results-chart");
    var rows = state.results.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : 1;
    });
    var max = Math.max.apply(
      null,
      rows.map(function (r) { return r.impressions; }).concat([1])
    );
    var bars = rows
      .map(function (r, i) {
        var h = Math.round((r.impressions / max) * 120);
        var x = 20 + i * 40;
        return "<rect x='" + x + "' y='" + (150 - h) + "' width='24' height='" + h + "' fill='#c45c26'></rect>";
      })
      .join("");
    svg.innerHTML = "<line x1='10' y1='150' x2='310' y2='150' stroke='#e2d8c8'></line>" + bars;
  }

  function groupAvg(key) {
    var groups = {};
    state.results.forEach(function (r) {
      var k = r[key] || "unknown";
      if (!groups[k]) groups[k] = { total: 0, n: 0 };
      groups[k].total += Number(r.impressions) + Number(r.reactions) + Number(r.comments);
      groups[k].n += 1;
    });
    return Object.keys(groups)
      .map(function (k) {
        return { key: k, avg: Math.round(groups[k].total / groups[k].n) };
      })
      .sort(function (a, b) {
        return b.avg - a.avg;
      });
  }

  function drawInsights() {
    if (!state.results.length) {
      $("insights").innerHTML = "<p class='note'>Log a post to see what is working.</p>";
      return;
    }
    var format = groupAvg("format")[0];
    var pillar = groupAvg("pillar")[0];
    var hook = groupAvg("hookType")[0];
    $("insights").innerHTML =
      "<h3>What's working</h3><p>From your log, the strongest average engagement so far is format <strong>" +
      escapeHtml(format.key) +
      "</strong>, pillar <strong>" +
      escapeHtml(pillar.key) +
      "</strong>, and hook <strong>" +
      escapeHtml(hook.key) +
      "</strong>.</p>";
  }

  function renderSettings() {
    $("panel-settings").innerHTML =
      "<div class='card stack'>" +
      "<h2>Data</h2>" +
      "<p>Export a JSON backup, import one you saved earlier, or restore the labeled sample studio.</p>" +
      "<div class='row'><button class='btn btn-primary' type='button' id='export-json'>Export JSON</button>" +
      "<label class='btn btn-ghost' for='import-json'>Import JSON</label>" +
      "<input class='sr-only' id='import-json' type='file' accept='application/json'>" +
      "<button class='btn btn-ghost' type='button' id='reset-settings'>Reset sample data</button></div>" +
      "<p class='note'>Demo mode: drafts generated locally in your browser. No API keys. No LinkedIn connection.</p>" +
      "</div>";
    $("export-json").addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "thoughtline-backup.json";
      a.click();
    });
    $("import-json").addEventListener("change", function (event) {
      var file = event.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          state = JSON.parse(reader.result);
          persist();
          render();
          toast("Imported");
        } catch (err) {
          toast("Could not import that file");
        }
      };
      reader.readAsText(file);
    });
    $("reset-settings").addEventListener("click", resetAll);
  }

  function resetAll() {
    state = TLStore.resetSample();
    studio = { ideaId: "", format: "story", variants: [], activeText: "", draftId: "" };
    renderBanner();
    render();
    toast("Sample data restored");
  }

  $("reset-sample").addEventListener("click", resetAll);
  renderBanner();
  renderNav();
  show("voice");
})();
