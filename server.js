const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5173;
const MITS_ORIGIN = "http://mitsims.in";

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
  });
  response.end(JSON.stringify(data));
}

function sendCorsPreflight(response) {
  response.writeHead(204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end();
}

function parseCookies(headers) {
  const rawCookies = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [headers.get("set-cookie")].filter(Boolean);
  return rawCookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

function parseLoginResponse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return {
      status: "message",
      message: text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "Unexpected response from MITS.",
    };
  }
}

async function loginToMits(credentials) {
  const form = new URLSearchParams({
    userId: credentials.rollNumber,
    password: credentials.password,
  });

  const loginResponse = await fetch(`${MITS_ORIGIN}/studentLogin/studentLogin.action?personType=student`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      "X-Requested-With": "XMLHttpRequest",
      Referer: `${MITS_ORIGIN}/home.jsp`,
    },
    body: form,
    redirect: "manual",
  });

  const text = await loginResponse.text();
  const loginData = parseLoginResponse(text);
  const cookie = parseCookies(loginResponse.headers);

  return { loginData, cookie };
}

async function handleMitsLogin(request, response) {
  let body = "";

  request.on("data", (chunk) => {
    body += chunk;
  });

  request.on("end", async () => {
    try {
      const credentials = JSON.parse(body || "{}");

      if (!credentials.rollNumber || !credentials.password) {
        sendJson(response, 400, { status: "fail", message: "Roll number and password are required." });
        return;
      }

      const { loginData, cookie } = await loginToMits(credentials);

      if (loginData.status !== "success") {
        sendJson(response, 401, loginData);
        return;
      }

      sendJson(response, 200, {
        status: "success",
        message: "MITS login successful. Attendance scraping needs the exact attendance page URL after login.",
        cookieAvailable: Boolean(cookie),
      });
    } catch (error) {
      sendJson(response, 502, {
        status: "fail",
        message: "Could not connect to MITS IMS right now.",
        detail: error.message,
      });
    }
  });
}

function serveStatic(request, response) {
  const requestPath = request.url === "/" ? "/index.html" : request.url.split("?")[0];
  const filePath = path.join(__dirname, path.normalize(requestPath));

  if (!filePath.startsWith(__dirname)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    const extension = path.extname(filePath);
    response.writeHead(200, { "Content-Type": contentTypes[extension] || "application/octet-stream" });
    response.end(content);
  });
}

const server = http.createServer((request, response) => {
  if (request.method === "OPTIONS") {
    sendCorsPreflight(response);
    return;
  }

  if (request.method === "POST" && request.url === "/api/mits-login") {
    handleMitsLogin(request, response);
    return;
  }

  serveStatic(request, response);
});

server.listen(PORT, () => {
  console.log(`Student dashboard running at http://127.0.0.1:${PORT}`);
});
