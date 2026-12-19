const cookieParser = require("cookie-parser");
const { Server } = require("socket.io");
const env = require("../config/env");
const { COOKIE, readSession, isAdmin } = require("../middleware/auth");

let io = null;
const parseCookies = cookieParser();

/** New-order notifications for the admin panel. Only signed-in admins can connect. */
function startRealtime(server) {
  io = new Server(server, { cors: { origin: env.corsOrigins, credentials: true }, path: "/socket.io/" });
  io.use((socket, next) => {
    parseCookies(socket.request, {}, async () => {
      try {
        const session = readSession(socket.request.cookies?.[COOKIE] || "");
        next((await isAdmin(session)) ? undefined : new Error("unauthorized"));
      } catch (error) {
        next(error);
      }
    });
  });
  return io;
}

function announceOrder({ _id, totalAmount, orderStatus, orderDate }) {
  io?.emit("newOrderPlaced", { _id: String(_id), totalAmount, orderStatus, orderDate });
}

module.exports = { startRealtime, announceOrder };
