'use client';

import { useState } from 'react';

interface SubmitFormProps {
  /** Destination address for the composed submission email. */
  contactEmail: string;
}

interface SubmissionFields {
  toolName: string;
  toolUrl: string;
  category: string;
  description: string;
  whyInclude: string;
}

const emptyFields: SubmissionFields = {
  toolName: '',
  toolUrl: '',
  category: '',
  description: '',
  whyInclude: '',
};

const inputClass =
  'h-11 w-full rounded-[10px] border border-edge bg-surface px-4 text-[15px] leading-6 text-fg placeholder:text-fg-muted transition-colors duration-150 focus:border-accent focus:outline-none';

/**
 * Tool submission form.
 *
 * Static-export constraint: there are no API routes and no backend, so the
 * form cannot POST anywhere. Chosen workaround (option a): compose a
 * pre-filled `mailto:` link from the field values and open the user's mail
 * client. Alternative (option b) would be embedding a Google Form / Tally
 * form — zero-friction for senders without a configured mail client, but it
 * adds a third-party iframe, tracking surface, and an off-brand UI. Swap to
 * (b) by replacing this component if submission volume warrants it.
 */
export function SubmitForm({ contactEmail }: SubmitFormProps): React.JSX.Element {
  const [fields, setFields] = useState<SubmissionFields>(emptyFields);

  const setField = (key: keyof SubmissionFields, value: string): void => {
    setFields((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const subject = `Tool submission: ${fields.toolName}`;
    const bodyLines = [
      `Tool name: ${fields.toolName}`,
      `URL: ${fields.toolUrl}`,
      `Category: ${fields.category}`,
      '',
      'Description:',
      fields.description,
      '',
      'Why it should be included:',
      fields.whyInclude,
    ];
    const href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    window.location.href = href;
  };

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[13px] font-medium uppercase tracking-caps text-fg-muted">
            Tool name
          </span>
          <input
            required
            type="text"
            value={fields.toolName}
            onChange={(event) => setField('toolName', event.target.value)}
            placeholder="e.g. DetectorX"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-[13px] font-medium uppercase tracking-caps text-fg-muted">
            Website URL
          </span>
          <input
            required
            type="url"
            value={fields.toolUrl}
            onChange={(event) => setField('toolUrl', event.target.value)}
            placeholder="https://…"
            className={inputClass}
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-2 block text-[13px] font-medium uppercase tracking-caps text-fg-muted">
          Category
        </span>
        <input
          required
          type="text"
          value={fields.category}
          onChange={(event) => setField('category', event.target.value)}
          placeholder="e.g. AI Detection"
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-[13px] font-medium uppercase tracking-caps text-fg-muted">
          What does it do?
        </span>
        <textarea
          required
          rows={4}
          value={fields.description}
          onChange={(event) => setField('description', event.target.value)}
          placeholder="One or two sentences on what the tool does and who it's for."
          className={`${inputClass} h-auto py-3`}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-[13px] font-medium uppercase tracking-caps text-fg-muted">
          Why should it be included?
        </span>
        <textarea
          required
          rows={3}
          value={fields.whyInclude}
          onChange={(event) => setField('whyInclude', event.target.value)}
          placeholder="What makes it different from the tools already listed?"
          className={`${inputClass} h-auto py-3`}
        />
      </label>

      <button
        type="submit"
        className="rounded-[10px] bg-accent px-6 py-3 text-[15px] font-semibold leading-6 text-fg transition-colors duration-200 hover:bg-accent-hover"
      >
        Compose submission email
      </button>
      <p className="text-[13px] leading-[18px] text-fg-muted">
        This opens your mail client with the details pre-filled — nothing is
        sent through this site.
      </p>
    </form>
  );
}
