"use client";
import { lazyOnVisible } from "../ui/lazyOnVisible";
export const LazyConversationDemo = lazyOnVisible("demo", () => import("./ConversationDemo").then(m => m.ConversationDemo));
