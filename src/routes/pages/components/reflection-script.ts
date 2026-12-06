const reflectionScript = `
  const userId = Number(localStorage.getItem("contemplations.userId"));
  const params = new URLSearchParams(location.search);
  const initialChatId = Number(params.get("chatId"));
  const starters = document.querySelector("#interest-starters");
  const starterPanel = document.querySelector("#starter-panel");
  const chatPanel = document.querySelector("#chat-panel");
  const chatTitle = document.querySelector("#chat-title");
  const messagesElement = document.querySelector("#chat-messages");
  const chatSummary = document.querySelector("#chat-summary");
  const chatList = document.querySelector("#chat-list");
  const status = document.querySelector("#reflect-status");
  const turnStatus = document.querySelector("#turn-status");
  const messageInput = document.querySelector("#message-input");
  let activeChat;

  function showError(element, error) {
    element.dataset.state = "error";
    element.textContent = error instanceof Error ? error.message : "Something went wrong. Please try again.";
  }

  async function request(path, options = {}) {
    const response = await fetch(path, options);
    let result;
    try {
      result = await response.json();
    } catch {
      throw new Error("The server returned an unreadable response. Please try again.");
    }
    if (!response.ok) {
      throw new Error(result.message || result.error?.issues?.[0]?.message || "The request could not be completed.");
    }
    return result;
  }

  function addStarter(container, title, description, topic, openingMessage) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "starter-card";
    const heading = document.createElement("strong");
    heading.textContent = title;
    const detail = document.createElement("span");
    detail.textContent = description;
    button.append(heading, detail);
    button.addEventListener("click", () => startConversation(topic, openingMessage));
    container.append(button);
  }

  function renderHistory(history) {
    messagesElement.replaceChildren();
    for (const message of history) {
      const article = document.createElement("article");
      article.className = "chat-message";
      article.dataset.role = message.role;
      const author = document.createElement("strong");
      author.textContent = message.role === "assistant" ? "Guide" : "You";
      const content = document.createElement("p");
      content.textContent = message.content;
      article.append(author, content);
      messagesElement.append(article);
    }
    messagesElement.scrollTop = messagesElement.scrollHeight;
  }

  function showConversation(chat) {
    activeChat = chat;
    starterPanel.hidden = true;
    chatPanel.hidden = false;
    chatTitle.textContent = chat.topic;
    chatSummary.textContent = chat.summary || "";
    chatSummary.hidden = !chat.summary;
    renderHistory(chat.history);
  }

  async function loadChatList() {
    const conversations = await request("/v1/users/" + userId + "/chats");
    chatList.replaceChildren();
    if (conversations.length === 0) {
      const empty = document.createElement("li");
      empty.className = "hint";
      empty.textContent = "Your reflections will appear here.";
      chatList.append(empty);
      return;
    }
    for (const conversation of conversations) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "/reflect?chatId=" + encodeURIComponent(conversation.id);
      link.textContent = conversation.topic;
      if (conversation.id === initialChatId) link.setAttribute("aria-current", "page");
      item.append(link);
      chatList.append(item);
    }
  }

  async function sendMessage(content) {
    turnStatus.dataset.state = "";
    turnStatus.textContent = "The guide is thinking…";
    const sendButton = document.querySelector("#send-message");
    sendButton.disabled = true;
    try {
      activeChat = await request(
        "/v1/users/" + userId + "/chats/" + activeChat.id + "/messages",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ content }),
        },
      );
      showConversation(activeChat);
      turnStatus.textContent = "";
      messageInput.value = "";
      await loadChatList();
    } catch (error) {
      showError(turnStatus, error);
    } finally {
      sendButton.disabled = false;
    }
  }

  async function startConversation(topic, openingMessage) {
    status.dataset.state = "";
    status.textContent = "Opening a reflection…";
    try {
      activeChat = await request("/v1/users/" + userId + "/chats", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      history.replaceState(null, "", "/reflect?chatId=" + encodeURIComponent(activeChat.id));
      showConversation(activeChat);
      status.textContent = "";
      await loadChatList();
      messageInput.value = openingMessage;
      await sendMessage(openingMessage);
    } catch (error) {
      showError(status, error);
      if (activeChat) {
        showConversation(activeChat);
        messageInput.value = openingMessage;
      }
    }
  }

  document.querySelector("#topic-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const topic = document.querySelector("#topic-input").value.trim();
    if (!topic) return;
    startConversation(topic, "I'd like to explore " + topic + ". What is one assumption I should examine?");
  });

  document.querySelectorAll("[data-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      startConversation(button.dataset.topic, button.dataset.opening);
    });
  });

  document.querySelector("#new-reflection").addEventListener("click", () => {
    location.assign("/reflect");
  });
  document.querySelector("#new-reflection-side").addEventListener("click", () => {
    location.assign("/reflect");
  });

  document.querySelector("#message-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = messageInput.value.trim();
    if (content && activeChat) await sendMessage(content);
  });

  document.querySelector("#feedback-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedbackStatus = document.querySelector("#feedback-status");
    const data = new FormData(event.currentTarget);
    feedbackStatus.dataset.state = "";
    feedbackStatus.textContent = "Saving your feedback…";
    try {
      await request(
        "/v1/users/" + userId + "/chats/" + activeChat.id + "/reading-feedback",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            readingTitle: String(data.get("readingTitle") || "").trim(),
            rating: Number(data.get("rating")),
            note: String(data.get("note") || "").trim() || null,
          }),
        },
      );
      feedbackStatus.textContent = "Thank you. Future reading suggestions will take this into account.";
      event.currentTarget.reset();
    } catch (error) {
      showError(feedbackStatus, error);
    }
  });

  async function initialize() {
    if (!Number.isInteger(userId) || userId < 1) {
      location.replace("/onboarding");
      return;
    }

    try {
      const [profile] = await Promise.all([
        request("/v1/users/" + userId),
        loadChatList(),
      ]);
      for (const interest of profile.preferences.interests) {
        addStarter(
          starters,
          interest,
          "Start with an idea you already care about.",
          interest,
          "I'd like to explore " + interest + ". What is one question worth beginning with?",
        );
      }
      if (initialChatId > 0) {
        const chat = await request("/v1/users/" + userId + "/chats/" + initialChatId);
        showConversation(chat);
      }
    } catch (error) {
      showError(status, error);
      status.hidden = false;
    }
  }

  initialize();
`;

export default reflectionScript;
