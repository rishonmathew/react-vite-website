import { FileText, Lock, MessageSquareWarning, Info, BadgeCheck } from 'lucide-react'
import PageHero from '../assets/components/PageHero'
import { site, afca } from '../data/site'

// TODO: have the licensee review this page and supply the full Credit Guide and privacy policy.
export default function Legal() {
  const sections = [
    {
      id: 'licence',
      icon: BadgeCheck,
      title: 'Credit licence',
      body: (
        <>
          <p>
            {site.legalName} (ABN {site.abn}, ACN {site.acn}) is a Credit Representative (Credit Representative Number{' '}
            {site.creditRepNumber}) of {site.licenseeName} (ABN {site.licenseeAbn}), Australian Credit Licence{' '}
            {site.aclNumber}.
          </p>
          <p>
            Our broker, {site.brokerFirstName}, is Credit Representative Number {site.brokerCreditRepNumber} of the same
            licensee. You can check both numbers on ASIC’s public registers.
          </p>
        </>
      ),
    },
    {
      id: 'credit-guide',
      icon: FileText,
      title: 'Credit Guide',
      body: (
        <>
          <p>
            Our Credit Guide explains who we are, the lenders we work with, how we are paid, and how to make a complaint. We
            give it to you before we provide any credit assistance.
          </p>
          <p>
            You can ask for a copy at any time by emailing{' '}
            <a href={site.emailHref} className="font-semibold text-brand-700 underline">{site.email}</a>.
          </p>
        </>
      ),
    },
    {
      id: 'privacy',
      icon: Lock,
      title: 'Privacy',
      body: (
        <>
          <p>
            We collect personal information such as your name, contact details and financial situation so we can assess your
            needs, recommend suitable loans and arrange credit on your behalf. We share it only with the lenders, our licensee
            and service providers involved in your application, or where the law requires it.
          </p>
          <p>
            You can ask to see or correct the information we hold about you at any time. Our full privacy policy is available
            on request.
          </p>
        </>
      ),
    },
    {
      id: 'complaints',
      icon: MessageSquareWarning,
      title: 'Complaints',
      body: (
        <>
          <p>
            If you are unhappy with our service, please tell us first so we can put it right. Call {site.phone} or email{' '}
            <a href={site.emailHref} className="font-semibold text-brand-700 underline">{site.email}</a>.
          </p>
          <p>If you are not satisfied with our response, you can contact the {afca.name}, a free and independent service:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Website: <a href={afca.website} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-700 underline">www.afca.org.au</a>
            </li>
            <li>Phone: {afca.phone}</li>
            <li>Email: {afca.email}</li>
            <li>Post: {afca.post}</li>
          </ul>
        </>
      ),
    },
    {
      id: 'disclaimer',
      icon: Info,
      title: 'Disclaimer',
      body: (
        <p>
          The information on this website is general in nature and does not take into account your objectives, financial
          situation or needs. Calculator results are estimates only and are not a quote or offer of credit. All loans are
          subject to the lender’s approval, and lending criteria, terms, fees and charges apply. Government schemes and grants
          have eligibility criteria and can change.
        </p>
      ),
    },
  ]

  return (
    <>
      <PageHero eyebrow="Legal" title="Licence, privacy and complaints">
        The important details about how we work and how we look after your information.
      </PageHero>
      <section className="section pt-10 sm:pt-14">
        <div className="wrap max-w-3xl space-y-5">
          {sections.map(({ id, icon: Icon, title, body }) => (
            <article key={id} id={id} className="panel scroll-mt-28">
              <div className="flex items-center gap-4">
                <span className="icon-badge"><Icon className="h-6 w-6" /></span>
                <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
              </div>
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-ink-600 sm:text-base">{body}</div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
