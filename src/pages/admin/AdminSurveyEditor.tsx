import React, { useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useParams } from "react-router-dom";
import { ArrowDown, ArrowUp } from "lucide-react";
import { api } from "@tolobana/convex-backend/convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import type { Id } from "@tolobana/convex-backend/convex/_generated/dataModel";
import NavBar from "../../components/Layout/NavBar";
import ListPageSkeleton from "../../components/ListPageSkeleton";
import { messageFrom } from "../../lib/messageFrom";
import { ErrorText, LiveSwitch, Tabs } from "./adminUi";
import { useFlash, useTab, when } from "./adminHooks";

const TABS = ["edit", "live", "responses"] as const;
const LABELS = { edit: "Questions", live: "Live", responses: "Responses" } as const;

const QUESTION_TYPES = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "single_choice", label: "Single choice" },
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "dropdown", label: "Dropdown" },
  { value: "yes_no", label: "Yes / No" },
  { value: "date", label: "Date" },
  { value: "number", label: "Number" },
] as const;

type QuestionType = (typeof QUESTION_TYPES)[number]["value"];
const CHOICE_TYPES: QuestionType[] = ["single_choice", "multiple_choice", "dropdown"];

type DraftQuestion = {
  /** Local only. Keeps inputs attached to the right question when reordering. */
  key: number;
  label: string;
  help_text?: string;
  required: boolean;
  type: QuestionType;
  options?: string[];
};

type SurveyData = NonNullable<FunctionReturnType<typeof api.surveys.getSurvey>>;

const AdminSurveyEditor: React.FC = () => {
  const { formId } = useParams<{ formId: string }>();
  const id = formId as Id<"forms"> | undefined;
  const data = useQuery(api.surveys.getSurvey, id ? { formId: id } : "skip");

  if (!id || data === null) {
    return (
      <div className="has-navbar">
        <NavBar title="Survey" />
        <div className="empty-state">
          <h3>Survey not found</h3>
          <p className="meta">It may have been archived.</p>
        </div>
      </div>
    );
  }

  if (data === undefined) {
    return (
      <div className="has-navbar">
        <NavBar title="Survey" titleVisible={false} />
        <ListPageSkeleton rows={4} tall />
      </div>
    );
  }

  // Keyed so the draft starts from this survey and keeps edits across live updates.
  return <Editor key={data.form._id} data={data} />;
};

