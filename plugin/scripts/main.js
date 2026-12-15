// SPDX-License-Identifier: GPL-3.0-or-later
var STATE_KEY = "timer_state";
var PANEL_ID = "timer";
var MAX_JOB_DELAY_MS = 600000;

function invokeJson(method, args) {
  try {
    var raw = host.invoke(method, args || {});
    return JSON.parse(raw);
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

function isZhLocale() {
  return false;
}

function getSettings() {
  var res = invokeJson("settings.get", {});
  var values = (res && res.ok && res.value) ? res.value : {};
  return {
    defaultMinutes: (typeof values.defaultMinutes === "number" && values.defaultMinutes >= 1) ? Math.floor(values.defaultMinutes) : 3,
    showCollapsedStatus: values.showCollapsedStatus !== false,
    autoOpenOnAction: values.autoOpenOnAction !== false
  };
}

function loadState() {
  var res = invokeJson("store.get", { key: STATE_KEY });
  if (res && res.ok && res.value && res.value.value) {
    try {
      var parsed = JSON.parse(res.value.value);
      if (parsed && typeof parsed === "object") return parsed;
    } catch (_) {}
  }
  return {
    totalMs: 0,
    remainingMs: 0,
    endAtMs: 0,
    running: false,
    jobToastId: null,
    jobStatusId: null
  };
}

function saveState(st) {
  invokeJson("store.set", { key: STATE_KEY, value: JSON.stringify(st) });
}

function formatDuration(ms) {
  var totalSec = Math.ceil(Math.max(0, ms) / 1000);
  var hours = Math.floor(totalSec / 3600);
  var mins = Math.floor((totalSec % 3600) / 60);
  var secs = totalSec % 60;
  var mm = mins < 10 ? "0" + mins : String(mins);
  var ss = secs < 10 ? "0" + secs : String(secs);
  if (hours > 0) {
    return hours + ":" + mm + ":" + ss;
  }
  return mm + ":" + ss;
}

function cancelScheduledJobs(st) {
  if (st.jobToastId) {
    invokeJson("jobs.cancel", { jobId: st.jobToastId });
    st.jobToastId = null;
  }
  if (st.jobStatusId) {
    invokeJson("jobs.cancel", { jobId: st.jobStatusId });
    st.jobStatusId = null;
  }
}

function syncCollapsedStatus(st, settings) {
  if (!settings.showCollapsedStatus) {
    invokeJson("panel.setStatus", { id: PANEL_ID, clear: true });
    return;
  }
  var rem = st.running ? Math.max(0, st.endAtMs - Date.now()) : Math.max(0, st.remainingMs || 0);
  if (!st.running && rem <= 0) {
    invokeJson("panel.setStatus", { id: PANEL_ID, clear: true });
    return;
  }
  var progress = (st.totalMs > 0) ? Math.max(0, Math.min(1, rem / st.totalMs)) : 0;
  invokeJson("panel.setStatus", {
    id: PANEL_ID,
    text: formatDuration(rem),
    progress: progress
  });
}

function scheduleFinishJobs(st, remainingMs) {
  cancelScheduledJobs(st);
  if (remainingMs <= 0 || remainingMs > MAX_JOB_DELAY_MS) return;
  var toastRes = invokeJson("jobs.after", {
    delayMs: remainingMs,
    method: "ui.toast",
    args: { message: "Countdown finished" }
  });
  if (toastRes && toastRes.ok && toastRes.value && toastRes.value.jobId) {
    st.jobToastId = toastRes.value.jobId;
  }
  var statusRes = invokeJson("jobs.after", {
    delayMs: remainingMs,
    method: "panel.setStatus",
    args: { id: PANEL_ID, text: "00:00", progress: 0 }
  });
  if (statusRes && statusRes.ok && statusRes.value && statusRes.value.jobId) {
    st.jobStatusId = statusRes.value.jobId;
  }
}

function startMinutes(minutes) {
  var mins = Math.max(1, Math.min(999, Math.floor(minutes)));
  var st = loadState();
  var totalMs = mins * 60000;
  var now = Date.now();
  st.totalMs = totalMs;
  st.remainingMs = totalMs;
  st.endAtMs = now + totalMs;
  st.running = true;
  scheduleFinishJobs(st, totalMs);
  saveState(st);
  var settings = getSettings();
  syncCollapsedStatus(st, settings);
  if (settings.autoOpenOnAction) {
    invokeJson("panel.open", { id: PANEL_ID });
  }
}

function main() {
  var settings = getSettings();
  var st = loadState();
  if (!st.running && (!st.remainingMs || st.remainingMs <= 0)) {
    startMinutes(settings.defaultMinutes);
  } else {
    invokeJson("panel.open", { id: PANEL_ID });
  }
  return { ok: true };
}

function openPanel() {
  invokeJson("panel.open", { id: PANEL_ID });
  return { ok: true };
}

function start1() {
  startMinutes(1);
  return { ok: true };
}

function start3() {
  startMinutes(3);
  return { ok: true };
}

function start5() {
  startMinutes(5);
  return { ok: true };
}

function togglePause() {
  var st = loadState();
  var now = Date.now();
  if (st.running) {
    var rem = Math.max(0, st.endAtMs - now);
    st.remainingMs = rem;
    st.endAtMs = 0;
    st.running = false;
    cancelScheduledJobs(st);
  } else if (st.remainingMs > 0) {
    st.endAtMs = now + st.remainingMs;
    st.running = true;
    scheduleFinishJobs(st, st.remainingMs);
  }
  saveState(st);
  syncCollapsedStatus(st, getSettings());
  return { ok: true };
}

function resetTimer() {
  var st = loadState();
  cancelScheduledJobs(st);
  st.totalMs = 0;
  st.remainingMs = 0;
  st.endAtMs = 0;
  st.running = false;
  saveState(st);
  syncCollapsedStatus(st, getSettings());
  return { ok: true };
}
