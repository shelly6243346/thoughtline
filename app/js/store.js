(function (global) {
  var KEY = "thoughtline.studio.v1";

  var SAMPLE_POSTS = [
    "I used to wait until a post felt finished.\n\nThat is how good ideas died in my notes app.\n\nNow I capture the sentence I would actually say to a client, then shape it. If I would not say it out loud, it does not go out.",
    "A client asked me why their launch felt quiet.\n\nThe product was fine. The founder had gone silent for a month.\n\nPeople buy from a person they can follow, not from a logo that appears twice a year.",
    "Hot take: most 'thought leadership' is a recap of someone else's thread.\n\nWrite the lesson you learned the hard way. Name the mistake. Skip the slogan.",
    "My rule for comments: add one useful detail the original post did not cover.\n\nIf I cannot do that, I do not comment. Applause is not a contribution.",
  ].join("\n\n---\n\n");

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 9);
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function addDays(iso, days) {
    var d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function sampleState() {
    var start = todayISO();
    return {
      sample: true,
      profile: {
        name: "Alex Rivera",
        role: "Independent consultant",
        postsText: SAMPLE_POSTS,
        casualFormal: 38,
        storyTactical: 46,
        shortLong: 42,
        bannedWords: "synergy, delve, circle back, disrupt",
        signaturePhrases: "say it plainly\nif I would not say it out loud",
      },
      ideas: [
        {
          id: "idea-sample-1",
          title: "The quiet launch",
          body: "Voice note transcript: we shipped the new onboarding on Tuesday and I almost posted a feature list. Then I remembered the real story. A customer finished setup without calling us. That is the post.",
          source: "voice",
          pillar: "Delivery lessons",
          status: "ready",
          sample: true,
        },
        {
          id: "idea-sample-2",
          title: "Stop hiding the mistake",
          body: "I delayed a follow-up after a strong demo because I wanted the proposal to be perfect. The buyer went with someone who replied the same day.",
          source: "typed",
          pillar: "Sales stories",
          status: "inbox",
          sample: true,
        },
        {
          id: "idea-sample-3",
          title: "Comments beat cold posts",
          body: "When I only publish and never comment, the week feels busy and the conversations stay thin. A useful comment on a peer's post starts more talks than another announcement.",
          source: "typed",
          pillar: "Audience habits",
          status: "drafting",
          sample: true,
        },
      ],
      drafts: [
        {
          id: "draft-sample-1",
          ideaId: "idea-sample-1",
          format: "story",
          hookType: "scene",
          text: "A customer finished setup without calling us.\n\nThat was the whole launch story.\n\nI almost posted a feature list. Then I remembered what actually happened on Tuesday: the new onboarding did its job in silence.\n\nIf I would not say it out loud, it does not go out.",
          approved: true,
          sample: true,
        },
      ],
      calendar: {
        cadence: "weekly",
        slots: {},
      },
      results: [
        {
          id: "result-sample-1",
          title: "The quiet launch",
          date: addDays(start, -6),
          format: "story",
          pillar: "Delivery lessons",
          hookType: "scene",
          impressions: 840,
          reactions: 31,
          comments: 9,
          sample: true,
        },
        {
          id: "result-sample-2",
          title: "Write the hard lesson",
          date: addDays(start, -3),
          format: "contrarian",
          pillar: "Audience habits",
          hookType: "opinion",
          impressions: 1120,
          reactions: 44,
          comments: 14,
          sample: true,
        },
      ],
      comments: [],
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) {
        var fresh = sampleState();
        save(fresh);
        return fresh;
      }
      return JSON.parse(raw);
    } catch (err) {
      var fallback = sampleState();
      save(fallback);
      return fallback;
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function resetSample() {
    var state = sampleState();
    save(state);
    return state;
  }

  global.TLStore = {
    KEY: KEY,
    uid: uid,
    todayISO: todayISO,
    addDays: addDays,
    load: load,
    save: save,
    resetSample: resetSample,
    sampleState: sampleState,
  };
})(window);
