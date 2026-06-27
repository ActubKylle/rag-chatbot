/* ============================================================
 * Embeddable AI chat widget.
 * Usage on any website:
 *   <script src="https://YOUR-APP/widget.js"
 *           data-client-key="CLIENT_PUBLIC_KEY"></script>
 * ============================================================ */
(function () {
  var script = document.currentScript;
  var clientKey = script.getAttribute("data-client-key");
  var API = new URL(script.src).origin; // where to send chat/lead requests
  if (!clientKey) {
    console.error("[chat-widget] missing data-client-key");
    return;
  }

  // ---- styles (scoped, inline, no external CSS) ----
  var css =
    "#cw-btn{position:fixed;bottom:20px;right:20px;width:56px;height:56px;border-radius:50%;" +
    "background:#111827;color:#fff;border:none;cursor:pointer;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:99999}" +
    "#cw-panel{position:fixed;bottom:88px;right:20px;width:340px;max-width:calc(100vw - 40px);height:460px;" +
    "background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden;z-index:99999;font-family:system-ui,sans-serif}" +
    "#cw-head{background:#111827;color:#fff;padding:12px 14px;font-weight:600;font-size:14px}" +
    "#cw-lead{display:flex;gap:6px;padding:8px;border-bottom:1px solid #eee;background:#f9fafb}" +
    "#cw-lead input{flex:1;min-width:0;border:1px solid #d1d5db;border-radius:8px;padding:6px 8px;font-size:12px}" +
    "#cw-lead button{border:none;background:#111827;color:#fff;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer}" +
    "#cw-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}" +
    ".cw-m{max-width:85%;padding:8px 12px;border-radius:14px;font-size:13px;line-height:1.4}" +
    ".cw-u{align-self:flex-end;background:#111827;color:#fff}" +
    ".cw-b{align-self:flex-start;background:#f3f4f6;color:#111}" +
    "#cw-foot{display:flex;gap:6px;padding:10px;border-top:1px solid #eee}" +
    "#cw-in{flex:1;border:1px solid #d1d5db;border-radius:10px;padding:8px 10px;font-size:13px;outline:none}" +
    "#cw-send{border:none;background:#111827;color:#fff;border-radius:10px;padding:8px 12px;font-size:13px;cursor:pointer}";
  var styleEl = document.createElement("style");
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // ---- elements ----
  var btn = document.createElement("button");
  btn.id = "cw-btn";
  btn.innerHTML = "💬";

  var panel = document.createElement("div");
  panel.id = "cw-panel";
  panel.innerHTML =
    '<div id="cw-head">Chat with us</div>' +
    '<div id="cw-lead">' +
    '<input id="cw-name" placeholder="Name" />' +
    '<input id="cw-email" placeholder="Email" />' +
    "<button id=\"cw-savelead\">Save</button>" +
    "</div>" +
    '<div id="cw-msgs"></div>' +
    '<div id="cw-foot"><input id="cw-in" placeholder="Ask a question…" />' +
    '<button id="cw-send">Send</button></div>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var msgs = panel.querySelector("#cw-msgs");
  var input = panel.querySelector("#cw-in");

  btn.onclick = function () {
    panel.style.display =
      panel.style.display === "flex" ? "none" : "flex";
  };

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "cw-m " + (who === "user" ? "cw-u" : "cw-b");
    d.textContent = text;
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    return d;
  }

  async function send() {
    var q = input.value.trim();
    if (!q) return;
    addMsg(q, "user");
    input.value = "";
    var thinking = addMsg("…", "bot");
    try {
      var res = await fetch(API + "/api/public/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicKey: clientKey, question: q }),
      });
      var data = await res.json();
      thinking.textContent = res.ok
        ? data.answer
        : "Sorry, something went wrong.";
    } catch (e) {
      thinking.textContent = "Network error.";
    }
  }

  panel.querySelector("#cw-send").onclick = send;
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") send();
  });

  panel.querySelector("#cw-savelead").onclick = async function () {
    var name = panel.querySelector("#cw-name").value.trim();
    var email = panel.querySelector("#cw-email").value.trim();
    if (!name && !email) return;
    await fetch(API + "/api/public/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicKey: clientKey, name: name, email: email }),
    });
    panel.querySelector("#cw-lead").innerHTML =
      '<span style="font-size:12px;color:#16a34a;padding:4px">✅ Thanks! We\'ll be in touch.</span>';
  };
})();
