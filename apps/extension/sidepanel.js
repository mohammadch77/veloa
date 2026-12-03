const DEFAULT_API = "http://localhost:8000/api/v1";

// Tab switching
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    const target = document.getElementById(`tab-${btn.dataset.tab}`);
    if (target) target.classList.add("active");
  });
});

async function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["veloa_api_base", "veloa_jwt"], (res) => {
      resolve({
        apiBase: res.veloa_api_base || DEFAULT_API,
        token: res.veloa_jwt || "",
      });
    });
  });
}

(async function init() {
  const cfg = await getConfig();
  document.getElementById("apiBaseUrl").value = cfg.apiBase;
  document.getElementById("jwtToken").value = cfg.token;

  chrome.runtime.sendMessage({ type: "DETECT_ACTIVE_AGENT" }, (res) => {
    if (res?.label) {
      document.getElementById("agentLabel").textContent = `${res.label} • دستیار ایمن`;
    }
  });
})();

// Save settings
document.getElementById("btnSaveSettings").addEventListener("click", () => {
  const apiBase = document.getElementById("apiBaseUrl").value.trim() || DEFAULT_API;
  const token = document.getElementById("jwtToken").value.trim();
  chrome.storage.local.set({ veloa_api_base: apiBase, veloa_jwt: token }, () => {
    const saved = document.getElementById("settingsSaved");
    saved.classList.remove("hidden");
    setTimeout(() => saved.classList.add("hidden"), 2000);
  });
});

// Passive Read-Only capture from active Preply tab
document.getElementById("btnReadPage").addEventListener("click", () => {
  const errEl = document.getElementById("chatError");
  errEl.classList.add("hidden");

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs?.[0]?.id;
    if (!tabId) return;
    chrome.tabs.sendMessage(tabId, { type: "VELOA_READ_PAGE_MESSAGE" }, (resp) => {
      if (chrome.runtime.lastError || !resp?.ok) {
        errEl.textContent =
          resp?.error || "این تب صفحه Preply نیست یا متن انتخاب نشده است؛ می‌توانید متن پیام را مستقیم پیست کنید.";
        errEl.classList.remove("hidden");
        return;
      }
      document.getElementById("studentMessage").value = resp.text;
    });
  });
});

function createCopyCard(label, text) {
  const card = document.createElement("div");
  card.className = "reply-card";
  const head = document.createElement("div");
  head.className = "reply-head";
  const lbl = document.createElement("span");
  lbl.className = "reply-label";
  lbl.textContent = label;
  const btn = document.createElement("button");
  btn.className = "copy-btn";
  btn.type = "button";
  btn.textContent = "کپی ۱ کلیک";
  btn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(text);
    btn.textContent = "✔ کپی شد";
    setTimeout(() => (btn.textContent = "کپی ۱ کلیک"), 1500);
  });
  const body = document.createElement("p");
  body.className = "reply-text";
  body.textContent = text;
  head.appendChild(lbl);
  head.appendChild(btn);
  card.appendChild(head);
  card.appendChild(body);
  return card;
}

// Generate 3 policy-safe replies
document.getElementById("btnGenerateReplies").addEventListener("click", async () => {
  const msg = document.getElementById("studentMessage").value.trim();
  const errEl = document.getElementById("chatError");
  const warnEl = document.getElementById("chatWarnings");
  const listEl = document.getElementById("repliesContainer");
  errEl.classList.add("hidden");
  warnEl.classList.add("hidden");
  listEl.innerHTML = "";

  if (!msg) {
    errEl.textContent = "ابتدا متن پیام شاگرد را وارد یا از صفحه بخوانید.";
    errEl.classList.remove("hidden");
    return;
  }
  const { apiBase, token } = await getConfig();
  if (!token) {
    errEl.textContent = "ابتدا در تب «حساب» توکن حساب Veloa را وارد کنید.";
    errEl.classList.remove("hidden");
    return;
  }

  try {
    const resp = await fetch(`${apiBase}/agents/preply/chat/draft`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ student_message: msg, source_channel: "chrome_ext" }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || `خطای سرور (${resp.status})`);
    if (data.policy_warnings?.length) {
      warnEl.textContent = data.policy_warnings.join(" | ");
      warnEl.classList.remove("hidden");
    }
    data.replies.forEach((opt) => listEl.appendChild(createCopyCard(opt.label, opt.text)));
  } catch (err) {
    errEl.textContent = err.message || "خطا در ارتباط با سرور ولوا";
    errEl.classList.remove("hidden");
  }
});

