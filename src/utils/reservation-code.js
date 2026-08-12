import crypto from "node:crypto";
export function createReservationCode() { return `EVT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`; }
