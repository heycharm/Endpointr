import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import ipaddr from "ipaddr.js";

export interface ValidatedTarget {
  url: URL;
  hostname: string;
  addresses: Array<{
    address: string;
    family: number;
  }>;
}

export async function validateTargetUrl(
  input: string,
): Promise<ValidatedTarget> {
  if (input.length > 2048) {
    throw new Error("Target URL is too long");
  }

  let url: URL;

  try {
    url = new URL(input);
  } catch {
    throw new Error("Invalid target URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed");
  }

  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed");
  }

  if (!url.hostname) {
    throw new Error("Target hostname is required");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Local and internal hostnames are not allowed");
  }

  let addresses: Array<{
    address: string;
    family: number;
  }>;

  try {
    const ipVersion = isIP(hostname);

    if (ipVersion) {
      addresses = [
        {
          address: hostname,
          family: ipVersion,
        },
      ];
    } else {
      addresses = await lookup(hostname, {
        all: true,
        verbatim: true,
      });
    }
  } catch {
    throw new Error("Unable to resolve target hostname");
  }

  if (addresses.length === 0) {
    throw new Error("Target hostname did not resolve to an IP address");
  }

  for (const entry of addresses) {
    let parsedAddress;

    try {
      parsedAddress = ipaddr.process(entry.address);
    } catch {
      throw new Error("Invalid IP address detected");
    }

    if (parsedAddress.range() !== "unicast") {
      throw new Error(
        "Requests to private, reserved, or internal IP addresses are not allowed",
      );
    }
  }

  return {
    url,
    hostname,
    addresses,
  };
}
