import { z } from "zod";

import { headingLevel, logoControl } from "../../shared/blocks";
import { hexColor, href, requiredText, logoImage } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  SignInForm,
  signInFormDefaults,
  type SignInFormConfig,
} from "./component";

export const signInForm: ComponentDefinition<SignInFormConfig> = {
  id: "sign-in-form",
  name: "Sign In & Sign Up",
  description:
    "One card for signing in and creating an account, with an animated switch, inline errors and single sign-on.",
  category: "blocks",
  tags: [
    "sign in",
    "sign up",
    "login",
    "register",
    "auth",
    "authentication",
    "form",
    "password",
    "sso",
    "account",
    "block",
  ],
  version: "2.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SignInForm,
  defaults: signInFormDefaults,

  schema: z
    .object({
      brandName: z.string().max(30),
      logo: logoImage,
      startWith: z.enum(["signin", "signup"]),
      signInTitle: requiredText(40, "Give the sign-in view a title."),
      signInSubtitle: z.string().max(100),
      signInLabel: requiredText(24, "Label the sign-in button."),
      signUpTitle: requiredText(40, "Give the sign-up view a title."),
      signUpSubtitle: z.string().max(100),
      signUpLabel: requiredText(24, "Label the sign-up button."),
      showSwitch: z.boolean(),
      showRemember: z.boolean(),
      forgotHref: z.union([z.literal(""), href]),
      showSso: z.boolean(),
      ssoLabel: z.string().max(32),
      minPasswordLength: z.number().int().min(6).max(64),
      headingLevel,
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      accentTextColor: hexColor,
      borderColor: hexColor,
      errorColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    {
      key: "brandName",
      label: "Brand Name",
      type: "text",
      group: "Brand",
      description:
        "Shown beside the logo. Leave empty for the logo alone.",
    },
    logoControl("Brand"),
    {
      key: "startWith",
      label: "Opens On",
      type: "select",
      group: "Brand",
      options: [
        { label: "Sign in", value: "signin" },
        { label: "Sign up", value: "signup" },
      ],
    },
    { key: "signInTitle", label: "Title", type: "text", group: "Sign in" },
    {
      key: "signInSubtitle",
      label: "Subtitle",
      type: "text",
      group: "Sign in",
    },
    { key: "signInLabel", label: "Button", type: "text", group: "Sign in" },
    {
      key: "showRemember",
      label: "Keep Me Signed In",
      type: "boolean",
      group: "Sign in",
    },
    {
      key: "forgotHref",
      label: "Forgot Password Link",
      type: "text",
      group: "Sign in",
      description: "Leave empty to hide it.",
    },
    { key: "signUpTitle", label: "Title", type: "text", group: "Sign up" },
    {
      key: "signUpSubtitle",
      label: "Subtitle",
      type: "text",
      group: "Sign up",
    },
    { key: "signUpLabel", label: "Button", type: "text", group: "Sign up" },
    {
      key: "minPasswordLength",
      label: "Minimum Password Length",
      type: "number",
      group: "Sign up",
      min: 6,
      max: 64,
      step: 1,
    },
    {
      key: "showSwitch",
      label: "Switch at the Top",
      type: "boolean",
      group: "Options",
      description: "The link at the bottom always switches too.",
    },
    {
      key: "showSso",
      label: "Single Sign-On",
      type: "boolean",
      group: "Options",
    },
    {
      key: "ssoLabel",
      label: "SSO Button",
      type: "text",
      group: "Options",
      visibleWhen: { key: "showSso", equals: true },
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      description: "h1 on a dedicated sign-in page.",
      options: [
        { label: "h1", value: "h1" },
        { label: "h2", value: "h2" },
      ],
    },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
    },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    {
      key: "mutedColor",
      label: "Muted Text",
      type: "color",
      group: "Appearance",
    },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    {
      key: "accentTextColor",
      label: "Text on Accent",
      type: "color",
      group: "Appearance",
    },
    {
      key: "borderColor",
      label: "Field Border",
      type: "color",
      group: "Appearance",
      description: "Needs 3:1 against the background so fields are visible.",
    },
    { key: "errorColor", label: "Error", type: "color", group: "Appearance" },
    {
      key: "borderRadius",
      label: "Corner Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 24,
      step: 1,
      unit: "px",
    },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    {
      label: "Muted text",
      foreground: "mutedColor",
      background: "backgroundColor",
    },
    {
      label: "Links",
      foreground: "accentColor",
      background: "backgroundColor",
    },
    {
      label: "Button",
      foreground: "accentTextColor",
      background: "accentColor",
    },
    {
      label: "Errors",
      foreground: "errorColor",
      background: "backgroundColor",
    },
    {
      label: "Field borders",
      foreground: "borderColor",
      background: "backgroundColor",
      kind: "graphic",
    },
  ],

  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    accentTextColor: "onPrimary",
    borderRadius: "radius",
  },

  explainer: {
    summary:
      "Sign in and sign up share one card. Switching is animated, and every state is announced and reachable by keyboard.",
    steps: [
      {
        title: "An animated, inert-safe switch",
        body: "Fields only one view needs (Name, Keep me signed in) open and close by animating their row height. While closed they're inert, so Tab skips them and screen readers don't read them.",
        diagram: "inert-reveal",
        code: '<div inert={!open} style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>',
      },
      {
        title: "A two-way switch",
        body: "The top switch is two buttons with aria-pressed, and a pill slides behind the active one. The link at the bottom switches too, and the status line announces the new view.",
        diagram: "toggle-pair",
      },
      {
        title: "Errors that lead the way",
        body: "On submit, each problem is shown under its field, tied to it with aria-describedby and aria-invalid, and focus moves to the first field to fix.",
        diagram: "first-error-focus",
        code: "aria-invalid={errors.email ? true : undefined}\naria-describedby={`${id}-email-error`}",
      },
      {
        title: "Calm progress messages",
        body: '“Signing you in…” goes to a role="status" region, which screen readers read politely without moving focus. Wire onSubmit to your auth; return a promise to keep the pending state.',
        diagram: "live-region",
      },
      {
        title: "Motion that respects people",
        body: "The heading slide and the field reveal are skipped when the system asks for reduced motion; everything still changes, just instantly.",
        diagram: "reduced-motion",
      },
      {
        title: "One file, shared parts",
        body: "The heading, icons and logo are shared with our other blocks in the repo, then inlined when you copy, so the file still needs only React and you can edit any part of it.",
        diagram: "standalone-file",
      },
    ],
  },

  presets: [
    {
      id: "full",
      name: "Full",
      values: { showSso: true, showRemember: true, showSwitch: true },
    },
    {
      id: "simple",
      name: "Email only",
      values: { showSso: false, showRemember: false },
    },
    { id: "signup", name: "Opens on sign up", values: { startWith: "signup" } },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        backgroundColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#57534E",
        accentColor: "#6D28D9",
        accentTextColor: "#FFFFFF",
        borderColor: "#78716C",
        errorColor: "#B91C1C",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        backgroundColor: "#0C0A09",
        textColor: "#FAFAF9",
        mutedColor: "#A8A29E",
        accentColor: "#A78BFA",
        accentTextColor: "#1C1917",
        borderColor: "#78716C",
        errorColor: "#F87171",
      },
    },
  ],
};
