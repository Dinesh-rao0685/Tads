import dns from "node:dns";
import mongoose from "mongoose";
import config from "./config.js";

const FALLBACK_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];

const ensurePublicDnsIfLoopback = () => {
  const servers = dns.getServers();
  if (servers.length === 0 || servers.every((s) => s === "127.0.0.1" || s === "::1")) {
    dns.setServers(FALLBACK_DNS_SERVERS);
  }
};

const openConnection = () =>
  mongoose.connect(config.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });

const connectdb = async () => {
  ensurePublicDnsIfLoopback();

  try {
    await openConnection();
    console.log("Connected to MongoDB");
  } catch (err) {
    // Retry once with public DNS if the configured resolver refuses SRV lookups (mongodb+srv://)
    if (err?.code === "ECONNREFUSED" && err?.syscall === "querySrv") {
      try {
        dns.setServers(FALLBACK_DNS_SERVERS);
        await openConnection();
        console.log("Connected to MongoDB");
        return;
      } catch (retryErr) {
        console.error(retryErr);
        return;
      }
    }
    console.error(err);
  }
};
export default connectdb