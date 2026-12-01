import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { CONSENT_VERSION } from "./consent";
import {
  loadGuestEvent,
  recordGuestDownload,
  searchGuestPhotos,
  withdrawGuestConsent,
} from "./guest.server";

const eventToken = z.string().regex(/^[a-z0-9]{32,100}$/);
const sessionToken = z.string().regex(/^[a-f0-9-]{72}$/);

export const getGuestEvent = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ token: eventToken }).parse(d))
  .handler(({ data }) => loadGuestEvent(data.token));

// Public: the caller is verified by the event's private link, and a search only runs with explicit consent.
export const findGuestPhotos = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        token: eventToken,
        consent: z.literal(true),
        consentVersion: z.literal(CONSENT_VERSION),
        descriptor: z.array(z.number().finite().min(-10).max(10)).length(128),
      })
      .parse(d),
  )
  .handler(({ data }) => searchGuestPhotos(data.token, data.descriptor, data.consentVersion));

export const recordDownload = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ sessionToken, photoId: z.string().uuid() }).parse(d))
  .handler(({ data }) => recordGuestDownload(data.sessionToken, data.photoId));

export const withdrawConsent = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ sessionToken }).parse(d))
  .handler(({ data }) => withdrawGuestConsent(data.sessionToken));
