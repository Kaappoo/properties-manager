// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://aa70a109acaf97e7df38b207a036895a@o4511397305319424.ingest.us.sentry.io/4511397306105856",

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,
  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Enable sending user PII (Personally Identifiable Information)
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#sendDefaultPii
  sendDefaultPii: true,

  // Erros de scripts injetados por terceiros (WebViews de apps, extensões),
  // que não vêm do nosso bundle.
  ignoreErrors: [/sendDisplayChangedCallback/],
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
