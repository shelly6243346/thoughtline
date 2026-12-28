(function (global) {
  var CLICHES = [
    { phrase: "delve", rewrite: "look at" },
    { phrase: "game-changer", rewrite: "useful shift" },
    { phrase: "game changer", rewrite: "useful shift" },
    { phrase: "in today's fast-paced world", rewrite: "right now" },
    { phrase: "in today's fast paced world", rewrite: "right now" },
    { phrase: "unlock", rewrite: "make possible" },
    { phrase: "leverage", rewrite: "use" },
    { phrase: "landscape", rewrite: "field" },
    { phrase: "it's important to note", rewrite: "" },
    { phrase: "at the end of the day", rewrite: "in practice" },
    { phrase: "circle back", rewrite: "return to" },
    { phrase: "synergy", rewrite: "fit" },
    { phrase: "disrupt", rewrite: "change" },
    { phrase: "move the needle", rewrite: "make a difference" },
    { phrase: "low-hanging fruit", rewrite: "easy win" },
  ];

  var GENERIC_COMMENTS = [
    "great post",
    "thanks for sharing",
    "so true",
    "love this",
    "well said",
    "couldn't agree more",
    "this is gold",
    "insightful",
  ];

  function splitPosts(text) {
    return String(text || "")
      .split(/\n\s*---\s*\n/)
      .map(function (p) {
        return p.trim();
      })
      .filter(Boolean);
  }

  function sentences(text) {
    return String(text || "")
      .replace(/\n+/g, " ")
      .split(/(?<=[.!?])\s+/)
      .map(function (s) {
        return s.trim();
      })
      .filter(Boolean);
  }

  function words(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9'\s-]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  }

  function emojiCount(text) {
    var match = String(text || "").match(/\p{Extended_Pictographic}/gu);
    return match ? match.length : 0;
  }

  function fingerprint(postsText) {
    var posts = splitPosts(postsText);
    var all = posts.join("\n");
    var sents = sentences(all);
    var wordList = words(all);
    var avgSentence = sents.length
      ? Math.round((wordList.length / sents.length) * 10) / 10
      : 0;
    var avgPost = posts.length ? Math.round(wordList.length / posts.length) : 0;
    var questions = sents.filter(function (s) {
      return /\?$/.test(s);
    }).length;
    var firstPerson = wordList.filter(function (w) {
      return w === "i" || w === "i'm" || w === "i've" || w === "my" || w === "me";
    }).length;
    var hooks = posts.map(function (p) {
      var first = (p.split("\n")[0] || "").trim();
      if (/\?$/.test(first)) return "question";
      if (/^\d/.test(first) || /\b(three|two|five)\b/i.test(first)) return "numbered";
      if (/^(i|we|my)\b/i.test(first)) return "first-person scene";
      return "plain statement";
    });
    var hookCounts = {};
    hooks.forEach(function (h) {
      hookCounts[h] = (hookCounts[h] || 0) + 1;
    });
    var topHook = Object.keys(hookCounts).sort(function (a, b) {
      return hookCounts[b] - hookCounts[a];
    })[0] || "plain statement";

    return {
      postCount: posts.length,
      avgSentenceLength: avgSentence,
      avgPostWords: avgPost,
      emojiCount: emojiCount(all),
      questionShare: sents.length ? Math.round((questions / sents.length) * 100) : 0,
      firstPersonShare: wordList.length ? Math.round((firstPerson / wordList.length) * 100) : 0,
      hookStyle: topHook,
      lineBreaks: (all.match(/\n/g) || []).length,
    };
  }

  function bannedList(profile) {
    return String(profile.bannedWords || "")
      .split(/[,|\n]/)
      .map(function (w) {
        return w.trim().toLowerCase();
      })
      .filter(Boolean);
  }

  function signatures(profile) {
    return String(profile.signaturePhrases || "")
      .split(/\n/)
      .map(function (w) {
        return w.trim();
      })
      .filter(Boolean);
  }

  function cleanBanned(text, profile) {
    var out = text;
    bannedList(profile).forEach(function (word) {
      var re = new RegExp("\\b" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "ig");
      out = out.replace(re, "");
    });
    return out.replace(/[ ]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  }

  function ideaBits(idea) {
    var body = String((idea && idea.body) || "").replace(/^voice note transcript:\s*/i, "").trim();
    var sents = sentences(body);
    return {
      title: (idea && idea.title) || "Untitled idea",
      body: body,
      first: sents[0] || body,
      second: sents[1] || "",
      rest: sents.slice(1).join(" "),
    };
  }

  function lengthTarget(profile) {
    var n = Number(profile.shortLong || 50);
    if (n < 34) return "short";
    if (n > 66) return "long";
    return "medium";
  }

  function toneBits(profile) {
    var casual = Number(profile.casualFormal || 50) < 50;
    var story = Number(profile.storyTactical || 50) < 50;
    return {
      opener: casual ? "Here is the honest version." : "A note from the work itself.",
      closer: casual ? "That is the part I keep coming back to." : "That is the standard I am keeping.",
      mode: story ? "story" : "tactical",
    };
  }

  function applyLength(paragraphs, profile) {
    var target = lengthTarget(profile);
    if (target === "short") return paragraphs.slice(0, 3);
    if (target === "long") return paragraphs;
    return paragraphs.slice(0, 4);
  }

  function maybeSignature(profile, index) {
    var list = signatures(profile);
    if (!list.length) return "";
    return list[index % list.length];
  }

  function generatePosts(idea, format, profile) {
    var bits = ideaBits(idea);
    var tone = toneBits(profile);
    var fp = fingerprint(profile.postsText || "");
    var hooks = [
      { type: "scene", text: bits.first },
      { type: "opinion", text: "I used to get this wrong: " + bits.title.toLowerCase() + "." },
      { type: "question", text: "What if the useful post is hiding in the messy note?" },
    ];
    if (fp.hookStyle === "question") {
      hooks[0] = { type: "question", text: "Why did this take me so long to say plainly?" };
    }

    return hooks.map(function (hook, index) {
      var paras = [hook.text];
      if (format === "story" || tone.mode === "story") {
        paras.push(bits.body);
        paras.push("The lesson was not a slogan. It was the moment I noticed what actually happened.");
      } else if (format === "lesson list") {
        paras.push("Three things I am keeping from this:");
        paras.push("1. " + bits.first);
        paras.push("2. " + (bits.second || "Say the specific moment, not the category."));
        paras.push("3. Edit until it sounds like a person.");
      } else if (format === "contrarian take") {
        paras.push("The usual advice would skip the awkward detail. I think that detail is the post.");
        paras.push(bits.body);
      } else if (format === "how-to") {
        paras.push("Here is the sequence I use:");
        paras.push("Capture the raw note. Pull the one sentence a client would understand. Cut every borrowed phrase.");
        paras.push(bits.body);
      } else if (format === "behind-the-scenes") {
        paras.push("This started as a rough note, not a campaign.");
        paras.push(bits.body);
        paras.push(tone.opener);
      } else {
        paras.push("Carousel outline");
        paras.push("Slide 1: " + hook.text);
        paras.push("Slide 2: " + bits.first);
        paras.push("Slide 3: What I would do differently");
        paras.push("Slide 4: " + (bits.second || bits.rest || "The practical takeaway"));
        paras.push("Slide 5: A question for the reader");
      }
      var sig = maybeSignature(profile, index);
      if (sig) paras.push(sig);
      paras.push(tone.closer);
      var text = cleanBanned(applyLength(paras, profile).join("\n\n"), profile);
      return {
        hookType: hook.type,
        format: format,
        text: text,
      };
    });
  }

  function findCliches(text) {
    var lower = String(text || "").toLowerCase();
    return CLICHES.filter(function (item) {
      return lower.indexOf(item.phrase) !== -1;
    });
  }

  function rewriteCliches(text) {
    var out = String(text || "");
    CLICHES.forEach(function (item) {
      var re = new RegExp(item.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig");
      out = out.replace(re, item.rewrite);
    });
    return out.replace(/[ ]{2,}/g, " ").replace(/\s+\./g, ".").trim();
  }

  function readability(text) {
    var sents = sentences(text);
    var wordList = words(text);
    if (!sents.length || !wordList.length) return { label: "Add text", score: 0 };
    var avg = wordList.length / sents.length;
    var label = avg < 14 ? "Easy to skim" : avg < 22 ? "Conversational" : "Dense";
    return { label: label, score: Math.round(avg * 10) / 10 };
  }

  function previewTruncate(text, limit) {
    var value = String(text || "");
    if (value.length <= limit) return { shown: value, truncated: false };
    return { shown: value.slice(0, limit).trim(), truncated: true };
  }

  function generateComments(postText, profile) {
    var bits = sentences(postText);
    var topic = bits[0] || "this post";
    var tone = toneBits(profile);
    var options = [
      {
        kind: "add-insight",
        text:
          "One detail I would add: the useful part is usually the constraint, not the slogan. " +
          topic +
          " " +
          tone.closer,
      },
      {
        kind: "question",
        text:
          "Curious how you decided what to leave out. When I write about " +
          topic.replace(/[.?!]$/, "") +
          ", the edit is where the voice shows up.",
      },
      {
        kind: "short story",
        text:
          "This reminded me of a client conversation. We had the right idea and still buried it in careful language. Saying it plainly worked better. " +
          (signatures(profile)[0] || ""),
      },
    ];
    return options.map(function (opt) {
      return {
        kind: opt.kind,
        text: cleanBanned(opt.text, profile),
        generic: isGenericComment(opt.text),
      };
    });
  }

  function isGenericComment(text) {
    var lower = String(text || "").toLowerCase().trim();
    if (lower.length < 40) return true;
    return GENERIC_COMMENTS.some(function (g) {
      return lower === g || lower.indexOf(g) === 0;
    });
  }

  global.TLEngine = {
    CLICHES: CLICHES,
    splitPosts: splitPosts,
    fingerprint: fingerprint,
    generatePosts: generatePosts,
    findCliches: findCliches,
    rewriteCliches: rewriteCliches,
    readability: readability,
    previewTruncate: previewTruncate,
    generateComments: generateComments,
    isGenericComment: isGenericComment,
  };
})(window);
