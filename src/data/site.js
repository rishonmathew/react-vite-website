// One place for the business details shown across the site.
// Anything marked TODO must be confirmed by the broker before going live.

export const site = {
  name: 'Asthi Mortgage Group',
  shortName: 'Asthi',
  brokerFirstName: 'Alfie',
  tagline: 'Home loans, sorted.',

  phone: '0420 598 527',
  phoneHref: 'tel:+61420598527',
  // TODO: confirm which address is correct. v1 used both .com and .com.au
  email: 'alfie@asthimortgage.com.au',
  emailHref: 'mailto:alfie@asthimortgage.com.au',

  hours: 'Mon to Fri, 9am to 5pm AEST',
  hoursShort: 'Mon–Fri 9–5 AEST',
  location: 'Brisbane, Queensland',
  serviceArea: 'Helping buyers in Brisbane and across Australia',

  // TODO: the number of lenders on the broker's aggregator panel
  lenderCount: '40+',

  // Licence details, checked against ASIC's credit registers (data.gov.au) on 5 Dec 2026.
  // A credit representative must show their own number plus their licensee's name and ACL.
  legalName: 'Asthi Mortgage Group Ltd',
  abn: '51 693 218 272',
  acn: '693 218 272',
  creditRepNumber: '575982', // the company, Asthi Mortgage Group Ltd
  brokerCreditRepNumber: '575981', // Alfie, as an individual credit representative
  licenseeName: 'Purple Circle Financial Services Pty Ltd',
  licenseeAbn: '21 611 305 170',
  aclNumber: '486112',

  socials: [
    { label: 'Facebook', href: 'https://facebook.com/asthimortgagegroup' },
    { label: 'Instagram', href: 'https://instagram.com/asthimortgagegroup' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/asthi-mortgage-group/' },
  ],
}

export const afca = {
  name: 'Australian Financial Complaints Authority (AFCA)',
  website: 'https://www.afca.org.au',
  phone: '1800 931 678',
  email: 'info@afca.org.au',
  post: 'GPO Box 3, Melbourne VIC 3001',
}