// ==================== MODULE 4: LIVE LESSON AUDIO COPILOT ====================
let isListening = false;
let elapsedSeconds = 0;
let timerHandle = null;
let recognition = null;
let mediaRecorder = null;
let capturedStream = null;
const sessionTurns = [];

function formatTime(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function renderWhisperCards(cards) {
  const container = document.getElementById("liveCardsContainer");
  container.innerHTML = "";
  cards.slice(0, 4).forEach((card) => {
    const el = document.createElement("div");
    el.className = `whisper-card w-${card.card_type}`;

    const head = document.createElement("div");
    head.className = "w-head";
    const title = document.createElement("span");
    title.className = "w-title";
    title.textContent = card.title_fa;

    const actions = document.createElement("div");
    actions.className = "w-actions";

    if (card.pronunciation_word && "speechSynthesis" in window) {
      const speakBtn = document.createElement("button");
      speakBtn.className = "w-mini-btn";
      speakBtn.type = "button";
      speakBtn.textContent = "🔊 هدفون";
      speakBtn.addEventListener("click", () => {
        const u = new SpeechSynthesisUtterance(card.pronunciation_word);
        window.speechSynthesis.speak(u);
      });
      actions.appendChild(speakBtn);
    }

    if (card.copy_text) {
      const copyBtn = document.createElement("button");
      copyBtn.className = "w-mini-btn";
      copyBtn.type = "button";
      copyBtn.textContent = "کپی";
      copyBtn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(card.copy_text);
        copyBtn.textContent = "✔";
        setTimeout(() => (copyBtn.textContent = "کپی"), 1200);
      });
      actions.appendChild(copyBtn);
    }

    const body = document.createElement("div");
    body.className = "w-body";
    body.textContent = card.body;

    head.appendChild(title);
    head.appendChild(actions);
    el.appendChild(head);
    el.appendChild(body);
    container.appendChild(el);
  });
}

