// ==UserScript==
// @name           Keifei QR Verification
// @namespace      https://keifeipharma.com
// @version        2.1.0
// @description    Automatic QR verification for Keifei products
// @author         Keifei
// @match          https://keifeipharma.com/en/qr-auth*
// @grant          GM_xmlhttpRequest
// @grant          GM_addStyle
// @grant          unsafeWindow
// @run-at         document-idle
// ==/UserScript==

(() => {
  const CONFIG = {
    API_BASE_URL: "http://localhost:3000",
    DEBUG: true,
    VERSION: "2.1.0",
    TIMEOUT: 30000,
    STATES: {
      INITIAL: "initial",
      VERIFYING: "verifying",
      AUTHENTICATED: "authenticated",
      INVALID: "invalid",
      PREVIOUSLY_VERIFIED: "previously_verified",
      REVOKED: "revoked",
      EXPIRED: "expired",
      SERVICE_UNAVAILABLE: "service_unavailable"
    }
  };

  function log(...args) {
    if (CONFIG.DEBUG) console.log("[Keifei:QR]", ...args);
  }

  async function verifyToken(token) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.timeout = CONFIG.TIMEOUT;
      
      xhr.onload = () => {
        if (xhr.status === 200 || xhr.status === 404) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (e) {
            reject(new Error("Invalid response format"));
          }
        } else {
          reject(new Error(`HTTP ${xhr.status}`));
        }
      };
      
      xhr.onerror = () => reject(new Error("Network error"));
      xhr.ontimeout = () => reject(new Error("Request timeout"));
      
      const url = `${CONFIG.API_BASE_URL}/api/verify/${token}`;
      xhr.open("GET", url, true);
      xhr.send();
    });
  }

  function showState(state, message = "") {
    const style = getStateStyle(state);
    const stateDiv = document.createElement("div");
    stateDiv.id = "keifei-verification-state";
    stateDiv.innerHTML = `
      <div style="
        ${style.containerStyle}
      ">
        <div style="${style.iconStyle}">${style.icon}</div>
        <div style="${style.messageStyle}">${message || state}</div>
      </div>
    `;
    document.body.appendChild(stateDiv);
  }

  function getStateStyle(state) {
    const styles = {
      authenticated: {
        icon: "✓",
        containerStyle: "background: #4CAF50; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px auto; max-width: 400px;",
        iconStyle: "font-size: 48px; margin-bottom: 10px;",
        messageStyle: "font-size: 18px; font-weight: bold;"
      },
      invalid: {
        icon: "✗",
        containerStyle: "background: #f44336; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px auto; max-width: 400px;",
        iconStyle: "font-size: 48px; margin-bottom: 10px;",
        messageStyle: "font-size: 18px; font-weight: bold;"
      },
      verifying: {
        icon: "⏳",
        containerStyle: "background: #2196F3; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px auto; max-width: 400px;",
        iconStyle: "font-size: 48px; margin-bottom: 10px; animation: spin 1s linear infinite;",
        messageStyle: "font-size: 18px; font-weight: bold;"
      },
      revoked: {
        icon: "🚫",
        containerStyle: "background: #ff9800; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px auto; max-width: 400px;",
        iconStyle: "font-size: 48px; margin-bottom: 10px;",
        messageStyle: "font-size: 18px; font-weight: bold;"
      },
      expired: {
        icon: "⏰",
        containerStyle: "background: #ff9800; color: white; padding: 20px; border-radius: 8px; text-align: center; margin: 20px auto; max-width: 400px;",
        iconStyle: "font-size: 48px; margin-bottom: 10px;",
        messageStyle: "font-size: 18px; font-weight: bold;"
      }
    };
    return styles[state] || styles.invalid;
  }

  async function handleQRUpload(event) {
    log("QR file selected:", event.target.files[0]?.name);
    const file = event.target.files[0];
    if (!file) return;

    showState(CONFIG.STATES.VERIFYING, "Verifying QR code...");

    try {
      const fileUrl = URL.createObjectURL(file);
      const canvas = await decodeQRCodeFromImage(fileUrl);
      
      if (!canvas) {
        showState(CONFIG.STATES.INVALID, "Could not decode QR code");
        return;
      }
      
      const token = canvas;
      log("QR Token decoded:", token.substring(0, 8) + "...");
      
      const response = await verifyToken(token);
      showState(response.state, response.message);
      log("Verification result:", response.state);
      
    } catch (error) {
      log("Error:", error.message);
      showState(CONFIG.STATES.SERVICE_UNAVAILABLE, "Verification service unavailable");
    }
  }

  async function decodeQRCodeFromImage(imageSrc) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          
          if (window.jsQR) {
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const result = window.jsQR(imageData.data, canvas.width, canvas.height);
            resolve(result?.data || null);
          } else {
            log("jsQR library not loaded");
            resolve(null);
          }
        } catch (e) {
          log("Decode error:", e);
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = imageSrc;
    });
  }

  function setupQRUploadHandler() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(() => {
        const inputs = document.querySelectorAll('input[type="file"]');
        inputs.forEach((input) => {
          if (!input.dataset.keifeiSetup) {
            input.addEventListener("change", handleQRUpload);
            input.dataset.keifeiSetup = "true";
            log("QR upload handler attached to input");
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Initialize
  log("Keifei QR Verification v" + CONFIG.VERSION + " loaded");
  setupQRUploadHandler();

  // Check for token in URL
  const params = new URLSearchParams(window.location.search);
  if (params.has("v")) {
    const token = params.get("v");
    log("Token in URL:", token.substring(0, 8) + "...");
    (async () => {
      showState(CONFIG.STATES.VERIFYING, "Verifying...");
      const response = await verifyToken(token);
      showState(response.state, response.message);
    })();
  }
})();
