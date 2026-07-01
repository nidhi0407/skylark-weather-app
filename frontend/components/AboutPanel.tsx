"use client";

export default function AboutPanel() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold">Project</h2>
        <p className="mt-2 text-sm text-text-muted">
          Skylark is a full-stack weather and trip planning application built as
          part of the PM Accelerator AI Engineer Intern Technical Assessment.
        </p>
      </div>

      <div className="rounded-xl2 border border-base-border bg-base-panel p-6 space-y-5">
        <section>
          <h3 className="font-display text-base font-semibold">
            Built By
          </h3>
          <p className="mt-2 text-sm text-text-muted">
            Srinidhi Akkanapragada
          </p>
        </section>

        <section>
          <h3 className="font-display text-base font-semibold">
            Tech Stack
          </h3>
          <ul className="mt-2 list-disc list-inside text-sm text-text-muted space-y-1">
            <li>Next.js + TypeScript</li>
            <li>FastAPI</li>
            <li>SQLite</li>
            <li>Open-Meteo APIs</li>
            <li>Tailwind CSS</li>
          </ul>
        </section>

        <section>
          <h3 className="font-display text-base font-semibold">
            Key Features
          </h3>
          <ul className="mt-2 list-disc list-inside text-sm text-text-muted space-y-1">
            <li>Current weather search</li>
            <li>5-day weather forecast</li>
            <li>Current location (GPS) support</li>
            <li>Save, edit and delete weather lookups (CRUD)</li>
            <li>Export lookups as JSON, CSV, XML, Markdown and PDF</li>
            <li>Compare home and destination weather</li>
            <li>Packing suggestions based on forecast</li>
          </ul>
        </section>

        <section>
          <h3 className="font-display text-base font-semibold">
            About PM Accelerator
          </h3>

          <p className="mt-2 text-sm text-text-muted leading-6">
            The Product Manager Accelerator Program supports aspiring and
            experienced product professionals through mentorship, practical
            projects, interview preparation, and career development. The
            program helps students and professionals transition into product
            management and advance their careers in technology.
          </p>
        </section>
      </div>
    </div>
  );
}