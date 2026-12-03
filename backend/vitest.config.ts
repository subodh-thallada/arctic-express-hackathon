import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // Tests never hit paid APIs: keys are cleared so any accidental call fails fast.
    env: {
      MONGODB_URI: "",
      VERDA_API_KEY: "",
      ANTHROPIC_API_KEY: "",
      KEENABLE_API_KEY: "",
      CREEM_API_KEY: "",
      BOAT_API_KEY: "",
      HIGGSFIELD_API_KEY: "",
      UPLOAD_POST_API_KEY: "",
      LINKEDIN_ACCESS_TOKEN: "",
      INSTAGRAM_ACCESS_TOKEN: "",
      HF_KEY: "",
      HF_API_KEY: "",
      SCHEDULER_ENABLED: "false",
    },
  },
});
