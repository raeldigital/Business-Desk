import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F7F8FA] py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/?public=1"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#1E2235]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Business Desk
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-5">
          <RefineryLogo variant="light" size="md" showSubtitle={false} />
          <div className="flex items-center gap-2 text-[#9A7428] text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            Nigeria Data Protection Act (NDPA) 2023 Notice
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2235]">
            Privacy &amp; Data Protection Policy
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>Business Desk</strong> (operated by The Refinery Transformation)
            processes personal and business operational data solely to deliver
            your isolated workspace, team task accountability, daily closing
            check-ins, and sales health tracking.
          </p>

          <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
            <section>
              <h2 className="font-bold text-[#1E2235] mb-1">
                1. Strict Multi-Tenant Isolation
              </h2>
              <p>
                Every business operates inside a private space enforced on the
                database server via Row-Level Security (RLS). One business can
                never view another business&rsquo;s records. Outside consultants
                may view a business only while the owner explicitly enables
                access.
              </p>
            </section>

            <section>
              <h2 className="font-bold text-[#1E2235] mb-1">
                2. Staff Money Visibility &amp; Offboarding
              </h2>
              <p>
                Financial totals are visible to non-sales staff only if enabled
                by the business owner. Removing a worker revokes their login
                access immediately while preserving historical audit logs.
              </p>
            </section>

            <section>
              <h2 className="font-bold text-[#1E2235] mb-1">
                3. Your NDPA 2023 Rights
              </h2>
              <p>
                You have the right to access, correct, export, or request
                deletion of your personal data, and to withdraw consent at any
                time by contacting your business owner or emailing{" "}
                <a
                  href="mailto:businessconsult@refinery.sbs"
                  className="underline font-semibold text-[#1E2235]"
                >
                  businessconsult@refinery.sbs
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
