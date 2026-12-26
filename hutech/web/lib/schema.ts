import { z } from "zod";

/** 7 bước của quy trình, mỗi bước ứng với một skill con của plugin. */
export const STEPS = [
  { n: 1, skill: "doc-de", label: "Đọc đề" },
  { n: 2, skill: "dung-lap-luan", label: "Dựng lập luận" },
  { n: 3, skill: "lay-nguon", label: "Lấy nguồn" },
  { n: 4, skill: "kiem-chung-trich-dan", label: "Kiểm chứng trích dẫn" },
  { n: 5, skill: "chup-bang-chung", label: "Chụp bằng chứng" },
  { n: 6, skill: "sua-bai-docs", label: "Sửa bài" },
  { n: 7, skill: "kiem-tra-nop", label: "Kiểm tra trước nộp" },
] as const;

export const slug = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "chỉ dùng chữ thường không dấu, số, gạch ngang");

const googleId = z.string().regex(/^[A-Za-z0-9_-]*$/, "chỉ nhận ID, không nhận cả đường link");
const httpUrl = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]);
const text = z.string().trim().min(1);

export const essayInput = z.strictObject({
  id: slug,
  title: text,
  subject: text,
  assignment: z.string().default(""),
  docId: googleId.default(""),
  driveSourcesFolderId: googleId.default(""),
  dueDate: z.union([z.literal(""), z.iso.date()]).default(""),
  step: z.number().int().min(1).max(7).default(1),
  /** Quy định của đề/giảng viên về việc dùng AI; để trống nghĩa là chưa hỏi. */
  aiPolicy: z.string().default(""),
});

export const STATUSES = ["pending", "approved", "rejected", "needs_revision", "applied"] as const;
export const status = z.enum(STATUSES);

export const changeInput = z
  .strictObject({
    section: text,
    location: z.string().default(""),
    before: z.string().default(""),
    after: z.string().default(""),
    reason: text,
    sourceIds: z.array(z.string()).default([]),
    evidenceIds: z.array(z.string()).default([]),
    /** ID của thay đổi mà bản này sửa lại theo ghi chú của người viết. */
    revisionOf: z.string().nullable().default(null),
  })
  .refine((c) => c.before !== c.after, "before và after đang giống nhau");

/** Nội dung thay đổi không sửa được sau khi tạo: thứ được duyệt đúng là thứ sẽ áp dụng. */
export const changePatch = z.strictObject({
  status,
  decidedVia: z.enum(["web", "chat"]).optional(),
  note: z.string().optional(),
});

export const sourceInput = z.strictObject({
  authors: text,
  year: text,
  title: text,
  venue: z.string().default(""),
  doi: z.string().default(""),
  url: httpUrl.default(""),
  driveFileId: googleId.default(""),
  primary: z.boolean(),
  fullTextRead: z.boolean().default(false),
  citedIn: z.array(z.string()).default([]),
});

const check = z.strictObject({
  result: z.enum(["dat", "luu_y", "khong_dat", "chua_kiem"]),
  note: z.string().default(""),
});

export const evidenceInput = z.strictObject({
  sourceId: text,
  claimInEssay: text,
  images: z
    .array(
      z.strictObject({
        path: z.string().regex(/^[\w.-]+\.png$/i, "chỉ tên file .png trong evidence/"),
        printedPage: z.string().default(""),
        pdfPage: z.number().int().positive(),
        caption: z.string().default(""),
      }),
    )
    .default([]),
  checks: z.strictObject({ concept: check, population: check, direction: check, primary: check }),
  verdict: z.string().default(""),
});

export const questionInput = z.strictObject({
  question: text,
  context: z.string().default(""),
  askedTo: z.enum(["nguoi-viet", "giang-vien"]).default("nguoi-viet"),
  status: z.enum(["open", "answered"]).default("open"),
  answer: z.string().default(""),
});

type Stamp = { id: string; createdAt: string };
export type Essay = z.output<typeof essayInput> & { createdAt: string; updatedAt: string };
export type Status = z.output<typeof status>;
export type Change = z.output<typeof changeInput> &
  Stamp & {
    status: Status;
    note: string;
    /** docs: người viết bấm chấp nhận hoặc bác ngay trong Google Docs. */
    decidedVia: "web" | "chat" | "docs" | null;
    /** Đề xuất tương ứng trong Google Doc; website tự gắn khi đồng bộ. */
    suggestionId: string | null;
    decidedAt: string | null;
    appliedAt: string | null;
  };
export type Source = z.output<typeof sourceInput> & Stamp;
export type Evidence = z.output<typeof evidenceInput> & Stamp;
export type Question = z.output<typeof questionInput> & Stamp;

export type Collections = {
  changes: Change;
  sources: Source;
  evidence: Evidence;
  questions: Question;
};
export type CollectionName = keyof Collections;

export const STATUS_LABEL: Record<Status, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Đã bác",
  needs_revision: "Cần sửa lại",
  applied: "Đã áp dụng",
};

/** Chỉ thay đổi đã duyệt mới được áp dụng; đã áp dụng thì không quay lại. */
export const TRANSITIONS: Record<Status, readonly Status[]> = {
  pending: ["approved", "rejected", "needs_revision"],
  approved: ["applied", "pending"],
  rejected: ["pending"],
  needs_revision: ["pending"],
  applied: [],
};
