(() => {
  const form = document.getElementById("message-form");
  const messageInput = document.getElementById("message");
  const nameInput = document.getElementById("sender-name");
  const count = document.getElementById("count");
  const status = document.getElementById("status");
  const button = document.getElementById("send-button");

  document.getElementById("profile-name").textContent = window.PROFILE_NAME || "صاحب الصفحة";
  messageInput.addEventListener("input", () => count.textContent = messageInput.value.length);

  function showStatus(text, isError = false) {
    status.textContent = text;
    status.classList.toggle("error", isError);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = messageInput.value.trim();
    const senderName = nameInput.value.trim();

    if (!message) return showStatus("اكتب رسالتك أولاً.", true);
    if (message.length > 1000 || senderName.length > 60) return showStatus("الرسالة أو الاسم أطول من المسموح.", true);

    if (!window.supabase || !window.SUPABASE_URL.startsWith("https://") ||
        window.SUPABASE_ANON_KEY.startsWith("PASTE_")) {
      return showStatus("الموقع لم يُربط بقاعدة البيانات بعد. راجع ملف config.js.", true);
    }

    button.disabled = true;
    button.textContent = "جارٍ الإرسال...";
    showStatus("");

    try {
      const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
      const { error } = await client.from("messages").insert({
        profile_slug: window.PROFILE_SLUG || "ameer",
        sender_name: senderName || null,
        message
      });
      if (error) throw error;

      form.reset();
      count.textContent = "0";
      showStatus("وصلت رسالتك بنجاح، شكرًا لك!");
    } catch (error) {
      console.error(error);
      showStatus("تعذر إرسال الرسالة. تأكد من إعدادات Supabase والاتصال بالإنترنت.", true);
    } finally {
      button.disabled = false;
      button.textContent = "إرسال الرسالة";
    }
  });
})();
