import api from "../api";

import {
  saveLocal,
  deleteLocal
} from "./database";

import {
  getPendingRecords
} from "./queue";

let running = false;

function notify() {
  window.dispatchEvent(
    new Event("offline-queue-changed")
  );
}

export async function syncPendingScores(
  user,
  onProgress = () => {}
) {
  if (running) {
    return {
      busy: true
    };
  }

  if (!navigator.onLine) {
    throw new Error(
      "Internet connection unavailable."
    );
  }

  if (
    user?.role !== "admin" ||
    !["main", "checkpoint"].includes(
      user.adminType
    )
  ) {
    throw new Error("Access denied.");
  }

  const token =
    localStorage.getItem("scout_token");

  const owner = String(
    user._id || user.id || ""
  );

  if (!token || !owner) {
    throw new Error(
      "Please sign in before synchronising."
    );
  }

  running = true;

  let uploaded = 0;
  let failed = 0;
  let total = 0;

  try {
    // Verify current server-side identity
    const { data } = await api.get(
      "/auth/me",
      { timeout: 20000, expectedToken: token }
    );

    const verifiedUser = data.user;

    const verifiedId = String(
      verifiedUser?._id ||
      verifiedUser?.id ||
      ""
    );

    if (
      verifiedId !== owner ||
      verifiedUser.role !== "admin" ||
      !["main", "checkpoint"].includes(
        verifiedUser.adminType
      )
    ) {
      throw new Error(
        "Account verification failed."
      );
    }

    const records = (
      await getPendingRecords(user)
    )
      .filter(
        record =>
          ["CREATE_SCORE", "HIKE_SCAN"].includes(record.type) &&
          record.status !== "failed"
      )
      .sort(
        (a, b) =>
          new Date(a.createdAt) -
          new Date(b.createdAt)
      );

    total = records.length;

    onProgress({
      total,
      uploaded,
      failed
    });

    for (const record of records) {
      if (
        !navigator.onLine ||
        localStorage.getItem("scout_token") !== token
      ) {
        break;
      }

      try {
        const response = await api.post(
          record.type === "HIKE_SCAN" ? "/hike/scan" : "/offline/scores",
          record.type === "HIKE_SCAN" ? { ...record.payload, operationId: record.id, owner: record.owner } : { operationId: record.id, payload: record.payload },
          {
            timeout: 30000, expectedToken: token
          }
        );

        if (
          response.data?.success !== true ||
          response.data?.operationId !== record.id
        ) {
          throw new Error(
            "Invalid server confirmation."
          );
        }

        // Remove only after server confirmation.
        await deleteLocal(
          "queue",
          record.id
        );

        uploaded++;

        notify();

        window.dispatchEvent(
          new Event(record.type === "HIKE_SCAN" ? "offline-hike-synced" : "offline-score-synced")
        );

      } catch (error) {
        const status = error.response?.status;

        // Stop if authentication is invalid.
        if (status === 401 || status === 403) {
          throw new Error(
            "Session expired or permission denied."
          );
        }

        const dependency = record.type === "HIKE_SCAN" && ["WAIT_FOR_START", "WAIT_FOR_ARRIVAL"].includes(error.response?.data?.code);
        const permanent = !dependency && [400, 404, 409, 422].includes(status);

        await saveLocal("queue", {
          ...record,

          status: permanent
            ? "failed"
            : "pending",

          attempts:
            (record.attempts || 0) + 1,

          lastAttempt:
            new Date().toISOString(),

          lastError:
            error.response?.data?.message ||
            error.message ||
            "Synchronisation failed."
        });

        failed++;

        notify();

        // Wait for another connection attempt.
        if (!permanent && !dependency) {
          break;
        }

      } finally {
        onProgress({
          total,
          uploaded,
          failed
        });
      }
    }

    return {
      total,
      uploaded,
      failed
    };

  } finally {
    running = false;
    notify();
  }
}