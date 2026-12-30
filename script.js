const config = window.MARVINS_CONFIG || {};

const projects = {
  "plugin-one": {
    title: "WaypointKit",
    description: "An independent demonstration plugin: create named shared waypoints, list them, and teleport to them. This is self-initiated sample work, not a commissioned client project.",
    features: ["/waypoint set <name> saves your current location", "/waypoint tp <name> teleports to a saved point", "/waypoint list and /waypoint delete <name> manage saved points"],
    tech: "Java 21 · Paper API 1.21.4 · YAML persistence · permission-gated management commands.",
    media: "Source code and build instructions are available in the project repository. This is not an in-game screenshot or a claim of live-server testing.",
    source: "https://github.com/Marvelade13/marvins-minecraft-portfolio/tree/main/examples/waypoint-kit"
  },
  "plugin-two": {
    title: "A mechanic of your own",
    description: "Use this slot for a genuine custom gameplay system, GUI, economy feature, or integration.",
    features: ["Player experience and core mechanic", "Admin tools and permission model", "Compatibility and performance considerations"],
    tech: "Add the actual framework/API, language, and version range.",
    media: "Add your own gameplay clip, screenshots, or public source link."
  },
  "build-one": {
    title: "Your next landmark",
    description: "Replace this slot with one of your own Minecraft builds. Include the brief, the setting, and the details that make the space feel distinct.",
    features: ["Build category and intended use", "Scale, palette, and signature details", "World or schematic format agreed with the client"],
    tech: "Add the actual game version, build tools, and world format.",
    media: "Add your own high-resolution screenshots or a walkthrough video."
  },
  "build-two": {
    title: "A world worth exploring",
    description: "Use this slot for a real terrain, map, spawn, lobby, or adventure environment.",
    features: ["Intended game mode and player journey", "Landmarks, routes, and terrain design", "Any custom structures or gameplay spaces"],
    tech: "Add the actual version, supported formats, and relevant tools.",
    media: "Add your own screenshots, map overview, or video walkthrough."
  },
  "server-one": {
    title: "Your server environment",
    description: "Describe an actual setup: the owner's needs, the server platform, the configuration scope, and the files or notes handed over.",
    features: ["Server platform and intended player experience", "Plugin installation and configuration", "Permissions and handover notes"],
    tech: "Add actual software versions and plugin names where safe to share.",
    media: "Add redacted configuration excerpts or genuine screenshots; never expose credentials."
  },
  "server-two": {
    title: "A smoother server launch",
    description: "Use this slot for real configuration, optimization, or maintenance work—without sharing private server details.",
    features: ["The specific issue or launch need", "Configuration or optimization changes", "What was checked and documented"],
    tech: "Add the real platform, versions, and components.",
    media: "Add safe, redacted screenshots or a public demo."
  }
};

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  primaryNav.classList.toggle("is-open", open);
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  });
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((candidate) => {
      const active = candidate === button;
      candidate.classList.toggle("is-active", active);
      candidate.setAttribute("aria-pressed", String(active));
    });
    document.querySelectorAll(".project-card").forEach((card) => {
      const visible = filter === "all" || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) {
        card.classList.remove("is-visible");
        requestAnimationFrame(() => card.classList.add("is-visible"));
      }
    });
  });
});

const projectDialog = document.querySelector("#project-dialog");
document.querySelectorAll(".project-open").forEach((button) => {
  button.addEventListener("click", () => {
    const project = projects[button.dataset.project];
    if (!project) return;
    document.querySelector("#dialog-kicker").textContent =
      project.source ? "INDEPENDENT DEMO / PAPER PLUGIN" : "PORTFOLIO SLOT";
    document.querySelector("#dialog-features-label").textContent =
      project.source ? "FEATURES" : "FEATURES TO ADD";
    document.querySelector("#dialog-title").textContent = project.title;
    document.querySelector("#dialog-description").textContent = project.description;
    document.querySelector("#dialog-tech").textContent = project.tech;
    document.querySelector("#dialog-media").textContent = project.media;
    const sourceLink = document.querySelector("#dialog-source");
    sourceLink.hidden = !project.source;
    if (project.source) sourceLink.href = project.source;
    const featureList = document.querySelector("#dialog-features");
    featureList.replaceChildren(...project.features.map((feature) => {
      const item = document.createElement("li");
      item.textContent = feature;
      return item;
    }));
    projectDialog.showModal();
  });
});

document.querySelectorAll("[data-inquiry]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.querySelector("#inquiry-service");
    select.value = link.dataset.inquiry;
  });
});

function setExternalContact(name, value) {
  if (!value) return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const link = document.querySelector(`[data-contact="${name}"]`);
  link.href = url.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.hidden = false;
  return true;
}

const hasFiverr = setExternalContact("fiverr", config.fiverrUrl);
const hasDiscordInvite = setExternalContact("discord-invite", config.discordInvite);
const hasGithub = setExternalContact("github", config.githubUrl);
const discordUserButton = document.querySelector('[data-contact="discord-user"]');
if (config.discordUsername) {
  discordUserButton.hidden = false;
  discordUserButton.querySelector("[data-discord-label]").textContent = config.discordUsername;
}
if (hasFiverr && (hasDiscordInvite || config.discordUsername)) {
  document.querySelector("[data-contact-note]").hidden = true;
}

discordUserButton.addEventListener("click", async () => {
  const status = document.querySelector("[data-discord-copy-status]");
  try {
    await navigator.clipboard.writeText(config.discordUsername);
    status.textContent = "Discord username copied. Open Discord and paste it to start a conversation.";
  } catch {
    status.textContent = "Clipboard access is unavailable. Copy the username shown above and search for it in Discord.";
  }
});

const inquiryForm = document.querySelector("#inquiry-form");
const inquiryResult = document.querySelector("#inquiry-result");
const inquiryOutput = document.querySelector("#inquiry-output");
const copyStatus = document.querySelector("#copy-status");
const emailInquiry = document.querySelector("#email-inquiry");

function makeInquiryText() {
  const values = new FormData(inquiryForm);
  const name = values.get("name").trim();
  return [
    "MARVINS PROJECT INQUIRY",
    "",
    `Name / handle: ${name || "Not provided"}`,
    `Service: ${values.get("service")}`,
    "",
    "Project details:",
    values.get("brief").trim()
  ].join("\n");
}

async function copyInquiry() {
  try {
    await navigator.clipboard.writeText(inquiryOutput.value);
    copyStatus.textContent = "Brief copied. Paste it into your preferred contact channel.";
  } catch {
    inquiryOutput.focus();
    inquiryOutput.select();
    copyStatus.textContent = "Clipboard access is unavailable. The brief is selected—copy it manually.";
  }
}

inquiryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!inquiryForm.reportValidity()) return;
  inquiryOutput.value = makeInquiryText();
  inquiryResult.hidden = false;
  if (config.contactEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail)) {
    const subject = encodeURIComponent(`MARVINS project inquiry — ${document.querySelector("#inquiry-service").value}`);
    emailInquiry.href = `mailto:${config.contactEmail}?subject=${subject}&body=${encodeURIComponent(inquiryOutput.value)}`;
    emailInquiry.hidden = false;
  } else {
    emailInquiry.hidden = true;
  }
  await copyInquiry();
});

document.querySelector("#copy-inquiry").addEventListener("click", copyInquiry);
document.querySelector("#current-year").textContent = new Date().getFullYear();