async function sendLiveUtterance(text, speaker = "student", requestRescue = false) {
  const errEl = document.getElementById("liveError");
  errEl.classList.add("hidden");
  const { apiBase, token } = await getConfig();
  if (!token) {
    errEl.textContent = "ابتدا در تب «حساب» توکن حساب Veloa را ذخیره کنید.";
    errEl.classList.remove("hidden");
    return;
  }
  sessionTurns.push({ speaker, text });
  const bar = document.getElementById("liveTranscriptBar");
  bar.textContent = `${speaker === "student" ? "Student" : "Tutor"}: ${text}`;
  bar.classList.remove("hidden");

  try {
    const resp = await fetch(`${apiBase}/agents/preply/live/utterance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        speaker,
        text,
        duration_seconds: 5,
        elapsed_lesson_seconds: elapsedSeconds,
        lesson_type: document.getElementById("liveLessonType").value,
        target_language: "en",
        request_rescue: requestRescue,
      }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || `خطا (${resp.status})`);
    renderWhisperCards(data.cards || []);
  } catch (err) {
    errEl.textContent = err.message || "خطا در تحلیل زنده";
    errEl.classList.remove("hidden");
  }
}

function stopLiveCapture() {
  isListening = false;
  if (timerHandle) clearInterval(timerHandle);
  timerHandle = null;
  if (recognition) {
    try { recognition.stop(); } catch {}
    recognition = null;
  }
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
  if (capturedStream) {
    capturedStream.getTracks().forEach((t) => t.stop());
    capturedStream = null;
  }
  const pill = document.getElementById("liveStatusPill");
  pill.textContent = "● متوقف شد (بدون ذخیره صدا)";
  pill.classList.remove("listening");
  document.getElementById("btnToggleLive").textContent = "شروع شنیدن زنده";
}

document.getElementById("btnToggleLive").addEventListener("click", async () => {
  const errEl = document.getElementById("liveError");
  errEl.classList.add("hidden");

  if (isListening) {
    stopLiveCapture();
    return;
  }

  const engine = document.getElementById("liveEngine").value;
  isListening = true;
  document.getElementById("btnToggleLive").textContent = "توقف شنیدن";
  const pill = document.getElementById("liveStatusPill");
  pill.textContent = engine === "whisper_1" ? "● Whisper Pro زنده (VAD)" : "● شنیدن رایگان مرورگر";
  pill.classList.add("listening");

  timerHandle = setInterval(() => {
    elapsedSeconds += 1;
    document.getElementById("liveTimer").textContent = formatTime(elapsedSeconds);
  }, 1000);

  if (engine === "browser_web_speech") {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      errEl.textContent = "مرورگر شما Web Speech API را پشتیبانی نمی‌کند؛ حالت Whisper Pro را انتخاب کنید.";
      errEl.classList.remove("hidden");
      stopLiveCapture();
      return;
    }
    recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      if (last && last.isFinal) {
        const spoken = last[0].transcript.trim();
        if (spoken.length >= 2) sendLiveUtterance(spoken, "student");
      }
    };
    recognition.start();
  } else {
    // Pro dual-channel tab audio capture with ephemeral 5s chunks (Zero Audio Storage)
    chrome.tabCapture.capture({ audio: true, video: false }, (stream) => {
      if (chrome.runtime.lastError || !stream) {
        errEl.textContent = "امکان دریافت صدای تب فعال نیست؛ روی تب کلاس Preply باشید.";
        errEl.classList.remove("hidden");
        stopLiveCapture();
        return;
      }
      capturedStream = stream;
      mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorder.ondataavailable = async (ev) => {
        if (!ev.data || ev.data.size < 2000) return; // Simple silence/empty-chunk VAD gate
        const buf = await ev.data.arrayBuffer();
        const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
        const { apiBase, token } = await getConfig();
        if (!token) return;
        const resp = await fetch(`${apiBase}/agents/preply/live/audio-chunk`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            speaker: "student",
            audio_base64: b64,
            duration_seconds: 5,
            elapsed_lesson_seconds: elapsedSeconds,
            lesson_type: document.getElementById("liveLessonType").value,
            target_language: "en",
          }),
        });
        const data = await resp.json();
        if (resp.ok) {
          sessionTurns.push({ speaker: "student", text: data.transcript });
          renderWhisperCards(data.cards || []);
        } else {
          errEl.textContent = data.detail || "سهمیه Whisper کافی نیست.";
          errEl.classList.remove("hidden");
          stopLiveCapture();
        }
      };
      mediaRecorder.start(5000);
    });
  }
});

document.getElementById("btnRescue").addEventListener("click", () => {
  sendLiveUtterance("Student paused during conversation.", "student", true);
});

document.getElementById("btnFinalizeLive").addEventListener("click", async () => {
  stopLiveCapture();
  const errEl = document.getElementById("liveError");
  const summaryBox = document.getElementById("liveSummaryBox");
  errEl.classList.add("hidden");
  const { apiBase, token } = await getConfig();
  if (!token) return;

  const turns = sessionTurns.length
    ? sessionTurns
    : [{ speaker: "student", text: "I am agree and I go yesterday to work." }];

  try {
    const resp = await fetch(`${apiBase}/agents/preply/live/finalize`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ student_name: "Student", target_language: "en", turns }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.detail || "خطا در تولید خلاصه");
    summaryBox.innerHTML = "";
    summaryBox.appendChild(createCopyCard("✔ خلاصه پایان کلاس و تکلیف (آماده ارسال در Preply)", data.followup_message));
    summaryBox.classList.remove("hidden");
  } catch (err) {
    errEl.textContent = err.message || "خطا در پایان کلاس";
    errEl.classList.remove("hidden");
  }
});

// Load latest profile sections
document.getElementById("btnLoadProfile").addEventListener("click", async () => {
  const errEl = document.getElementById("profileError");
  const container = document.getElementById("profileContainer");
  errEl.classList.add("hidden");
  container.innerHTML = "";

  const { apiBase, token } = await getConfig();
  if (!token) {
    errEl.textContent = "ابتدا در تب «حساب» توکن حساب Veloa را وارد کنید.";
    errEl.classList.remove("hidden");
    return;
  }

  try {
    const resp = await fetch(`${apiBase}/agents/preply/profile/latest`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await resp.json();
    if (!resp.ok || !data) throw new Error(data?.detail || "پروفایلی یافت نشد.");
    container.appendChild(createCopyCard("Headline (عنوان اصلی)", data.headline));
    if (data.bio_sections?.intro) container.appendChild(createCopyCard("بخش ۱: معرفی", data.bio_sections.intro));
    if (!data.is_locked) {
      if (data.bio_sections?.experience)
        container.appendChild(createCopyCard("بخش ۲: تجربه و متد", data.bio_sections.experience));
      if (data.bio_sections?.motivation)
        container.appendChild(createCopyCard("بخش ۳: انگیزه شاگرد", data.bio_sections.motivation));
      if (data.bio_sections?.cta) container.appendChild(createCopyCard("بخش ۴: CTA", data.bio_sections.cta));
    } else {
      errEl.textContent = "بخش‌های ۲ تا ۴ در نسخه رایگان قفل هستند.";
      errEl.classList.remove("hidden");
    }
  } catch (err) {
    errEl.textContent = err.message || "خطا در دریافت پروفایل";
    errEl.classList.remove("hidden");
  }
});
