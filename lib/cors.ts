// The widget runs on OTHER websites, so the public API must allow
// cross-origin requests. "*" is fine here — these endpoints are public
// by design and are scoped/limited by the client's public_key.
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
