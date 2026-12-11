import {
  saveLocal,
  readAllLocal,
  deleteLocal
} from "./database";

export async function queueScore(user, score) {
  const owner = user?._id || user?.id;

  if (
    !owner ||
    user.role !== "admin" ||
    !["main", "checkpoint"].includes(user.adminType)
  ) {
    throw new Error(
      "Offline scoring is not available for this account."
    );
  }

  if (!score.school || !score.title?.trim()) {
    throw new Error(
      "School and activity title are required."
    );
  }

  const record = {
    id: crypto.randomUUID(),
    owner: String(owner),
    type: "CREATE_SCORE",

    payload: {
      school: score.school,
      event: score.event,
      category: score.category,
      title: score.title,
      marks: score.marks,
      maxMarks: score.maxMarks,
      position: score.position,
      points: score.points,
      description: score.description,
      evidenceUrl: score.evidenceUrl
    },

    createdAt: new Date().toISOString(),
    status: "pending",
    attempts: 0
  };

  await saveLocal("queue", record);

  window.dispatchEvent(
    new Event("offline-queue-changed")
  );

  return record;
}

export async function getPendingRecords(user) {
  const owner = user?._id || user?.id;

  if (!owner) return [];

  const records = await readAllLocal("queue");

  return records.filter(
    record => record.owner === String(owner)
  );
}

export async function removePendingRecord(user, id) {
  const records = await getPendingRecords(user);

  if (!records.some(record => record.id === id)) {
    throw new Error("Record not found.");
  }

  await deleteLocal("queue", id);

  window.dispatchEvent(
    new Event("offline-queue-changed")
  );
}
export async function queueHikeScan(user, payload, details) {
  const owner = user?._id || user?.id;
  if (!owner || user.role !== "admin" || !["main", "checkpoint"].includes(user.adminType)) throw new Error("Scanner access denied.");
  const previous = (await getPendingRecords(user)).find(r => r.type === "HIKE_SCAN" && r.schoolId === details.schoolId && r.payload.checkpointId === payload.checkpointId && r.payload.direction === payload.direction);
  if (previous) return previous;
  const record = { id: crypto.randomUUID(), owner: String(owner), type: "HIKE_SCAN", payload, ...details, createdAt: payload.capturedAt, status: "pending", attempts: 0 };
  await saveLocal("queue", record);
  window.dispatchEvent(new Event("offline-queue-changed"));
  return record;
}
