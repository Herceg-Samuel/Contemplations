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
      const error = new Error(result.message || result.error?.issues?.[0]?.message || "The request could not be completed.");
      error.status = response.status;
      throw error;
    }
    return result;
  }

  function setSessionCookie() {
    document.cookie = "contemplations.userId=" + String(userId) + "; Path=/; SameSite=Lax";
  }

  function renderInline(container, text) {
    const pattern = /(\\[[^\\]]+\\]\\(https?:\\/\\/[^)\\s]+\\)|\\*\\*[^*]+\\*\\*|__[^_]+__|\\*[^*]+\\*|_[^_]+_)/g;
    let lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      if (match.index > lastIndex) {
        container.append(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      let node;
      if (token.startsWith("**") || token.startsWith("__")) {
        node = document.createElement("strong");
        node.textContent = token.slice(2, -2);
      } else if (token.startsWith("*") || token.startsWith("_")) {
        node = document.createElement("em");
        node.textContent = token.slice(1, -1);
      } else {
        const linkMatch = token.match(/^\\[([^\\]]+)\\]\\(([^)]+)\\)$/);
        node = document.createElement("a");
        node.textContent = linkMatch[1];
        node.href = linkMatch[2];
        node.target = "_blank";
        node.rel = "noopener noreferrer";
      }
      container.append(node);
      lastIndex = match.index + token.length;
    }
    if (lastIndex < text.length) {
      container.append(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderMarkdown(container, markdown) {
    const lines = markdown.replace(/\\r\\n/g, "\\n").split("\\n");
    let index = 0;
    while (index < lines.length) {
      const line = lines[index].trim();
      if (!line) {
        index++;
        continue;
      }
      const heading = line.match(/^#{1,6}\\s+(.+)$/);
      if (heading) {
        const level = line.match(/^#+/)[0].length;
        const element = document.createElement("h" + String(level));
        renderInline(element, heading[1]);
        container.append(element);
        index++;
        continue;
      }
      const unordered = line.match(/^[-*]\\s+(.+)$/);
      if (unordered) {
        const list = document.createElement("ul");
        while (index < lines.length) {
          const item = lines[index].trim().match(/^[-*]\\s+(.+)$/);
          if (!item) break;
          const li = document.createElement("li");
          renderInline(li, item[1]);
          list.append(li);
          index++;
        }
        container.append(list);
        continue;
      }
      const ordered = line.match(/^(\\d+)\\.\\s+(.+)$/);
      if (ordered) {
        const list = document.createElement("ol");
        while (index < lines.length) {
          const item = lines[index].trim().match(/^\\d+\\.\\s+(.+)$/);
          if (!item) break;
          const li = document.createElement("li");
          renderInline(li, item[1]);
          list.append(li);
          index++;
        }
        container.append(list);
        continue;
      }
      const paragraph = document.createElement("p");
      let paragraphText = line;
      while (index + 1 < lines.length) {
        const next = lines[index + 1].trim();
        if (!next || /^#{1,6}\\s/.test(next) || /^[-*]\\s/.test(next) || /^\\d+\\.\\s/.test(next)) break;
        paragraphText += "\\n" + next;
        index++;
      }
      renderInline(paragraph, paragraphText);
      container.append(paragraph);
      index++;
    }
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
      const content = document.createElement("div");
      content.className = "chat-message-content";
      if (message.role === "assistant") {
        renderMarkdown(content, message.content);
      } else {
        content.textContent = message.content;
      }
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
      const profile = await request("/v1/users/" + userId);
      setSessionCookie();
      for (const interest of profile.preferences.interests) {
        addStarter(
          starters,
          interest,
          "Start with an idea you already care about.",
          interest,
          "I'd like to explore " + interest + ". What is one question worth beginning with?",
        );
      }
      await loadChatList();
      if (initialChatId > 0) {
        const chat = await request("/v1/users/" + userId + "/chats/" + initialChatId);
        showConversation(chat);
      }
    } catch (error) {
      if (error instanceof Error && error.status === 404) {
        localStorage.removeItem("contemplations.userId");
        localStorage.removeItem("contemplations.profileSummary");
        document.cookie = "contemplations.userId=; Path=/; Max-Age=0";
        location.replace("/onboarding");
        return;
      }
      showError(status, error);
      status.hidden = false;
    }
  }

  initialize();
`;

export default reflectionScript;
