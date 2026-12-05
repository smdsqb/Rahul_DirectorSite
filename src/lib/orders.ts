import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { fdb } from "./firebase";
import type { Order } from "@/components/site/types";

/*
 * Orders data layer — Cloud Firestore ("orders" collection).
 *
 * Flow (Level 1 UPI checkout):
 *   1. Buyer pays the VPA via any UPI app (deep link / QR).
 *   2. Buyer submits name + UTR here → order saved with status "pending".
 *   3. Owner opens Studio → Payments, matches the UTR against the UPI app,
 *      taps Verify → status "verified" → membership unlocks live (onSnapshot).
 */

const ORDERS = "orders";

function toOrder(id: string, data: Record<string, unknown>): Order {
  const created = data.createdAt as Timestamp | string | undefined;
  return {
    id,
    uid: String(data.uid ?? ""),
    email: String(data.email ?? ""),
    name: String(data.name ?? ""),
    utr: String(data.utr ?? ""),
    amount: Number(data.amount ?? 0),
    status:
      data.status === "verified" || data.status === "rejected"
        ? data.status
        : "pending",
    note: String(data.note ?? ""),
    createdAt:
      created instanceof Timestamp
        ? created.toDate().toISOString()
        : String(created ?? new Date().toISOString()),
  };
}

/** Save a pending order after the buyer submits their UTR. */
export async function createPendingOrder(input: {
  uid: string;
  email: string;
  name: string;
  utr: string;
  amount: number;
}): Promise<string> {
  const ref = await addDoc(collection(fdb, ORDERS), {
    ...input,
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Live membership check: any verified order for this uid ⇒ member.
 * Single-field where() → no composite index required.
 */
export function watchMembership(
  uid: string,
  onChange: (isMember: boolean) => void
): () => void {
  return onSnapshot(
    query(collection(fdb, ORDERS), where("uid", "==", uid)),
    (snap) => {
      onChange(snap.docs.some((d) => d.data()?.status === "verified"));
    },
    (err) => {
      console.warn("membership watch failed:", err?.code || err);
      onChange(false);
    }
  );
}

/** All orders for the signed-in buyer (their own receipt list). */
export async function fetchMyOrders(uid: string): Promise<Order[]> {
  const snap = await getDocs(
    query(collection(fdb, ORDERS), where("uid", "==", uid))
  );
  return snap.docs
    .map((d) => toOrder(d.id, d.data()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Studio → Payments: every order, newest first (single orderBy → no index). */
export async function fetchAllOrders(): Promise<Order[]> {
  const snap = await getDocs(
    query(collection(fdb, ORDERS), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => toOrder(d.id, d.data()));
}

export async function setOrderStatus(
  id: string,
  status: "verified" | "rejected",
  note = ""
): Promise<void> {
  await updateDoc(doc(fdb, ORDERS, id), {
    status,
    note,
    verifiedAt: serverTimestamp(),
  });
}
