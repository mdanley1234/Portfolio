import Image from 'next/image';
import { Building2 } from 'lucide-react';
import { dateRange, groupExperiences } from './experience-groups.mjs';

/** Separate MDX files with the same company become one company group. */
export default function ExperienceTimeline({ experiences }) {
  const companies = groupExperiences(experiences);
  if (!companies.length) return null;

  return (
    <ol className="divide-y divide-white/15">
      {companies.map((company) => {
        const grouped = company.roles.length > 1;
        const latest = company.roles[0];
        const logo = company.roles.find((role) => role.logo)?.logo;

        return (
          <li key={company.key} className="py-8 first:pt-0 last:pb-0 sm:py-10">
            <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-5">
              <div aria-hidden="true" className={`flex size-10 items-center justify-center self-start overflow-hidden rounded-lg sm:size-12 ${logo ? 'bg-white' : 'bg-white/[0.06] text-white/60'}`}>
                {logo ? (
                  <Image src={logo} alt="" width={48} height={48} sizes="48px" className="size-full object-contain p-1" />
                ) : (
                  <Building2 size={23} strokeWidth={1.5} />
                )}
              </div>

              <div className="min-w-0 pt-0.5">
                <h3 className="text-xl leading-snug font-semibold text-white [overflow-wrap:anywhere]">
                  {grouped ? company.company : latest.position}
                </h3>
                {grouped ? (
                  <>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-400">
                      {dateRange(company.start, company.end)}
                    </p>
                    {latest.location && <p className="mt-1 text-sm leading-relaxed text-neutral-400">{latest.location}</p>}
                  </>
                ) : (
                  <p className="mt-1 text-base leading-relaxed text-neutral-200">
                    {[company.company, latest.employmentType].filter(Boolean).join(' · ')}
                  </p>
                )}

                <ol className={grouped ? 'mt-5 space-y-7' : 'mt-1'}>
                  {company.roles.map((role, index) => (
                    <li key={role.slug} className="relative">
                      {grouped && (
                        <>
                          {index < company.roles.length - 1 && (
                            <span aria-hidden="true" className="absolute top-3 -bottom-10 -left-9 w-px bg-white/20 sm:-left-[2.75rem]" />
                          )}
                          <span aria-hidden="true" className="absolute top-2 left-[calc(-2.25rem-3px)] size-[7px] rounded-full bg-neutral-400 sm:left-[calc(-2.75rem-3px)]" />
                          <h4 className="text-base leading-relaxed font-medium text-neutral-100 sm:text-lg">{role.position}</h4>
                          {role.employmentType && <p className="mt-1 text-sm text-neutral-400">{role.employmentType}</p>}
                        </>
                      )}
                      {(role.start || role.end) && (
                        <p className="mt-1 text-sm leading-relaxed text-neutral-400 tabular-nums">
                          {dateRange(role.start, role.end)}
                        </p>
                      )}
                      {!grouped && role.location && <p className="mt-1 text-sm leading-relaxed text-neutral-400">{role.location}</p>}
                      {role.hasDescription !== false && (
                        <div className="prose prose-invert mt-4 max-w-[70ch] text-[0.9375rem] leading-7 text-neutral-300 prose-p:my-3 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 prose-a:underline-offset-4 prose-a:decoration-white/40 hover:prose-a:decoration-white sm:text-base">
                          {role.content}
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
