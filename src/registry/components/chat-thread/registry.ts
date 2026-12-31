import { z } from "zod";

import { listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { ChatThread, chatThreadDefaults, type ChatThreadConfig } from "./component";

export const chatThread: ComponentDefinition<ChatThreadConfig> = {
  id: "chat-thread",
  name: "Chat Thread",
  description: "A conversation with a box to answer. New messages are announced, and it only follows them if you're at the end.",
  category: "elements",
  tags: ["chat", "messages", "conversation", "messenger", "support", "inbox", "bubbles", "ai"],
  schema: z
    .object({
      messages: listOf(
        z
          .object({
            author: requiredText(40, "Say who wrote it."),
            text: requiredText(1000, "Write the message."),
            time: z.string().max(16),
            mine: z.boolean(),
          })
          .strict(),
        1,
        30,
        "message",
      ),
      ...surfaceSchema,
      title: requiredText(60),
      placeholder: requiredText(40),
      width: z.number().int().min(280).max(640),
      height: z.number().int().min(280).max(720),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    {
      key: "messages",
      label: "Messages",
      type: "list",
      group: "Content",
      itemLabel: "Message",
      min: 1,
      max: 30,
      fields: [
        { key: "author", label: "Author", type: "text" },
        { key: "text", label: "Message", type: "textarea" },
        { key: "time", label: "Time", type: "text" },
        { key: "mine", label: "Sent by me", type: "boolean" },
      ],
      newItem: { author: "Omar", text: "On my way.", time: "09:30", mine: false },
    },
    { key: "placeholder", label: "Placeholder", group: "Content", type: "text" },
    ...surfaceControls,
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 280, max: 640, step: 10, unit: "px" },
    { key: "height", label: "Height", group: "Shape", type: "slider", min: 280, max: 720, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  explainer: {
    summary: "A chat that keeps everyone up to date without pulling anyone around.",
    steps: [
      {
        title: "New messages are announced",
        body: "The list is a log: screen readers read what's added, after whatever they're saying, without moving focus out of the box you're writing in.",
        diagram: "live-region",
      },
    ],
  },
  presets: [
    {
      group: "Example",
      id: "group",
      name: "Group",
      values: { title: "Kitchen renovation", messages: chatThreadDefaults.messages, placeholder: "Write a message" },
    },
    {
      group: "Example",
      id: "assistant",
      name: "Assistant",
      values: {
        title: "Assistant",
        placeholder: "Ask anything",
        messages: [
          { author: "You", text: "What's the return window for shoes?", time: "", mine: true },
          {
            author: "Assistant",
            text: "30 days from delivery, unworn and in the box.\n\nWould you like me to start a return?",
            time: "",
            mine: false,
          },
        ],
      },
    },
    ...surfaceThemes("#0F766E", "#5EEAD4"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: ChatThread,
  defaults: chatThreadDefaults,
};
