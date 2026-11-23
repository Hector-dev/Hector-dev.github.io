const REPO = "Hector-dev/CVE-AEGIS";

function setText(selector, value) {
  const target = document.querySelector(selector);
  if (target && value) target.textContent = value;
}

async function syncEvidence() {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${REPO}/releases?per_page=100`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!response.ok) return;

    const releases = await response.json();
    if (!Array.isArray(releases) || releases.length === 0) return;

    setText('[data-stat="releases"]', String(releases.length));
    setText('[data-stat="latest"]', releases[0].tag_name);
  } catch (error) {
    /* Sin red o límite de peticiones: quedan las cifras escritas en el HTML. */
  }
}

if ("requestIdleCallback" in window) {
  requestIdleCallback(syncEvidence);
} else {
  setTimeout(syncEvidence, 1200);
}
