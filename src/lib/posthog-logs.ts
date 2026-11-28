"use client";

import posthog from "posthog-js";

type LogAttributes = Record<string, boolean | number | string>;

export const posthogLogs = {
  info(message: string, attributes: LogAttributes) {
    posthog.logger.info(message, attributes);
  },
};
