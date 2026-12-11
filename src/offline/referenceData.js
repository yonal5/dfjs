import api from "../api";

import {
  saveLocal,
  readLocal
} from "./database";

function getKey(user) {
  const id = user?._id || user?.id;

  if (!id) {
    throw new Error(
      "Account identification required."
    );
  }

  return `reference:${id}:${user.adminType}`;
}

export async function downloadReferenceData(user) {
  if (
    user?.role !== "admin" ||
    !["main", "checkpoint"].includes(
      user.adminType
    )
  ) {
    throw new Error("Access denied.");
  }

  const { data } = await api.get(
    "/offline/reference",
    {
      timeout: 30000
    }
  );

  const record = {
    key: getKey(user),

    schools: data.schools || [],

    events: data.events || [],

    downloadedAt:
      data.downloadedAt ||
      new Date().toISOString()
  };

  await saveLocal("cache", record);

  return record;
}

export async function getOfflineReferenceData(user) {
  return readLocal(
    "cache",
    getKey(user)
  );
}