const Editor: React.FC<{ data: SurveyData }> = ({ data }) => {
  const id = data.form._id;
  const [tab, setTab] = useTab(TABS, "edit");
  const setLive = useMutation(api.surveys.setSurveyLive);
  const updateMeta = useMutation(api.surveys.updateSurveyMeta);
  const saveQuestions = useMutation(api.surveys.saveSurveyQuestions);

  const nextKey = useRef(data.questions.length);
  const [meta, setMeta] = useState({
    title: data.form.title,
    description: data.form.description ?? "",
    slug: data.form.slug,
  });
  const [questions, setQuestions] = useState<DraftQuestion[]>(() =>
    data.questions.map((q, index) => ({
      key: index,
      label: q.label,
      help_text: q.help_text,
      required: q.required,
      type: q.type as QuestionType,
      options: q.options,
    })),
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, flash] = useFlash();

  function patchQuestion(key: number, patch: Partial<DraftQuestion>) {
    setQuestions((list) => list.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  function moveQuestion(index: number, dir: -1 | 1) {
    setQuestions((list) => {
      const j = index + dir;
      if (j < 0 || j >= list.length) return list;
      const copy = [...list];
      [copy[index], copy[j]] = [copy[j]!, copy[index]!];
      return copy;
    });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await updateMeta({
        formId: id,
        title: meta.title,
        description: meta.description || undefined,
        slug: meta.slug,
      });
      await saveQuestions({
        formId: id,
        questions: questions.map((q) => ({
          label: q.label,
          help_text: q.help_text || undefined,
          required: q.required,
          type: q.type,
          options: q.options?.map((o) => o.trim()).filter(Boolean),
        })),
      });
      flash("Saved.");
    } catch (err: unknown) {
      setError(messageFrom(err));
    }
  }

  const memberUrl = `${window.location.origin}/surveys/${data.form.slug}`;

  return (
    <div className="admin-page has-navbar">
      <NavBar title={data.form.title} />
      <div className="container">
        <p className="meta">
          {data.responseCount} response{data.responseCount === 1 ? "" : "s"}
        </p>
        <ErrorText message={error} />
        <Tabs
          tabs={TABS}
          labels={LABELS}
          value={tab}
          onChange={(next) => {
            setError(null);
            setTab(next);
          }}
        />

        {tab === "edit" && (
          <form onSubmit={(event) => void handleSave(event)}>
            <label>
              Title
              <input
                value={meta.title}
                onChange={(event) => setMeta({ ...meta, title: event.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={meta.description}
                onChange={(event) => setMeta({ ...meta, description: event.target.value })}
              />
            </label>
            <label>
              URL slug
              <input
                value={meta.slug}
                onChange={(event) => setMeta({ ...meta, slug: event.target.value })}
                autoComplete="off"
                spellCheck={false}
              />
              <span className="hint">Members open it at /surveys/{meta.slug || "your-slug"}.</span>
            </label>

            <h2 style={{ marginTop: 24 }}>Questions</h2>
            {questions.length === 0 && <p className="meta">Add at least one question before going live.</p>}

            {questions.map((q, index) => (
              <fieldset key={q.key} className="card admin-card" style={{ marginTop: 12 }}>
                <div className="admin-card-top" style={{ marginBottom: 12 }}>
                  <span className="admin-card-title">Question {index + 1}</span>
                  <span className="admin-row-actions" style={{ flex: "0 0 auto" }}>
                    <button
                      type="button"
                      className="admin-switch"
                      aria-label="Move up"
                      disabled={index === 0}
                      onClick={() => moveQuestion(index, -1)}
                    >
                      <ArrowUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="admin-switch"
                      aria-label="Move down"
                      disabled={index === questions.length - 1}
                      onClick={() => moveQuestion(index, 1)}
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                  </span>
                </div>
                <label>
                  Question
                  <input
                    value={q.label}
                    onChange={(event) => patchQuestion(q.key, { label: event.target.value })}
                  />
                </label>
                <label>
                  Type
                  <select
                    value={q.type}
                    onChange={(event) => {
                      const type = event.target.value as QuestionType;
                      patchQuestion(q.key, {
                        type,
                        options: CHOICE_TYPES.includes(type)
                          ? q.options?.length
                            ? q.options
                            : ["Option A", "Option B"]
                          : undefined,
                      });
                    }}
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                {CHOICE_TYPES.includes(q.type) && (
                  <label>
                    Options, one per line
                    <textarea
                      rows={4}
                      value={(q.options ?? []).join("\n")}
                      // Keep blank lines while typing; they are dropped on save.
                      onChange={(event) => patchQuestion(q.key, { options: event.target.value.split("\n") })}
                    />
                  </label>
                )}
                <label>
                  Help text
                  <input
                    value={q.help_text ?? ""}
                    onChange={(event) => patchQuestion(q.key, { help_text: event.target.value || undefined })}
                  />
                </label>
                <label className="admin-check">
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(event) => patchQuestion(q.key, { required: event.target.checked })}
                  />
                  Required
                </label>
                <button
                  type="button"
                  className="admin-text-action"
                  style={{ marginTop: 0 }}
                  onClick={() => setQuestions((list) => list.filter((item) => item.key !== q.key))}
                >
                  Remove question
                </button>
              </fieldset>
            ))}

            <button
              type="button"
              className="btn btn-ghost"
              style={{ marginTop: 16 }}
              onClick={() =>
                setQuestions((list) => [
                  ...list,
                  { key: nextKey.current++, label: "", required: false, type: "short_text" },
                ])
              }
            >
              Add question
            </button>
            <button type="submit" className="btn btn-navy">
              Save survey
            </button>
            {saved && <p className="admin-saved">{saved}</p>}
          </form>
        )}

        {tab === "live" && (
          <section className="card admin-card">
            <h2>Publishing</h2>
            <p className="meta">
              Live surveys show in Fill out surveys and accept responses. Going live also notifies members
              who turned notifications on.
            </p>
            <LiveSwitch
              large
              isLive={data.form.is_live}
              onToggle={() => {
                setError(null);
                void setLive({ formId: id, is_live: !data.form.is_live }).catch((err: unknown) =>
                  setError(messageFrom(err)),
                );
              }}
            />
            <p className="meta">
              {data.form.is_live ? "Accepting responses." : "Draft. Not accepting responses."}
            </p>
            <p className="meta" style={{ wordBreak: "break-all" }}>
              <a href={memberUrl}>{memberUrl}</a>
            </p>
          </section>
        )}

        {tab === "responses" && <Responses formId={id} />}
      </div>
    </div>
  );
};

function answerText(type: string, raw: string | undefined) {
  if (raw === undefined || raw === "") return "—";
  if (type === "multiple_choice") {
    try {
      const list = JSON.parse(raw) as unknown;
      if (Array.isArray(list)) return list.join(", ");
    } catch {
      // Older answers were stored as plain text.
    }
  }
  return raw;
}

function csvCell(value: string) {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

const Responses: React.FC<{ formId: Id<"forms"> }> = ({ formId }) => {
  const bundle = useQuery(api.surveys.listSubmissionsForSurvey, { formId });

  if (bundle === undefined) return <ListPageSkeleton rows={3} tall />;
  if (bundle === null || bundle.rows.length === 0) {
    return (
      <div className="empty-state">
        <h3>No responses yet</h3>
        <p className="meta">Responses appear here as members submit.</p>
      </div>
    );
  }

  function downloadCsv() {
    if (!bundle) return;
    const header = ["Submitted", "Email", "ITS", "Name", ...bundle.questions.map((q) => q.label)];
    const lines = [header.map(csvCell).join(",")];
    for (const row of bundle.rows) {
      lines.push(
        [
          new Date(row.submission.submitted_at).toISOString(),
          row.submission.respondent_email ?? "",
          row.respondentMember?.its_number ?? "",
          row.respondentMember?.name ?? "",
          ...bundle.questions.map((q) => answerText(q.type, row.answersByQuestionId[q._id])),
        ]
          .map(csvCell)
          .join(","),
      );
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    link.download = `responses-${bundle.form.slug}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <>
      <button type="button" className="btn btn-ghost" onClick={downloadCsv}>
        Download CSV
      </button>
      <div className="list-stagger list-stagger--gap-sm">
        {bundle.rows.map((row) => (
          <article key={row.submission._id} className="card admin-card">
            <span className="admin-card-title">
              {row.respondentMember?.name ?? row.submission.respondent_email ?? "Unknown"}
            </span>
            <p className="meta">
              {row.respondentMember ? `ITS ${row.respondentMember.its_number} · ` : ""}
              {when(row.submission.submitted_at)}
            </p>
            <dl className="admin-dl">
              {bundle.questions.map((q) => (
                <React.Fragment key={q._id}>
                  <dt>{q.label}</dt>
                  <dd>{answerText(q.type, row.answersByQuestionId[q._id])}</dd>
                </React.Fragment>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </>
  );
};

export default AdminSurveyEditor;
