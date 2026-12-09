/*!
 * Madar (مدار) - AI engine
 * assets/ai.js - browser runtime, zero dependencies, no build step, no modules.
 *
 * Role: transport + response-engine layer for the AI provider.
 *   - persist the provider configuration (a direct OpenAI-compatible endpoint
 *     or the project relay documented in API_DOCUMENTATION.md:
 *     POST /v1/coach/messages)
 *   - run chat / vision / strict-JSON requests under a hard timeout
 *   - normalise every provider answer into the exact shapes the app UI consumes
 *
 * Public contract (hard):
 *   getConfig, setConfig, status, isConfigured, testConnection, chat,
 *   analyzeMeal, generateWeekPlan, generateMealPlan, weeklyInsight,
 *   syncContent, reset, __version
 *
 * This module never renders UI copy: every user visible string it returns is
 * produced by the AI provider. The literals below are transport metadata,
 * prompt scaffolding and diagnostics only.
 */
window.AI = (function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* Constants                                                          */
  /* ------------------------------------------------------------------ */

  var VERSION = "1.0.0";
  var STORAGE_KEY = "madar.ai.config.v1";
  var PROXY_PATH = "/v1/coach/messages";

  var DEFAULT_CONFIG = {
    mode: "direct",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    apiKey: "",
    proxyUrl: "",
    temperature: 0.4,
    maxTokens: 1500,
    timeoutMs: 45000
  };

  var CONFIG_KEYS = ["mode", "baseUrl", "model", "apiKey", "proxyUrl", "temperature", "maxTokens", "timeoutMs"];

  var MEAL_SLOTS = ["breakfast", "lunch", "snack", "dinner"];

  var MAX_EXERCISES = 40;
  var MAX_TIPS = 20;
  var MAX_COACH_NOTES = 20;

  /* ------------------------- prompt scaffolding ---------------------- */

  var JSON_ONLY_RULE =
    "Reply with one valid JSON object and nothing else: no markdown, no code fences, " +
    "no explanation before or after it. Numbers must be JSON numbers and labels must be JSON strings.";

  var JSON_RETRY_PROMPT =
    "Your previous reply could not be parsed as JSON. Reply again with one valid JSON object only, " +
    "without markdown, code fences, comments or any text outside the JSON.";

  var MEAL_SCHEMA =
    '{"items":[{"name_ar":"","name_en":"","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0,"confidence":0,' +
    '"components":[{"name_ar":"","name_en":"","grams":0}]}],"summary":"","assumptions":""}';

  var WEEK_SCHEMA =
    '{"week":1,"focus":"","days":[{"day":1,"title":"","focus":"","isRest":false,"exercises":[' +
    '{"name_ar":"","name_en":"","muscle":"","muscle_ar":"","sets":3,"reps":"8-12","restSeconds":60,' +
    '"tempo":"","note_ar":"","note_en":"","alternatives":[]}]}]}';

  var MEALPLAN_SCHEMA =
    '{"meals":[{"slot":"breakfast","name_ar":"","name_en":"","items":[{"food_ar":"","food_en":"","grams":0}],' +
    '"kcal":0,"protein":0,"carbs":0,"fat":0}]}';

  var CONTENT_SCHEMA =
    '{"exercises":[{"name_ar":"","name_en":"","muscle":"","muscle_ar":"","sets":3,"reps":"8-12",' +
    '"restSeconds":60,"tempo":"","note_ar":"","note_en":"","alternatives":[]}],' +
    '"tips":[{"ar":"","en":""}],"coachNotes":[{"ar":"","en":""}]}';

  var NOT_CONFIGURED_ERROR =
    "AI is not configured: set an API key with a base URL (direct mode) or a proxy URL (proxy mode).";

  
  /* ------------------------------------------------------------------ */
  /* Small helpers                                                      */
  /* ------------------------------------------------------------------ */

  function isObject(value) {
    return value !== null && typeof value === "object" && !isArray(value);
  }

  function isArray(value) {
    return Object.prototype.toString.call(value) === "[object Array]";
  }

  function toArray(value) {
    return isArray(value) ? value : [];
  }

  function toStr(value, fallback) {
    if (typeof value === "string") return value;
    if (typeof value === "number" || typeof value === "boolean") return String(value);
    return fallback === undefined ? "" : fallback;
  }

  function toNum(value, fallback) {
    var n = typeof value === "number" ? value : parseFloat(value);
    if (typeof n === "number" && isFinite(n)) return n;
    return fallback === undefined ? 0 : fallback;
  }

  function toBool(value) {
    return value === true || value === "true" || value === 1 || value === "1";
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function clone(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (e) {
      return null;
    }
  }

  /** JSON.stringify that never throws. */
  function safeJson(value) {
    try {
      var out = JSON.stringify(value === undefined ? {} : value);
      return out === undefined ? "{}" : out;
    } catch (e) {
      return "{}";
    }
  }

  /** Collapse whitespace and cut a response body down to a readable snippet. */
  function snippet(text, max) {
    var s = toStr(text).replace(/\s+/g, " ").trim();
    var limit = max || 300;
    if (s.length > limit) s = s.slice(0, limit) + "...";
    return s;
  }

  /** Never leak the API key (or an Authorization header) into an error string. */
  function redact(text, secret) {
    var s = toStr(text);
    if (secret) s = s.split(secret).join("[redacted]");
    s = s.replace(/Bearer\s+\S+/gi, "Bearer [redacted]");
    return s;
  }

  /** Normalise an unknown thrown value into a short readable message. */
  function describeError(err) {
    if (!err) return "Unknown error.";
    if (typeof err === "string") return err;
    if (err && err.name === "AbortError") return "timeout: the request was aborted.";
    if (err && err.message) return "Unexpected error: " + snippet(err.message, 200);
    return "Unexpected error.";
  }

  /* ------------------------------------------------------------------ */
  /* Configuration + storage (localStorage may throw on file:// URLs)     */
  /* ------------------------------------------------------------------ */

  var memoryConfig = null; // fallback store used when localStorage is unavailable

  function readStoredConfig() {
    var raw = null;
    try {
      var store = window.localStorage;
      if (store) raw = store.getItem(STORAGE_KEY);
    } catch (e) {
      raw = null;
    }
    if (raw === null && memoryConfig !== null) raw = memoryConfig;
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      return isObject(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function writeStoredConfig(cfg) {
    var raw = safeJson(cfg);
    try {
      var store = window.localStorage;
      if (store) {
        store.setItem(STORAGE_KEY, raw);
        memoryConfig = null;
        return;
      }
    } catch (e) {
      // fall through to the in-memory fallback
    }
    memoryConfig = raw;
  }

  function clearStoredConfig() {
    memoryConfig = null;
    try {
      var store = window.localStorage;
      if (store) store.removeItem(STORAGE_KEY);
    } catch (e) {
      // nothing else to do, the in-memory copy is already dropped
    }
  }

  function normalizeConfig(raw) {
    var cfg = {};
    var i;
    for (i = 0; i < CONFIG_KEYS.length; i++) cfg[CONFIG_KEYS[i]] = DEFAULT_CONFIG[CONFIG_KEYS[i]];
    if (isObject(raw)) {
      for (i = 0; i < CONFIG_KEYS.length; i++) {
        if (raw[CONFIG_KEYS[i]] !== undefined && raw[CONFIG_KEYS[i]] !== null) {
          cfg[CONFIG_KEYS[i]] = raw[CONFIG_KEYS[i]];
        }
      }
    }
    cfg.mode = cfg.mode === "proxy" ? "proxy" : "direct";
    cfg.baseUrl = toStr(cfg.baseUrl).trim();
    cfg.model = toStr(cfg.model).trim();
    cfg.apiKey = toStr(cfg.apiKey).trim();
    cfg.proxyUrl = toStr(cfg.proxyUrl).trim();
    cfg.temperature = clamp(toNum(cfg.temperature, DEFAULT_CONFIG.temperature), 0, 2);
    cfg.maxTokens = Math.max(1, Math.round(toNum(cfg.maxTokens, DEFAULT_CONFIG.maxTokens)));
    cfg.timeoutMs = Math.max(1000, Math.round(toNum(cfg.timeoutMs, DEFAULT_CONFIG.timeoutMs)));
    return cfg;
  }

  function copyConfig(cfg) {
    var out = {};
    for (var i = 0; i < CONFIG_KEYS.length; i++) out[CONFIG_KEYS[i]] = cfg[CONFIG_KEYS[i]];
    return out;
  }

  var config = normalizeConfig(readStoredConfig());

  
  /* ------------------------------------------------------------------ */
  /* Transport                                                          */
  /* ------------------------------------------------------------------ */

  /** The base URL is used exactly as configured: "/v1" is never appended. */
  function directUrl(baseUrl) {
    var base = toStr(baseUrl).trim();
    while (base.length > 0 && base.charAt(base.length - 1) === "/") base = base.slice(0, -1);
    return base + "/chat/completions";
  }

  /** The relay path is "/v1/coach/messages"; an already complete URL is kept. */
  function proxyUrl(proxyBase) {
    var base = toStr(proxyBase).trim();
    while (base.length > 0 && base.charAt(base.length - 1) === "/") base = base.slice(0, -1);
    if (base.length >= PROXY_PATH.length && base.toLowerCase().slice(-PROXY_PATH.length) === PROXY_PATH) {
      return base;
    }
    return base + PROXY_PATH;
  }

  /** POST JSON with an AbortController timeout. Always resolves, never throws. */
  function postJson(url, headers, body, timeoutMs) {
    return new Promise(function (resolve) {
      var controller = null;
      var timedOut = false;
      var timer = null;

      try {
        if (typeof AbortController !== "undefined") controller = new AbortController();
      } catch (e) {
        controller = null;
      }

      var limit = timeoutMs > 0 ? timeoutMs : DEFAULT_CONFIG.timeoutMs;
      timer = setTimeout(function () {
        timedOut = true;
        if (controller) {
          try {
            controller.abort();
          } catch (e) {
            // ignore, the fetch will reject anyway
          }
        }
      }, limit);

      var options = { method: "POST", headers: headers, body: safeJson(body) };
      if (controller) options.signal = controller.signal;

      function settle(result) {
        if (timer) clearTimeout(timer);
        resolve(result);
      }

      try {
        fetch(url, options)
          .then(function (res) {
            return res.text().then(function (bodyText) {
              settle({
                ok: res.ok,
                status: res.status,
                text: bodyText,
                timedOut: false,
                error: null
              });
            });
          })
          .catch(function (err) {
            settle({ ok: false, status: 0, text: "", timedOut: timedOut, error: err });
          });
      } catch (err) {
        settle({ ok: false, status: 0, text: "", timedOut: timedOut, error: err });
      }
    });
  }

  /** Turn a provider content field (string or array of parts) into plain text. */
  function normalizeContent(content) {
    if (typeof content === "string") return content;
    if (isArray(content)) {
      var parts = [];
      for (var i = 0; i < content.length; i++) {
        var part = content[i];
        if (typeof part === "string") parts.push(part);
        else if (isObject(part) && typeof part.text === "string") parts.push(part.text);
      }
      return parts.join("\n");
    }
    return "";
  }

  /** Read the assistant text out of an OpenAI-style or relay-style payload. */
  function extractText(data) {
    if (!isObject(data)) return "";

    if (isArray(data.choices) && data.choices[0]) {
      var choice = data.choices[0];
      var msg = isObject(choice.message) ? choice.message : (isObject(choice.delta) ? choice.delta : choice);
      var content = normalizeContent(msg.content);
      if (content) return content;
      if (typeof msg.text === "string" && msg.text) return msg.text;
    }

    var fields = ["text", "content", "reply", "message"];
    for (var i = 0; i < fields.length; i++) {
      var value = data[fields[i]];
      if (typeof value === "string" && value.trim()) return value;
      if (isArray(value)) {
        var joined = normalizeContent(value);
        if (joined.trim()) return joined;
      }
      if (isObject(value)) {
        var nested = normalizeContent(value.content);
        if (nested.trim()) return nested;
      }
    }

    return "";
  }

  
  /**
   * Send one request to the configured provider.
   * Resolves to { ok, text, usage, error }.
   */
  function callProvider(messages, opts) {
    var settings = opts || {};
    var timeoutMs = settings.timeoutMs > 0 ? settings.timeoutMs : config.timeoutMs;
    var temperature = settings.temperature !== undefined ? settings.temperature : config.temperature;
    var maxTokens = settings.maxTokens > 0 ? settings.maxTokens : config.maxTokens;

    var url;
    var headers;
    var body;

    if (config.mode === "proxy") {
      url = proxyUrl(config.proxyUrl);
      headers = { "Content-Type": "application/json" };
      body = { messages: messages, model: config.model, temperature: temperature, maxTokens: maxTokens };
      if (settings.image) body.image = settings.image;
    } else {
      url = directUrl(config.baseUrl);
      headers = {
        "Content-Type": "application/json",
        Authorization: "Bearer " + config.apiKey
      };
      body = {
        model: config.model,
        messages: messages,
        temperature: temperature,
        max_tokens: maxTokens
      };
      if (settings.json) body.response_format = { type: "json_object" };
    }

    return postJson(url, headers, body, timeoutMs).then(function (res) {
      if (res.timedOut) {
        return { ok: false, text: "", usage: null, error: "timeout: the request exceeded " + timeoutMs + " ms." };
      }
      if (!res.ok) {
        if (res.status === 0) {
          return {
            ok: false,
            text: "",
            usage: null,
            error:
              "Network error: the endpoint may be unreachable or blocked by CORS (" +
              redact(snippet(res.error && res.error.message, 160), config.apiKey) + ")."
          };
        }
        return {
          ok: false,
          text: "",
          usage: null,
          error: "HTTP " + res.status + ": " + redact(snippet(res.text, 300), config.apiKey)
        };
      }

      var data = null;
      try {
        data = JSON.parse(res.text);
      } catch (e) {
        data = null;
      }
      if (!isObject(data)) {
        return {
          ok: false,
          text: "",
          usage: null,
          error: "Invalid response from the provider: " + redact(snippet(res.text, 200), config.apiKey)
        };
      }
      if (data.error) {
        return {
          ok: false,
          text: "",
          usage: null,
          error: "Provider error: " + redact(snippet(safeJson(data.error), 300), config.apiKey)
        };
      }

      return {
        ok: true,
        text: extractText(data),
        usage: isObject(data.usage) ? data.usage : null,
        error: null
      };
    });
  }

  /* ------------------------------------------------------------------ */
  /* JSON extraction                                                    */
  /* ------------------------------------------------------------------ */

  /** Remove a markdown code fence (with or without a language tag). */
  function stripCodeFences(text) {
    var s = toStr(text).trim();
    var fence = "```";
    var first = s.indexOf(fence);
    if (first < 0) return s;
    var after = s.slice(first + fence.length);
    var last = after.lastIndexOf(fence);
    if (last > 0) after = after.slice(0, last);
    return after.trim();
  }

  function tryParse(text) {
    try {
      var parsed = JSON.parse(text);
      return parsed !== null && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  /** Parse a model answer into JSON, tolerating fences and surrounding prose. */
  function parseJsonLoose(text) {
    var s = stripCodeFences(text);
    if (!s) return null;

    var direct = tryParse(s);
    if (direct !== null) return direct;

    var objStart = s.indexOf("{");
    var objEnd = s.lastIndexOf("}");
    if (objStart >= 0 && objEnd > objStart) {
      var obj = tryParse(s.slice(objStart, objEnd + 1));
      if (obj !== null) return obj;
    }

    var arrStart = s.indexOf("[");
    var arrEnd = s.lastIndexOf("]");
    if (arrStart >= 0 && arrEnd > arrStart) {
      var list = tryParse(s.slice(arrStart, arrEnd + 1));
      if (list !== null) return list;
    }

    return null;
  }

  /**
   * Send a request that must answer with JSON.
   * Retries once asking for valid JSON only.
   * Resolves to { ok, json, text, usage, error }.
   */
  function requestJson(messages, opts) {
    return callProvider(messages, opts).then(function (res) {
      if (!res.ok) {
        return { ok: false, json: null, text: "", usage: null, error: res.error };
      }
      var parsed = parseJsonLoose(res.text);
      if (parsed !== null) {
        return { ok: true, json: parsed, text: res.text, usage: res.usage, error: null };
      }

      var retryMessages = messages.concat([{ role: "user", content: JSON_RETRY_PROMPT }]);
      return callProvider(retryMessages, opts).then(function (res2) {
        if (!res2.ok) {
          return { ok: true, json: null, text: res.text, usage: res.usage, error: null };
        }
        var parsed2 = parseJsonLoose(res2.text);
        if (parsed2 !== null) {
          return { ok: true, json: parsed2, text: res2.text, usage: res2.usage, error: null };
        }
        return { ok: true, json: null, text: res2.text, usage: res2.usage, error: null };
      });
    });
  }

  
  /* ------------------------------------------------------------------ */
  /* Prompt builders                                                    */
  /* ------------------------------------------------------------------ */

  function buildMealInstruction(hint) {
    var lines = [
      "Analyze the meal in this photo and return ONLY a JSON object with exactly this shape and nothing else:",
      MEAL_SCHEMA,
      "Rules:",
      "- \"items\" is an array and may be empty when no food can be recognised.",
      "- \"name_ar\" holds the food name in Arabic, \"name_en\" holds the same food in English.",
      "- \"grams\", \"kcal\", \"protein\", \"carbs\" and \"fat\" are numbers; use 0 when unknown.",
      "- \"confidence\" is a number between 0 and 1.",
      "- \"components\" lists the ingredients of the item, each with name_ar, name_en and grams.",
      "- \"summary\" is a short sentence describing the meal.",
      "- \"assumptions\" is a short sentence listing the assumptions you made (estimated portions, cooking method, hidden oil, ...).",
      "- Do not add keys, comments or text outside the JSON object."
    ];
    if (hint) lines.push("The user adds this hint about the meal: " + hint);
    return lines.join("\n");
  }

  function buildWeekPrompt(profile, prefs) {
    var lines = [
      "Create a 7-day training plan for the athlete below and return ONLY a JSON object with exactly this shape:",
      WEEK_SCHEMA,
      "Rules:",
      "- \"days\" holds exactly 7 entries with \"day\" numbered 1 to 7 in order.",
      "- A rest day has \"isRest\": true and an empty \"exercises\" array.",
      "- Every exercise needs an Arabic name in \"name_ar\" and an English name in \"name_en\".",
      "- \"muscle\" is the muscle name in English, \"muscle_ar\" is the same muscle in Arabic.",
      "- \"sets\" and \"restSeconds\" are numbers, \"reps\" is a string such as \"8-12\".",
      "- \"tempo\" describes the lifting tempo, \"note_ar\" and \"note_en\" are short coaching notes.",
      "- \"alternatives\" is an array of alternative exercise names in English.",
      "- Respect the requested number of training days and every stated limitation.",
      "Athlete profile (JSON): " + safeJson(profile),
      "Preferences (JSON): " + safeJson(prefs)
    ];
    return lines.join("\n");
  }

  function buildMealPlanPrompt(profile, dayIndex) {
    var day = Math.max(1, Math.min(7, Math.round(toNum(dayIndex, 1))));
    var lines = [
      "Create the meal plan for day " + day + " of the athlete's week and return ONLY a JSON object with exactly this shape:",
      MEALPLAN_SCHEMA,
      "Rules:",
      "- \"meals\" holds exactly 4 meals with the slots \"breakfast\", \"lunch\", \"snack\" and \"dinner\", in that order.",
      "- Every meal needs an Arabic title in \"name_ar\" and an English title in \"name_en\".",
      "- \"items\" lists the foods of the meal; each item has food_ar, food_en and \"grams\" as a number.",
      "- \"kcal\", \"protein\", \"carbs\" and \"fat\" are the totals of the whole meal.",
      "- Match the totals to the athlete's needs and to the training load of that day.",
      "Athlete profile (JSON): " + safeJson(profile)
    ];
    return lines.join("\n");
  }

  function buildSyncPrompt(payload) {
    var lines = [
      "Produce a refreshed content pack for a bilingual (Arabic RTL / English LTR) fitness and nutrition app " +
        "and return ONLY a JSON object with exactly this shape:",
      CONTENT_SCHEMA,
      "Rules:",
      "- \"exercises\" holds at most " + MAX_EXERCISES + " entries; every entry needs name_ar, name_en, muscle, " +
        "muscle_ar, sets, reps, restSeconds, tempo, note_ar, note_en and alternatives.",
      "- \"tips\" holds at most " + MAX_TIPS + " entries, each with an Arabic \"ar\" and an English \"en\" version of the same tip.",
      "- \"coachNotes\" holds at most " + MAX_COACH_NOTES + " entries, each with an Arabic \"ar\" and an English \"en\" version of the same note.",
      "- Keep the content practical, safe and free of medical claims.",
      "- Do not add keys, comments or text outside the JSON object."
    ];
    if (payload !== undefined && payload !== null) {
      lines.push("Current content and context (JSON): " + safeJson(payload));
    }
    return lines.join("\n");
  }

  /** Build a readable digest of the user's recent data for the coach prompt. */
  function buildWeeklySummary(payload) {
    var data = isObject(payload) ? payload : {};
    var lines = [];

    if (data.goal !== undefined && data.goal !== null) lines.push("Goal: " + toStr(data.goal));

    var weights = toArray(data.weights);
    if (weights.length) {
      var kg = [];
      for (var i = 0; i < weights.length; i++) kg.push(toNum(weights[i], 0));
      lines.push("Weight log (kg): " + kg.join(", "));
      lines.push("Weight change over the period (kg): " + round2(kg[kg.length - 1] - kg[0]));
    }

    if (data.adherence !== undefined && data.adherence !== null) {
      lines.push("Plan adherence (%): " + toNum(data.adherence, 0));
    }

    var calories = data.calories;
    if (isArray(calories)) {
      var kcal = [];
      for (var c = 0; c < calories.length; c++) kcal.push(toNum(calories[c], 0));
      lines.push("Daily calories (kcal): " + kcal.join(", "));
    } else if (isObject(calories)) {
      lines.push("Calories (JSON): " + safeJson(calories));
    }

    var workouts = data.workouts;
    if (isArray(workouts)) {
      lines.push("Workouts logged: " + workouts.length);
      if (workouts.length) lines.push("Workouts (JSON): " + safeJson(workouts));
    } else if (isObject(workouts)) {
      lines.push("Workouts (JSON): " + safeJson(workouts));
    }

    if (data.meals !== undefined && data.meals !== null) {
      lines.push("Meals logged (JSON): " + safeJson(data.meals));
    }
    if (data.sleep !== undefined && data.sleep !== null) {
      lines.push("Sleep (JSON): " + safeJson(data.sleep));
    }
    if (data.notes !== undefined && data.notes !== null) {
      lines.push("User notes: " + toStr(data.notes));
    }

    if (!lines.length) lines.push("No tracked data is available for this period yet.");

    lines.push(
      "Answer as a concise coach note of 3 to 6 sentences, in plain text, with no markdown headings, " +
        "no bullet lists and no code fences."
    );

    return lines.join("\n");
  }

  
  /* ------------------------------------------------------------------ */
  /* Response normalisation                                             */
  /* ------------------------------------------------------------------ */

  function coerceMealItems(parsed) {
    var list = [];
    if (isArray(parsed)) list = parsed;
    else if (isObject(parsed) && isArray(parsed.items)) list = parsed.items;

    var out = [];
    for (var i = 0; i < list.length; i++) {
      var raw = list[i];
      if (!isObject(raw)) continue;
      var item = {
        name_ar: toStr(raw.name_ar),
        name_en: toStr(raw.name_en),
        grams: toNum(raw.grams, 0),
        kcal: toNum(raw.kcal, 0),
        protein: toNum(raw.protein, 0),
        carbs: toNum(raw.carbs, 0),
        fat: toNum(raw.fat, 0),
        confidence: clamp(toNum(raw.confidence, 0), 0, 1),
        components: []
      };
      var components = toArray(raw.components);
      for (var k = 0; k < components.length; k++) {
        var comp = components[k];
        if (!isObject(comp)) continue;
        item.components.push({
          name_ar: toStr(comp.name_ar),
          name_en: toStr(comp.name_en),
          grams: toNum(comp.grams, 0)
        });
      }
      out.push(item);
    }
    return out;
  }

  function coerceExercise(raw) {
    return {
      name_ar: toStr(raw.name_ar).trim(),
      name_en: toStr(raw.name_en).trim(),
      muscle: toStr(raw.muscle).trim(),
      muscle_ar: toStr(raw.muscle_ar).trim(),
      sets: Math.max(0, Math.round(toNum(raw.sets, 0))),
      reps: toStr(raw.reps).trim(),
      restSeconds: Math.max(0, Math.round(toNum(raw.restSeconds, 0))),
      tempo: toStr(raw.tempo).trim(),
      note_ar: toStr(raw.note_ar).trim(),
      note_en: toStr(raw.note_en).trim(),
      alternatives: toArray(raw.alternatives)
        .map(function (alt) {
          return toStr(alt).trim();
        })
        .filter(function (alt) {
          return alt.length > 0;
        })
    };
  }

  function coerceDay(raw, index) {
    var day = isObject(raw) ? raw : {};
    var out = {
      day: index,
      title: toStr(day.title).trim(),
      focus: toStr(day.focus).trim(),
      isRest: toBool(day.isRest),
      exercises: []
    };
    var exercises = toArray(day.exercises);
    for (var i = 0; i < exercises.length; i++) {
      if (!isObject(exercises[i])) continue;
      out.exercises.push(coerceExercise(exercises[i]));
    }
    return out;
  }

  function coerceWeekPlan(parsed, prefs) {
    var plan = { week: 1, focus: "", days: [] };
    if (!isObject(parsed)) return plan;

    var week = parsed.week;
    if (week === undefined || week === null) {
      week = prefs && prefs.week !== undefined ? prefs.week : 1;
    }
    plan.week = Math.max(1, Math.round(toNum(week, 1)));
    plan.focus = toStr(parsed.focus).trim();

    var days = toArray(parsed.days);
    for (var i = 0; i < days.length && plan.days.length < 7; i++) {
      plan.days.push(coerceDay(days[i], plan.days.length + 1));
    }

    // Pad to seven days by repeating the last day, flagged as a rest day.
    while (plan.days.length < 7) {
      var last = plan.days.length ? clone(plan.days[plan.days.length - 1]) : null;
      if (!last) {
        last = { day: plan.days.length + 1, title: "", focus: "", isRest: true, exercises: [] };
      } else {
        last.day = plan.days.length + 1;
        last.isRest = true;
      }
      plan.days.push(last);
    }

    return plan;
  }

  function coerceMeal(slot, raw) {
    var meal = isObject(raw) ? raw : {};
    var out = {
      slot: slot,
      name_ar: toStr(meal.name_ar).trim(),
      name_en: toStr(meal.name_en).trim(),
      items: [],
      kcal: toNum(meal.kcal, 0),
      protein: toNum(meal.protein, 0),
      carbs: toNum(meal.carbs, 0),
      fat: toNum(meal.fat, 0)
    };
    var items = toArray(meal.items);
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!isObject(item)) continue;
      out.items.push({
        food_ar: toStr(item.food_ar).trim(),
        food_en: toStr(item.food_en).trim(),
        grams: toNum(item.grams, 0)
      });
    }
    return out;
  }

  function coerceMeals(parsed) {
    var list = [];
    if (isObject(parsed) && isArray(parsed.meals)) list = parsed.meals;
    else if (isArray(parsed)) list = parsed;

    var bySlot = {};
    for (var i = 0; i < list.length; i++) {
      if (!isObject(list[i])) continue;
      var slot = toStr(list[i].slot).trim().toLowerCase();
      if (MEAL_SLOTS.indexOf(slot) >= 0 && !bySlot[slot]) bySlot[slot] = list[i];
    }

    var out = [];
    for (var s = 0; s < MEAL_SLOTS.length; s++) {
      var name = MEAL_SLOTS[s];
      out.push(coerceMeal(name, bySlot[name] || list[s]));
    }
    return out;
  }

  function coerceContent(parsed) {
    var out = { exercises: [], tips: [], coachNotes: [] };
    if (!isObject(parsed)) return out;

    var exercises = toArray(parsed.exercises).slice(0, MAX_EXERCISES);
    for (var i = 0; i < exercises.length; i++) {
      if (!isObject(exercises[i])) continue;
      var exercise = coerceExercise(exercises[i]);
      // drop entries that miss a required name field
      if (!exercise.name_ar && !exercise.name_en) continue;
      out.exercises.push(exercise);
    }

    var tips = toArray(parsed.tips).slice(0, MAX_TIPS);
    for (var t = 0; t < tips.length; t++) {
      if (!isObject(tips[t])) continue;
      var ar = toStr(tips[t].ar).trim();
      var en = toStr(tips[t].en).trim();
      if (!ar && !en) continue;
      out.tips.push({ ar: ar, en: en });
    }

    var notes = toArray(parsed.coachNotes).slice(0, MAX_COACH_NOTES);
    for (var n = 0; n < notes.length; n++) {
      if (!isObject(notes[n])) continue;
      var noteAr = toStr(notes[n].ar).trim();
      var noteEn = toStr(notes[n].en).trim();
      if (!noteAr && !noteEn) continue;
      out.coachNotes.push({ ar: noteAr, en: noteEn });
    }

    return out;
  }

  function emptyContent() {
    return { exercises: [], tips: [], coachNotes: [] };
  }

  
  /* ------------------------------------------------------------------ */
  /* Public interface                                                   */
  /* ------------------------------------------------------------------ */

  /** Returns a copy of the live configuration, never the live object. */
  function getConfig() {
    return copyConfig(config);
  }

  /** Merges a patch into the configuration and persists it. */
  function setConfig(patch) {
    var merged = copyConfig(config);
    if (isObject(patch)) {
      for (var i = 0; i < CONFIG_KEYS.length; i++) {
        if (patch[CONFIG_KEYS[i]] !== undefined) merged[CONFIG_KEYS[i]] = patch[CONFIG_KEYS[i]];
      }
    }
    config = normalizeConfig(merged);
    writeStoredConfig(config);
    return copyConfig(config);
  }

  function status() {
    var hasKey = config.apiKey.length > 0;
    var configured;
    if (config.mode === "proxy") {
      configured = config.proxyUrl.length > 0;
    } else {
      configured = hasKey && config.baseUrl.length > 0 && config.model.length > 0;
    }
    return {
      configured: configured,
      mode: config.mode,
      model: config.model,
      baseUrl: config.baseUrl,
      hasKey: hasKey,
      proxyUrl: config.proxyUrl
    };
  }

  function isConfigured() {
    return status().configured;
  }

  /** Drops the stored configuration and returns the defaults. */
  function reset() {
    config = normalizeConfig(null);
    clearStoredConfig();
    return copyConfig(config);
  }

  /** Minimal round trip: one token in direct mode, an empty relay call in proxy mode. */
  function testConnection() {
    var started = Date.now();
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) {
          return { ok: false, message: NOT_CONFIGURED_ERROR, latencyMs: Date.now() - started };
        }
        var messages = config.mode === "proxy" ? [] : [{ role: "user", content: "ping" }];
        return callProvider(messages, { maxTokens: 5 }).then(function (res) {
          var latencyMs = Date.now() - started;
          if (!res.ok) return { ok: false, message: res.error, latencyMs: latencyMs };
          return { ok: true, message: "Connection successful.", latencyMs: latencyMs };
        });
      })
      .catch(function (err) {
        console.error("[AI] testConnection failed", err);
        return { ok: false, message: describeError(err), latencyMs: Date.now() - started };
      });
  }

  /** Normalise the caller message list and prepend the optional system prompt. */
  function buildChatMessages(messages, opts) {
    var out = [];
    if (typeof opts.system === "string" && opts.system.trim()) {
      out.push({ role: "system", content: opts.system });
    }
    if (opts.json) out.push({ role: "system", content: JSON_ONLY_RULE });

    var list = toArray(messages);
    for (var i = 0; i < list.length; i++) {
      var message = list[i];
      if (!isObject(message)) continue;
      var role = "user";
      if (message.role === "assistant") role = "assistant";
      else if (message.role === "system") role = "system";
      var content = message.content;
      if (typeof content !== "string") content = normalizeContent(content);
      out.push({ role: role, content: content });
    }
    return out;
  }

  
  /** Free-form conversation. Resolves to { ok, text, json, usage, error }. */
  function chat(messages, opts) {
    var options = opts || {};
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) {
          return { ok: false, text: "", json: null, usage: null, error: NOT_CONFIGURED_ERROR };
        }

        var prepared = buildChatMessages(messages, options);
        var callOpts = { json: !!options.json };
        if (options.timeoutMs > 0) callOpts.timeoutMs = options.timeoutMs;
        if (options.temperature !== undefined) callOpts.temperature = options.temperature;
        if (options.maxTokens > 0) callOpts.maxTokens = options.maxTokens;

        if (!callOpts.json) {
          return callProvider(prepared, callOpts).then(function (res) {
            if (!res.ok) return { ok: false, text: "", json: null, usage: null, error: res.error };
            if (!res.text) {
              return {
                ok: false,
                text: "",
                json: null,
                usage: res.usage,
                error: "The provider returned an empty response."
              };
            }
            return { ok: true, text: res.text, json: null, usage: res.usage, error: null };
          });
        }

        return requestJson(prepared, callOpts).then(function (res) {
          if (!res.ok) return { ok: false, text: "", json: null, usage: null, error: res.error };
          return { ok: true, text: res.text, json: res.json, usage: res.usage, error: null };
        });
      })
      .catch(function (err) {
        console.error("[AI] chat failed", err);
        return { ok: false, text: "", json: null, usage: null, error: describeError(err) };
      });
  }

  /** Vision analysis of one meal photo. Resolves to { ok, items, summary, error }. */
  function analyzeMeal(imageDataUrl, opts) {
    var options = opts || {};
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) {
          return { ok: false, items: [], summary: "", error: NOT_CONFIGURED_ERROR };
        }

        var image = toStr(imageDataUrl);
        var hint = toStr(options.hint).trim();
        var instruction = buildMealInstruction(hint);

        var messages;
        var callOpts = { json: true };
        if (options.timeoutMs > 0) callOpts.timeoutMs = options.timeoutMs;
        if (options.maxTokens > 0) callOpts.maxTokens = options.maxTokens;

        if (config.mode === "proxy") {
          // The relay carries the picture in its own "image" field.
          messages = [
            { role: "system", content: JSON_ONLY_RULE },
            { role: "user", content: instruction }
          ];
          callOpts.image = image;
        } else {
          // A vision request: the user content is an array of parts.
          messages = [
            { role: "system", content: JSON_ONLY_RULE },
            {
              role: "user",
              content: [
                { type: "text", text: instruction },
                { type: "image_url", image_url: { url: image } }
              ]
            }
          ];
        }

        return requestJson(messages, callOpts).then(function (res) {
          if (!res.ok) return { ok: false, items: [], summary: "", error: res.error };
          if (res.json === null) {
            return {
              ok: true,
              items: [],
              summary: "",
              error: "The provider answer could not be parsed as JSON: " + snippet(res.text, 400)
            };
          }
          var summary = isObject(res.json) ? toStr(res.json.summary).trim() : "";
          return { ok: true, items: coerceMealItems(res.json), summary: summary, error: null };
        });
      })
      .catch(function (err) {
        console.error("[AI] analyzeMeal failed", err);
        return { ok: false, items: [], summary: "", error: describeError(err) };
      });
  }

  /** Seven day training plan. Resolves to { ok, plan, error }. */
  function generateWeekPlan(profile, prefs) {
    var preferences = isObject(prefs) ? prefs : {};
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) return { ok: false, plan: null, error: NOT_CONFIGURED_ERROR };

        var messages = [
          { role: "system", content: JSON_ONLY_RULE },
          { role: "user", content: buildWeekPrompt(profile, preferences) }
        ];

        return requestJson(messages, { json: true }).then(function (res) {
          if (!res.ok) return { ok: false, plan: null, error: res.error };
          return { ok: true, plan: coerceWeekPlan(res.json, preferences), error: null };
        });
      })
      .catch(function (err) {
        console.error("[AI] generateWeekPlan failed", err);
        return { ok: false, plan: null, error: describeError(err) };
      });
  }

  /** One day of the meal plan. Resolves to { ok, meals, error }. */
  function generateMealPlan(profile, dayIndex) {
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) return { ok: false, meals: [], error: NOT_CONFIGURED_ERROR };

        var messages = [
          { role: "system", content: JSON_ONLY_RULE },
          { role: "user", content: buildMealPlanPrompt(profile, dayIndex) }
        ];

        return requestJson(messages, { json: true }).then(function (res) {
          if (!res.ok) return { ok: false, meals: [], error: res.error };
          return { ok: true, meals: coerceMeals(res.json), error: null };
        });
      })
      .catch(function (err) {
        console.error("[AI] generateMealPlan failed", err);
        return { ok: false, meals: [], error: describeError(err) };
      });
  }

  /** Weekly coach note. Resolves to the chat result shape. */
  function weeklyInsight(payload) {
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) {
          return { ok: false, text: "", json: null, usage: null, error: NOT_CONFIGURED_ERROR };
        }

        var messages = [
          {
            role: "system",
            content:
              "You are a concise fitness and nutrition coach inside a bilingual (Arabic RTL / English LTR) app. " +
              "You read the tracked data of the user and reply with a short coach note written in the language of " +
              "that data. Keep it plain text: no markdown headings, no bullet lists, no code fences."
          },
          { role: "user", content: buildWeeklySummary(payload) }
        ];

        return callProvider(messages, {}).then(function (res) {
          if (!res.ok) return { ok: false, text: "", json: null, usage: null, error: res.error };
          return { ok: true, text: res.text, json: null, usage: res.usage, error: null };
        });
      })
      .catch(function (err) {
        console.error("[AI] weeklyInsight failed", err);
        return { ok: false, text: "", json: null, usage: null, error: describeError(err) };
      });
  }

  /** Refreshable bilingual content patch. Resolves to { ok, items, error }. */
  function syncContent(payload) {
    return Promise.resolve()
      .then(function () {
        if (!isConfigured()) return { ok: false, items: emptyContent(), error: NOT_CONFIGURED_ERROR };

        var messages = [
          { role: "system", content: JSON_ONLY_RULE },
          { role: "user", content: buildSyncPrompt(payload) }
        ];

        return requestJson(messages, { json: true }).then(function (res) {
          if (!res.ok) return { ok: false, items: emptyContent(), error: res.error };
          return { ok: true, items: coerceContent(res.json), error: null };
        });
      })
      .catch(function (err) {
        console.error("[AI] syncContent failed", err);
        return { ok: false, items: emptyContent(), error: describeError(err) };
      });
  }

  return {
    getConfig: getConfig,
    setConfig: setConfig,
    status: status,
    isConfigured: isConfigured,
    testConnection: testConnection,
    chat: chat,
    analyzeMeal: analyzeMeal,
    generateWeekPlan: generateWeekPlan,
    generateMealPlan: generateMealPlan,
    weeklyInsight: weeklyInsight,
    syncContent: syncContent,
    reset: reset,
    __version: VERSION
  };
})();







