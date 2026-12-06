import { permanentRedirect } from "next/navigation";

/**
 * Legacy admin entrance. The studio now lives at /studio —
 * this keeps old bookmarks and links working.
 */
export default function RahulEntrance() {
  permanentRedirect("/studio");
}
